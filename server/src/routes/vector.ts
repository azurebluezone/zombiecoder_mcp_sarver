import express from 'express';
import { Logger } from '../utils/logger';
import { executeQuery } from '../database/connection';

const router = express.Router();
const logger = new Logger();

const VECTOR_DB_URL = process.env.VECTOR_DB_URL || 'http://127.0.0.1:3031';

// Proxy helper function
async function proxyToVectorDb(endpoint: string, options: RequestInit = {}) {
  try {
    const url = `${VECTOR_DB_URL}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    
    const data = await response.json();
    return { response, data };
  } catch (error) {
    logger.error('Vector DB proxy error:', error);
    throw error;
  }
}

// Get vector database stats
router.get('/stats', async (req, res) => {
  try {
    // Try to get stats from vector DB service
    try {
      const { data } = await proxyToVectorDb('/info') as any;
      res.json({ 
        success: true, 
        stats: {
          total_documents: (data as any).total_documents || 0,
          total_vectors: (data as any).total_vectors || 0,
          model_name: (data as any).model_name || process.env.EMBEDDING_MODEL || 'all-MiniLM-L6-v2',
          last_indexed: (data as any).last_indexed,
        }
      });
    } catch {
      // Fallback: query from database
      const result: any = await executeQuery(
        'SELECT COUNT(*) as count FROM vector_embeddings'
      );
      const count = Array.isArray(result) && result[0] ? Number(result[0].count) : 0;
      
      res.json({
        success: true,
        stats: {
          total_documents: count,
          total_vectors: count,
          model_name: process.env.EMBEDDING_MODEL || 'all-MiniLM-L6-v2',
          last_indexed: null,
        }
      });
    }
  } catch (error) {
    logger.error('Failed to get vector stats:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to get stats' 
    });
  }
});

// Get indexed documents
router.get('/documents', async (req, res) => {
  try {
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));
    
    const sql = `SELECT id, content, metadata, embedding_size, created_at, source 
       FROM vector_embeddings 
       ORDER BY created_at DESC 
       LIMIT ?`;
    
    const rows: any[] = await executeQuery(sql, [Number(limit)]);
    
    res.json({ success: true, documents: rows });
  } catch (error) {
    logger.error('Failed to get documents:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to fetch documents' 
    });
  }
});

// Delete document
router.delete('/documents/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    await executeQuery('DELETE FROM vector_embeddings WHERE id = ?', [id]);
    
    res.json({ success: true, message: 'Document deleted' });
  } catch (error) {
    logger.error('Failed to delete document:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to delete document' 
    });
  }
});

// Index text
router.post('/index', async (req, res) => {
  try {
    const { content, metadata = {} } = req.body;
    
    if (!content || typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({ 
        success: false, 
        error: 'Content is required and must be a non-empty string' 
      });
    }
    
    // In a real implementation, you would generate embeddings here
    // For now, we'll store the text with metadata
    const result: any = await executeQuery(
      `INSERT INTO vector_embeddings (content, metadata, source, created_at) 
       VALUES (?, ?, ?, NOW())`,
      [content, JSON.stringify(metadata), metadata.source || 'manual']
    );
    
    const id = result.insertId || result.lastInsertRowid;
    
    logger.info('Text indexed', { id, contentLength: content.length });
    
    res.json({ 
      success: true, 
      id,
      message: 'Text indexed successfully' 
    });
  } catch (error) {
    logger.error('Failed to index text:', error);
    return res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to index text' 
    });
  }
  
  return;
});

// Semantic search
router.post('/search', async (req, res) => {
  try {
    const { query, limit = 20 } = req.body;
    
    if (!query || typeof query !== 'string' || !query.trim()) {
      return res.status(400).json({ 
        success: false, 
        error: 'Query is required' 
      });
    }
    
    // Simple keyword search as fallback
    // In production, this would use vector similarity search
    const searchTerm = `%${query}%`;
    const safeLimit = Math.min(100, Math.max(1, parseInt(limit) || 20));
    
    const results: any[] = await executeQuery(
      `SELECT id, content, metadata, source, created_at,
              MATCH(content) AGAINST(? IN NATURAL LANGUAGE MODE) as relevance
       FROM vector_embeddings
       WHERE MATCH(content) AGAINST(? IN NATURAL LANGUAGE MODE)
       ORDER BY relevance DESC
       LIMIT ?`,
      [searchTerm, searchTerm, safeLimit]
    );
    
    // Add mock scores for now
    const scoredResults = results.map((r: any, i) => ({
      ...r,
      score: 1 - (i / results.length), // Mock decreasing scores
    }));
    
    res.json({ 
      success: true, 
      results: scoredResults,
      query 
    });
  } catch (error) {
    logger.error('Search failed:', error);
    return res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Search failed' 
    });
  }
  
  return;
});

// Index workspace files
router.post('/index-workspace', async (req, res) => {
  try {
    logger.info('Workspace indexing started');
    
    // This would scan the workspace and index files
    // For now, return a mock response
    res.json({
      success: true,
      indexed_count: 0,
      message: 'Workspace indexing not yet implemented'
    });
  } catch (error) {
    logger.error('Workspace indexing failed:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Workspace indexing failed' 
    });
  }
});

export default router;
