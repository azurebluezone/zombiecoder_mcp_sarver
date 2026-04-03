import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    // Update session status to terminated
    await db.session.update({
      where: { id },
      data: { status: 'terminated' }
    })
    
    // Log the action
    await db.systemLog.create({
      data: {
        userId: 'admin_1',
        action: `DELETE /admin/v1/sessions/${id}`,
        status: 'success',
        details: `Session terminated`
      }
    })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error terminating session:', error)
    return NextResponse.json({ error: 'Failed to terminate session' }, { status: 500 })
  }
}
