import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch all sessions
export async function GET() {
  try {
    let sessions = await db.session.findMany({
      orderBy: { startTime: 'desc' }
    })
    
    // If no sessions exist, seed with sample data
    if (sessions.length === 0) {
      const sampleSessions = [
        {
          userId: 'user_1',
          userName: 'John Doe',
          type: 'chat',
          status: 'active',
          tokenCount: 1523,
          lastActivity: new Date()
        },
        {
          userId: 'user_2',
          userName: 'Jane Smith',
          type: 'api',
          status: 'active',
          tokenCount: 892,
          lastActivity: new Date(Date.now() - 300000)
        },
        {
          userId: 'user_3',
          userName: 'Developer User',
          type: 'chat',
          status: 'completed',
          tokenCount: 2341,
          lastActivity: new Date(Date.now() - 3600000)
        },
      ]
      
      for (const session of sampleSessions) {
        await db.session.create({ data: session })
      }
      
      sessions = await db.session.findMany({
        orderBy: { startTime: 'desc' }
      })
    }
    
    return NextResponse.json({ sessions })
  } catch (error) {
    console.error('Error fetching sessions:', error)
    return NextResponse.json({ error: 'Failed to fetch sessions' }, { status: 500 })
  }
}
