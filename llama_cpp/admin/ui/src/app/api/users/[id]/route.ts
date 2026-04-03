import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { name, email, roles, status } = await request.json()
    
    const user = await db.user.update({
      where: { id },
      data: {
        name: name || null,
        email,
        roles,
        status
      }
    })
    
    // Log the action
    await db.systemLog.create({
      data: {
        userId: 'admin_1',
        action: `PUT /users/${id}`,
        status: 'success',
        details: `User updated successfully`
      }
    })
    
    return NextResponse.json({ user })
  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    await db.user.delete({
      where: { id }
    })
    
    // Log the action
    await db.systemLog.create({
      data: {
        userId: 'admin_1',
        action: `DELETE /users/${id}`,
        status: 'success',
        details: `User deleted successfully`
      }
    })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting user:', error)
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 })
  }
}
