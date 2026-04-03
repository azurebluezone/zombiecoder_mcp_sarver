import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch system status
export async function GET() {
  try {
    let status = await db.systemStatus.findUnique({
      where: { id: 'system_status' }
    })
    
    // If no status exists, create default
    if (!status) {
      status = await db.systemStatus.create({
        data: {
          id: 'system_status',
          healthStatus: 'operational',
          uptime: 86400000, // 24 hours in ms
          apiLatency: 45,
          totalRequests: 15234
        }
      })
    }
    
    // Simulate updating uptime and latency
    const updatedStatus = await db.systemStatus.update({
      where: { id: 'system_status' },
      data: {
        uptime: status.uptime + Math.floor(Math.random() * 1000),
        apiLatency: 30 + Math.floor(Math.random() * 30),
        totalRequests: status.totalRequests + Math.floor(Math.random() * 10)
      }
    })
    
    return NextResponse.json({ status: updatedStatus })
  } catch (error) {
    console.error('Error fetching system status:', error)
    return NextResponse.json({ error: 'Failed to fetch system status' }, { status: 500 })
  }
}
