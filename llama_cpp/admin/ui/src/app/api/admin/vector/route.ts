import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch all vector documents
export async function GET() {
  try {
    let documents = await db.vectorDocument.findMany({
      orderBy: { indexedAt: 'desc' }
    })
    
    // If no documents exist, seed with sample data
    if (documents.length === 0) {
      const sampleDocs = [
        {
          sourceId: 'doc_001',
          fileName: 'api_documentation.pdf',
          fileSize: '2.4 MB',
          status: 'indexed',
          metadata: JSON.stringify({ pages: 45, language: 'en' })
        },
        {
          sourceId: 'doc_002',
          fileName: 'user_manual.md',
          fileSize: '156 KB',
          status: 'indexed',
          metadata: JSON.stringify({ sections: 12, language: 'en' })
        },
        {
          sourceId: 'doc_003',
          fileName: 'architecture_overview.pdf',
          fileSize: '1.8 MB',
          status: 'indexed',
          metadata: JSON.stringify({ pages: 28, language: 'en' })
        },
        {
          sourceId: 'doc_004',
          fileName: 'code_examples.zip',
          fileSize: '456 KB',
          status: 'processing',
          metadata: JSON.stringify({ files: 23 })
        },
      ]
      
      for (const doc of sampleDocs) {
        await db.vectorDocument.create({ data: doc })
      }
      
      documents = await db.vectorDocument.findMany({
        orderBy: { indexedAt: 'desc' }
      })
    }
    
    return NextResponse.json({ documents })
  } catch (error) {
    console.error('Error fetching vector documents:', error)
    return NextResponse.json({ error: 'Failed to fetch vector documents' }, { status: 500 })
  }
}
