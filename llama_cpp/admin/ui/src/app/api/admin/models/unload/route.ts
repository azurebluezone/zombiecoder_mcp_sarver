import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const { modelId } = await request.json()
    
    if (!modelId) {
      return NextResponse.json({ error: 'Model ID is required' }, { status: 400 })
    }
    
    const model = await db.lLMModel.findUnique({
      where: { id: modelId }
    })
    
    if (!model) {
      return NextResponse.json({ error: 'Model not found' }, { status: 404 })
    }
    
    // Unload the model
    await db.lLMModel.update({
      where: { id: modelId },
      data: {
        status: 'unloaded',
        loadedAt: null,
        memoryUsage: null,
        activeThreads: 0
      }
    })
    
    // Update system status
    await db.systemStatus.upsert({
      where: { id: 'system_status' },
      update: {
        activeModelId: null,
        healthStatus: 'operational'
      },
      create: {
        id: 'system_status',
        healthStatus: 'operational'
      }
    })
    
    // Log the action
    await db.systemLog.create({
      data: {
        userId: 'admin_1',
        action: `POST /admin/v1/models/unload ${model.name}`,
        status: 'success',
        details: `Model unloaded successfully`
      }
    })
    
    return NextResponse.json({ 
      success: true, 
      message: `Model ${model.name} unloaded successfully` 
    })
  } catch (error) {
    console.error('Error unloading model:', error)
    return NextResponse.json({ error: 'Failed to unload model' }, { status: 500 })
  }
}
