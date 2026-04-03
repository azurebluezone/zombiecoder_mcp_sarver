import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch all users
export async function GET() {
  try {
    let users = await db.user.findMany({
      orderBy: { createdAt: 'desc' }
    })
    
    // If no users exist, seed with sample data
    if (users.length === 0) {
      const sampleUsers = [
        {
          email: 'admin@zombiecoder.dev',
          name: 'Admin User',
          roles: 'admin',
          status: 'active',
        },
        {
          email: 'john@example.com',
          name: 'John Doe',
          roles: 'user',
          status: 'active',
        },
        {
          email: 'jane@example.com',
          name: 'Jane Smith',
          roles: 'user,moderator',
          status: 'active',
        },
        {
          email: 'dev@example.com',
          name: 'Developer User',
          roles: 'developer',
          status: 'active',
        },
        {
          email: 'inactive@example.com',
          name: 'Inactive User',
          roles: 'user',
          status: 'inactive',
        },
      ]
      
      for (const user of sampleUsers) {
        await db.user.create({ data: user })
      }
      
      users = await db.user.findMany({
        orderBy: { createdAt: 'desc' }
      })
    }
    
    return NextResponse.json({ users })
  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
  }
}
