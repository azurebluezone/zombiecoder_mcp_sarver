import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function DELETE() {
  try {
    // Delete all vector documents
    await db.vectorDocument.deleteMany()
    
    // Log the action
    await db.systemLog.create({
      data: {
        userId: 'admin_1',
        action: 'DELETE /vector/clear',
        status: 'success',
        details: 'All vector documents cleared'
      }
    })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error clearing vector index:', error)
    return NextResponse.json({ error: 'Failed to clear vector index' }, { status: 500 })
  }
}
