import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import { Logger } from '../utils/logger';

export interface MemoryRow {
    id: number;
    agent_id?: string;
    user_id?: string;
    session_id?: string;
    content: string;
    embedding?: Buffer;
    memory_type?: string;
    importance_score?: number;
    metadata?: string;
    created_at: string;
    updated_at: string;
}

export interface MemoryIndexRow {
    id: number;
    memory_id: number;
    memory_table: string;
    embedding: Buffer;
    created_at: string;
}

export interface FileInfo {
    name: any;
    path: any;
    relativePath: any;
    type: string;
    size: any;
    modified: any;
    created: any;
    children?: any[];
}

export class MemoryService {
    private db: sqlite3.Database | null = null;
    private logger: Logger;
    private dbPath: string;

    constructor() {
        this.logger = new Logger();
        this.dbPath = path.join(process.cwd(), 'data', 'memory.db');
        this.ensureDataDirectory();
    }

    private ensureDataDirectory(): void {
        const dataDir = path.dirname(this.dbPath);
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
    }

    initialize(): Promise<void> {
        return new Promise((resolve, reject) => {
            this.db = new sqlite3.Database(this.dbPath, (err) => {
                if (err) {
                    this.logger.error('Failed to open database:', err);
                    reject(err);
                } else {
                    this.createTables()
                        .then(() => {
                            this.logger.info('Memory service initialized successfully');
                            resolve();
                        })
                        .catch(reject);
                }
            });
        });
    }

    private createTables(): Promise<void> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            // Agent memories table
            this.db.run(`
                CREATE TABLE IF NOT EXISTS agent_memories (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    agent_id TEXT NOT NULL,
                    session_id TEXT,
                    content TEXT NOT NULL,
                    embedding BLOB,
                    metadata TEXT,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `, (err) => {
                if (err) {
                    reject(err);
                    return;
                }

                // Individual memories table
                this.db!.run(`
                    CREATE TABLE IF NOT EXISTS individual_memories (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        user_id TEXT,
                        session_id TEXT,
                        content TEXT NOT NULL,
                        embedding BLOB,
                        memory_type TEXT DEFAULT 'general',
                        importance_score REAL DEFAULT 1.0,
                        metadata TEXT,
                        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
                    )
                `, (err) => {
                    if (err) {
                        reject(err);
                        return;
                    }

                    // Memory index for similarity search
                    this.db!.run(`
                        CREATE TABLE IF NOT EXISTS memory_index (
                            id INTEGER PRIMARY KEY AUTOINCREMENT,
                            memory_id INTEGER,
                            memory_table TEXT NOT NULL,
                            embedding BLOB NOT NULL,
                            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                        )
                    `, (err) => {
                        if (err) {
                            reject(err);
                            return;
                        }

                        // Session chat history for LangChain agents
                        this.db!.run(`
                            CREATE TABLE IF NOT EXISTS session_chat_history (
                                id INTEGER PRIMARY KEY AUTOINCREMENT,
                                session_id TEXT NOT NULL,
                                agent_id INTEGER,
                                role TEXT NOT NULL,
                                content TEXT NOT NULL,
                                workspace_path TEXT,
                                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                            )
                        `, (err) => {
                            if (err) {
                                reject(err);
                                return;
                            }

                            // Create indexes
                            this.createIndexes()
                                .then(resolve)
                                .catch(reject);
                        });
                    });
                });
            });
        });
    }

    private createIndexes(): Promise<void> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const indexes = [
                'CREATE INDEX IF NOT EXISTS idx_agent_memories_agent_id ON agent_memories(agent_id)',
                'CREATE INDEX IF NOT EXISTS idx_agent_memories_session_id ON agent_memories(session_id)',
                'CREATE INDEX IF NOT EXISTS idx_individual_memories_user_id ON individual_memories(user_id)',
                'CREATE INDEX IF NOT EXISTS idx_individual_memories_session_id ON individual_memories(session_id)',
                'CREATE INDEX IF NOT EXISTS idx_individual_memories_type ON individual_memories(memory_type)'
            ];

            let completed = 0;
            const total = indexes.length;

            indexes.forEach((sql, index) => {
                this.db!.run(sql, (err) => {
                    if (err) {
                        reject(err);
                        return;
                    }

                    completed++;
                    if (completed === total) {
                        resolve();
                    }
                });
            });
        });
    }

    async addAgentMemory(
        agentId: string,
        content: string,
        sessionId?: string,
        embedding?: Buffer,
        metadata?: any
    ): Promise<number> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const self = this; // Store reference to MemoryService instance

            const stmt = this.db.prepare(`
                INSERT INTO agent_memories (agent_id, session_id, content, embedding, metadata)
                VALUES (?, ?, ?, ?, ?)
            `);

            stmt.run([
                agentId,
                sessionId || null,
                content,
                embedding || null,
                JSON.stringify(metadata || {})
            ], function (this: sqlite3.RunResult, err: any) {
                if (err) {
                    reject(err);
                } else {
                    const memoryId = this.lastID;

                    // Add to index if embedding provided
                    if (embedding) {
                        self.addToIndex(memoryId, 'agent_memories', embedding)
                            .then(() => resolve(memoryId))
                            .catch(reject);
                    } else {
                        resolve(memoryId);
                    }
                }
            });

            stmt.finalize();
        });
    }

    async addIndividualMemory(
        userId: string,
        content: string,
        memoryType: string = 'general',
        embedding?: Buffer,
        importanceScore: number = 1.0,
        sessionId?: string,
        metadata?: any
    ): Promise<number> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const self = this; // Store reference to MemoryService instance

            const stmt = this.db.prepare(`
                INSERT INTO individual_memories (user_id, session_id, content, embedding, memory_type, importance_score, metadata)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `);

            stmt.run([
                userId,
                sessionId || null,
                content,
                embedding || null,
                memoryType,
                importanceScore,
                JSON.stringify(metadata || {})
            ], function (this: sqlite3.RunResult, err: any) {
                if (err) {
                    reject(err);
                } else {
                    const memoryId = this.lastID;

                    // Add to index if embedding provided
                    if (embedding) {
                        self.addToIndex(memoryId, 'individual_memories', embedding)
                            .then(() => resolve(memoryId))
                            .catch(reject);
                    } else {
                        resolve(memoryId);
                    }
                }
            });

            stmt.finalize();
        });
    }

    private async addToIndex(memoryId: number, memoryTable: string, embedding: Buffer): Promise<void> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const stmt = this.db.prepare(`
                INSERT INTO memory_index (memory_id, memory_table, embedding)
                VALUES (?, ?, ?)
            `);

            stmt.run([memoryId, memoryTable, embedding], function (this: sqlite3.RunResult, err: any) {
                if (err) {
                    reject(err);
                } else {
                    resolve();
                }
            });

            stmt.finalize();
        });
    }

    async getAgentMemories(
        agentId: string,
        sessionId?: string,
        limit: number = 50
    ): Promise<any[]> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            let sql = 'SELECT * FROM agent_memories WHERE agent_id = ?';
            const params: any[] = [agentId];

            if (sessionId) {
                sql += ' AND session_id = ?';
                params.push(sessionId);
            }

            sql += ' ORDER BY created_at DESC LIMIT ?';
            params.push(limit);

            this.db.all(sql, params, (err, rows: MemoryRow[]) => {
                if (err) {
                    reject(err);
                } else {
                    const memories = rows.map((memory: MemoryRow) => ({
                        ...memory,
                        metadata: memory.metadata ? JSON.parse(memory.metadata) : {}
                    }));
                    resolve(memories);
                }
            });
        });
    }

    async getIndividualMemories(
        userId: string,
        memoryType?: string,
        sessionId?: string,
        limit: number = 50
    ): Promise<any[]> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            let sql = 'SELECT * FROM individual_memories WHERE user_id = ?';
            const params: any[] = [userId];

            if (memoryType) {
                sql += ' AND memory_type = ?';
                params.push(memoryType);
            }

            if (sessionId) {
                sql += ' AND session_id = ?';
                params.push(sessionId);
            }

            sql += ' ORDER BY importance_score DESC, created_at DESC LIMIT ?';
            params.push(limit);

            this.db.all(sql, params, (err, rows: MemoryRow[]) => {
                if (err) {
                    reject(err);
                } else {
                    const memories = rows.map((memory: MemoryRow) => ({
                        ...memory,
                        metadata: memory.metadata ? JSON.parse(memory.metadata) : {}
                    }));
                    resolve(memories);
                }
            });
        });
    }

    async searchSimilarMemories(
        queryEmbedding: Buffer,
        memoryTable: 'agent_memories' | 'individual_memories',
        limit: number = 10,
        threshold: number = 0.7
    ): Promise<any[]> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const sql = `
                SELECT mi.*, m.content, m.metadata, m.created_at
                FROM memory_index mi
                JOIN ${memoryTable} m ON mi.memory_id = m.id
                WHERE mi.memory_table = ?
                ORDER BY mi.created_at DESC
                LIMIT ?
            `;

            this.db.all(sql, [memoryTable, limit * 2], (err, rows: any[]) => {
                if (err) {
                    reject(err);
                } else {
                    // Calculate similarity scores
                    const similarMemories = rows
                        .map((memory: any) => {
                            const similarity = this.calculateCosineSimilarity(
                                queryEmbedding,
                                memory.embedding
                            );
                            return {
                                ...memory,
                                similarity,
                                metadata: memory.metadata ? JSON.parse(memory.metadata) : {}
                            };
                        })
                        .filter((memory: any) => memory.similarity >= threshold)
                        .sort((a: any, b: any) => b.similarity - a.similarity)
                        .slice(0, limit);

                    resolve(similarMemories);
                }
            });
        });
    }

    private calculateCosineSimilarity(embedding1: Buffer, embedding2: Buffer): number {
        const toFloat32 = (buf: Buffer): Float32Array | null => {
            if (!buf || buf.length === 0) return null;
            if (buf.length % 4 !== 0) return null;
            return new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4);
        };

        const v1 = toFloat32(embedding1);
        const v2 = toFloat32(embedding2);
        if (!v1 || !v2) return 0;
        if (v1.length !== v2.length) return 0;

        let dot = 0;
        let norm1 = 0;
        let norm2 = 0;

        for (let i = 0; i < v1.length; i++) {
            const a = v1[i];
            const b = v2[i];
            dot += a * b;
            norm1 += a * a;
            norm2 += b * b;
        }

        if (norm1 === 0 || norm2 === 0) return 0;
        return dot / (Math.sqrt(norm1) * Math.sqrt(norm2));
    }

    async updateAgentMemory(memoryId: number, content: string, embedding?: Buffer): Promise<void> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const stmt = this.db.prepare(`
                UPDATE agent_memories SET content = ?, embedding = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
            `);

            stmt.run([content, embedding || null, memoryId], (err) => {
                if (err) {
                    reject(err);
                } else {
                    // Update index if embedding provided
                    if (embedding) {
                        const updateStmt = this.db!.prepare(`
                            UPDATE memory_index SET embedding = ? WHERE memory_id = ? AND memory_table = ?
                        `);
                        updateStmt.run([embedding, memoryId, 'agent_memories'], (updateErr) => {
                            if (updateErr) {
                                reject(updateErr);
                            } else {
                                resolve();
                            }
                        });
                        updateStmt.finalize();
                    } else {
                        resolve();
                    }
                }
            });

            stmt.finalize();
        });
    }

    async updateIndividualMemory(memoryId: number, content: string, embedding?: Buffer): Promise<void> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const stmt = this.db.prepare(`
                UPDATE individual_memories SET content = ?, embedding = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
            `);

            stmt.run([content, embedding || null, memoryId], (err) => {
                if (err) {
                    reject(err);
                } else {
                    // Update index if embedding provided
                    if (embedding) {
                        const updateStmt = this.db!.prepare(`
                            UPDATE memory_index SET embedding = ? WHERE memory_id = ? AND memory_table = ?
                        `);
                        updateStmt.run([embedding, memoryId, 'individual_memories'], (updateErr) => {
                            if (updateErr) {
                                reject(updateErr);
                            } else {
                                resolve();
                            }
                        });
                        updateStmt.finalize();
                    } else {
                        resolve();
                    }
                }
            });

            stmt.finalize();
        });
    }

    async deleteAgentMemory(memoryId: number): Promise<void> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            this.db.run('DELETE FROM agent_memories WHERE id = ?', [memoryId], (err) => {
                if (err) {
                    reject(err);
                } else {
                    this.db!.run('DELETE FROM memory_index WHERE memory_id = ? AND memory_table = ?',
                        [memoryId, 'agent_memories'], (indexErr) => {
                            if (indexErr) {
                                reject(indexErr);
                            } else {
                                this.logger.info(`Agent memory deleted`, { memoryId });
                                resolve();
                            }
                        });
                }
            });
        });
    }

    async deleteIndividualMemory(memoryId: number): Promise<void> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            this.db.run('DELETE FROM individual_memories WHERE id = ?', [memoryId], (err) => {
                if (err) {
                    reject(err);
                } else {
                    this.db!.run('DELETE FROM memory_index WHERE memory_id = ? AND memory_table = ?',
                        [memoryId, 'individual_memories'], (indexErr) => {
                            if (indexErr) {
                                reject(indexErr);
                            } else {
                                this.logger.info(`Individual memory deleted`, { memoryId });
                                resolve();
                            }
                        });
                }
            });
        });
    }

    async getMemoryStats(): Promise<any> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const queries = [
                'SELECT COUNT(*) as count FROM agent_memories',
                'SELECT COUNT(*) as count FROM individual_memories',
                'SELECT COUNT(*) as count FROM memory_index'
            ];

            let completed = 0;
            const results: any = {};

            queries.forEach((sql, index) => {
                this.db!.get(sql, (err, row: any) => {
                    if (err) {
                        reject(err);
                        return;
                    }

                    const key = index === 0 ? 'agentMemories' :
                        index === 1 ? 'individualMemories' : 'indexedMemories';
                    results[key] = row.count;

                    completed++;
                    if (completed === queries.length) {
                        results.databaseSize = fs.existsSync(this.dbPath) ? fs.statSync(this.dbPath).size : 0;
                        resolve(results);
                    }
                });
            });
        });
    }

    /**
     * Save a chat message to session history (for LangChain agents)
     */
    async saveSessionMessage(sessionId: string, agentId: number | undefined, role: 'user' | 'assistant' | 'system', content: string, workspacePath?: string): Promise<number> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const sql = `INSERT INTO session_chat_history (session_id, agent_id, role, content, workspace_path) VALUES (?, ?, ?, ?, ?)`;
            this.db.run(sql, [sessionId, agentId ?? null, role, content, workspacePath ?? null], function(err) {
                if (err) {
                    reject(err);
                    return;
                }
                resolve(this.lastID);
            });
        });
    }

    /**
     * Get chat history for a session
     */
    async getSessionHistory(sessionId: string, limit: number = 20): Promise<Array<{ role: string; content: string; created_at: string }>> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const sql = `SELECT role, content, created_at FROM session_chat_history WHERE session_id = ? ORDER BY created_at DESC LIMIT ?`;
            this.db.all(sql, [sessionId, limit], (err, rows: any[]) => {
                if (err) {
                    reject(err);
                    return;
                }
                // Reverse to get chronological order
                resolve(rows.reverse());
            });
        });
    }

    /**
     * Clear session history
     */
    async clearSessionHistory(sessionId: string): Promise<void> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            this.db.run('DELETE FROM session_chat_history WHERE session_id = ?', [sessionId], (err) => {
                if (err) {
                    reject(err);
                    return;
                }
                resolve();
            });
        });
    }

    /**
     * Get memory statistics for a specific agent
     */
    async getAgentMemoryStats(agentId: string): Promise<{
        totalMemories: number;
        sessionsCount: number;
        avgImportance: number;
        dateRange: { earliest: string; latest: string };
    }> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const queries = [
                `SELECT COUNT(*) as count FROM agent_memories WHERE agent_id = ?`,
                `SELECT COUNT(DISTINCT session_id) as count FROM agent_memories WHERE agent_id = ? AND session_id IS NOT NULL`,
                `SELECT MIN(created_at) as earliest, MAX(created_at) as latest FROM agent_memories WHERE agent_id = ?`
            ];

            let completed = 0;
            const results: any = {
                totalMemories: 0,
                sessionsCount: 0,
                avgImportance: 0,
                dateRange: { earliest: '', latest: '' }
            };

            // Get total memories
            this.db.get(queries[0], [agentId], (err, row: any) => {
                if (err) {
                    reject(err);
                    return;
                }
                results.totalMemories = row?.count || 0;
                completed++;
                checkCompletion();
            });

            // Get unique sessions count
            this.db.get(queries[1], [agentId], (err, row: any) => {
                if (err) {
                    reject(err);
                    return;
                }
                results.sessionsCount = row?.count || 0;
                completed++;
                checkCompletion();
            });

            // Get date range
            this.db.get(queries[2], [agentId], (err, row: any) => {
                if (err) {
                    reject(err);
                    return;
                }
                results.dateRange = {
                    earliest: row?.earliest || '',
                    latest: row?.latest || ''
                };
                completed++;
                checkCompletion();
            });

            function checkCompletion() {
                if (completed === 3) {
                    resolve(results);
                }
            }
        });
    }

    /**
     * Get agent memories with advanced filtering and pagination
     */
    async getAgentMemoriesFiltered(filters: {
        agentId: string;
        sessionId?: string;
        startDate?: string;
        endDate?: string;
        limit?: number;
        offset?: number;
    }): Promise<{ memories: any[]; total: number; hasMore: boolean; }> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const { agentId, sessionId, startDate, endDate, limit = 50, offset = 0 } = filters;
            
            // Build WHERE clause
            let whereClause = 'WHERE agent_id = ?';
            const params: any[] = [agentId];

            if (sessionId) {
                whereClause += ' AND session_id = ?';
                params.push(sessionId);
            }

            if (startDate) {
                whereClause += ' AND created_at >= ?';
                params.push(startDate);
            }

            if (endDate) {
                whereClause += ' AND created_at <= ?';
                params.push(endDate);
            }

            // Get total count
            const countSql = `SELECT COUNT(*) as total FROM agent_memories ${whereClause}`;
            
            this.db.get(countSql, params, (err, countRow: any) => {
                if (err) {
                    reject(err);
                    return;
                }

                const total = countRow?.total || 0;
                const safeLimit = Math.min(100, Math.max(1, parseInt(String(limit), 10) || 50));
                const safeOffset = Math.max(0, parseInt(String(offset), 10) || 0);

                // Get paginated results
                const dataSql = `SELECT * FROM agent_memories ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`;
                const dataParams = [...params, safeLimit, safeOffset];

                this.db!.all(dataSql, dataParams, (err, rows: MemoryRow[]) => {
                    if (err) {
                        reject(err);
                        return;
                    }

                    const memories = rows.map((memory: MemoryRow) => ({
                        ...memory,
                        metadata: memory.metadata ? JSON.parse(memory.metadata) : {}
                    }));

                    const hasMore = (safeOffset + safeLimit) < total;

                    resolve({ memories, total, hasMore });
                });
            });
        });
    }

    /**
     * Search within agent's memories (keyword search using FULLTEXT-like approach)
     */
    async searchAgentMemories(
        agentId: string,
        query: string,
        useSemantic: boolean = true
    ): Promise<any[]> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            if (!query || !query.trim()) {
                resolve([]);
                return;
            }

            // Keyword search using LIKE (SQLite doesn't have native FULLTEXT without FTS5)
            const keywordSearchSql = `
                SELECT *, 
                    CASE 
                        WHEN content LIKE ? THEN 3
                        WHEN content LIKE ? THEN 2
                        WHEN content LIKE ? THEN 1
                        ELSE 0
                    END as relevance_score
                FROM agent_memories
                WHERE agent_id = ? AND (
                    content LIKE ? OR 
                    content LIKE ? OR 
                    content LIKE ?
                )
                ORDER BY relevance_score DESC, created_at DESC
                LIMIT 50
            `;

            const searchTerm = `%${query}%`;
            const wordStartTerm = `${query}%`;
            const wordEndTerm = `%${query}`;

            this.db.all(keywordSearchSql, [
                searchTerm,
                wordStartTerm,
                wordEndTerm,
                agentId,
                searchTerm,
                wordStartTerm,
                wordEndTerm
            ], (err, rows: any[]) => {
                if (err) {
                    reject(err);
                    return;
                }

                const results = rows.map((row: any) => ({
                    ...row,
                    metadata: row.metadata ? JSON.parse(row.metadata) : {},
                    searchType: 'keyword'
                }));

                resolve(results);
            });
        });
    }

    /**
     * Export all agent memories to JSON format
     */
    async exportAgentMemories(agentId: string): Promise<any> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const sql = `SELECT * FROM agent_memories WHERE agent_id = ? ORDER BY created_at ASC`;

            this.db.all(sql, [agentId], (err, rows: MemoryRow[]) => {
                if (err) {
                    reject(err);
                    return;
                }

                const exportData = {
                    exportedAt: new Date().toISOString(),
                    agentId,
                    version: '1.0',
                    memories: rows.map((memory: MemoryRow) => ({
                        id: memory.id,
                        sessionId: memory.session_id,
                        content: memory.content,
                        metadata: memory.metadata ? JSON.parse(memory.metadata) : {},
                        createdAt: memory.created_at,
                        updatedAt: memory.updated_at
                    })),
                    stats: {
                        totalMemories: rows.length,
                        dateRange: {
                            earliest: rows[0]?.created_at || null,
                            latest: rows[rows.length - 1]?.created_at || null
                        }
                    }
                };

                resolve(exportData);
            });
        });
    }

    /**
     * Import agent memories from JSON export
     */
    async importAgentMemories(
        agentId: string,
        memories: any[],
        mergeStrategy: 'skip' | 'merge' | 'replace' = 'skip'
    ): Promise<{ imported: number; skipped: number; errors: number; }> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            if (!Array.isArray(memories)) {
                reject(new Error('Invalid memories format - must be an array'));
                return;
            }

            const result = { imported: 0, skipped: 0, errors: 0 };

            // Start transaction
            this.db!.serialize(async () => {
                this.db!.run('BEGIN TRANSACTION');

                try {
                    for (const memory of memories) {
                        try {
                            // Validate memory object
                            if (!memory.content) {
                                result.errors++;
                                continue;
                            }

                            // Check for duplicates if strategy is 'skip'
                            if (mergeStrategy === 'skip') {
                                const exists = await new Promise<boolean>((checkResolve) => {
                                    this.db!.get(
                                        'SELECT id FROM agent_memories WHERE agent_id = ? AND content = ?',
                                        [agentId, memory.content],
                                        (err, row: any) => {
                                            checkResolve(!err && !!row);
                                        }
                                    );
                                });

                                if (exists) {
                                    result.skipped++;
                                    continue;
                                }
                            }

                            // Insert memory
                            const stmt = this.db!.prepare(`
                                INSERT INTO agent_memories (agent_id, session_id, content, metadata, created_at, updated_at)
                                VALUES (?, ?, ?, ?, ?, ?)
                            `);

                            stmt.run([
                                agentId,
                                memory.sessionId || null,
                                memory.content,
                                JSON.stringify(memory.metadata || {}),
                                memory.createdAt || new Date().toISOString(),
                                memory.updatedAt || new Date().toISOString()
                            ], function(err) {
                                if (err) {
                                    result.errors++;
                                } else {
                                    result.imported++;
                                }
                            });

                            stmt.finalize();
                        } catch (error) {
                            result.errors++;
                        }
                    }

                    this.db!.run('COMMIT', (err) => {
                        if (err) {
                            this.db!.run('ROLLBACK');
                            reject(err);
                        } else {
                            resolve(result);
                        }
                    });
                } catch (error) {
                    this.db!.run('ROLLBACK');
                    reject(error);
                }
            });
        });
    }

    /**
     * Delete all memories for a specific agent
     */
    async deleteAllAgentMemories(agentId: string): Promise<number> {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            // First get count of memories to delete
            this.db.get(
                'SELECT COUNT(*) as count FROM agent_memories WHERE agent_id = ?',
                [agentId],
                (err, countRow: any) => {
                    if (err) {
                        reject(err);
                        return;
                    }

                    const count = countRow?.count || 0;

                    // Delete the memories
                    this.db!.run(
                        'DELETE FROM agent_memories WHERE agent_id = ?',
                        [agentId],
                        (deleteErr) => {
                            if (deleteErr) {
                                reject(deleteErr);
                                return;
                            }

                            // Also delete from index
                            this.db!.run(
                                'DELETE FROM memory_index WHERE memory_id IN (SELECT id FROM agent_memories WHERE agent_id = ?)',
                                [agentId],
                                (indexErr) => {
                                    if (indexErr) {
                                        this.logger.warn('Failed to delete from memory index:', indexErr);
                                    }
                                    
                                    this.logger.info(`Deleted all memories for agent ${agentId}`, { count });
                                    resolve(count);
                                }
                            );
                        }
                    );
                }
            );
        });
    }

    async close(): Promise<void> {
        return new Promise((resolve) => {
            if (this.db) {
                this.db.close((err) => {
                    if (err) {
                        this.logger.error('Error closing database:', err);
                    } else {
                        this.logger.info('Memory service closed');
                    }
                    this.db = null;
                    resolve();
                });
            } else {
                resolve();
            }
        });
    }
}
