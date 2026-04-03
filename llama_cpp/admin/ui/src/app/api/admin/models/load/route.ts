import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const { modelId } = await request.json()
    
    if (!modelId) {
      return NextResponse.json({ error: 'Model ID is required' }, { status: 400 })
    }
    
    // Get the model
    const model = await db.lLMModel.findUnique({
      where: { id: modelId }
    })
    
    if (!model) {
      return NextResponse.json({ error: 'Model not found' }, { status: 404 })
    }
    
    // Simulate loading time
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // Unload any currently loaded models
    await db.lLMModel.updateMany({
      where: { status: 'loaded' },
      data: { 
        status: 'unloaded',
        loadedAt: null,
        memoryUsage: null,
        activeThreads: 0
      }
    })
    
    // Load the selected model
    await db.lLMModel.update({
      where: { id: modelId },
      data: {
        status: 'loaded',
        loadedAt: new Date(),
        memoryUsage: '6.2 GB',
        activeThreads: 0
      }
    })
    
    // Update system status
    await db.systemStatus.upsert({
      where: { id: 'system_status' },
      update: {
        activeModelId: modelId,
        healthStatus: 'operational'
      },
      create: {
        id: 'system_status',
        activeModelId: modelId,
        healthStatus: 'operational'
      }
    })
    
    // Log the action
    await db.systemLog.create({
      data: {
        userId: 'admin_1',
        action: `POST /admin/v1/models/load ${model.name}`,
        status: 'success',
        details: `Model loaded successfully`
      }
    })
    
    return NextResponse.json({ 
      success: true, 
      message: `Model ${model.name} loaded successfully` 
    })
  } catch (error) {
    console.error('Error loading model:', error)
    return NextResponse.json({ error: 'Failed to load model' }, { status: 500 })
  }
}
