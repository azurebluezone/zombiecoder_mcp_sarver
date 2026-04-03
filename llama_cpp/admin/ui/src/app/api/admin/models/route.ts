import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch all models
export async function GET() {
  try {
    let models = await db.lLMModel.findMany({
      orderBy: { createdAt: 'desc' }
    })
    
    // If no models exist, seed with sample data
    if (models.length === 0) {
      const sampleModels = [
        {
          name: 'llama-3-8b',
          displayName: 'Llama 3 8B',
          fileSize: '4.8 GB',
          configPath: '/models/llama-3-8b/config.json',
          status: 'unloaded',
          contextSize: 8192,
          maxTokens: 4096,
          temperature: 0.7,
          systemPrompt: 'You are a helpful AI assistant.',
        },
        {
          name: 'gemma-2b-it',
          displayName: 'Gemma 2B IT',
          fileSize: '1.4 GB',
          configPath: '/models/gemma-2b-it/config.json',
          status: 'unloaded',
          contextSize: 4096,
          maxTokens: 2048,
          temperature: 0.8,
          systemPrompt: 'You are a helpful AI assistant.',
        },
        {
          name: 'mistral-7b',
          displayName: 'Mistral 7B',
          fileSize: '4.2 GB',
          configPath: '/models/mistral-7b/config.json',
          status: 'unloaded',
          contextSize: 8192,
          maxTokens: 4096,
          temperature: 0.7,
          systemPrompt: 'You are a helpful AI assistant.',
        },
        {
          name: 'phi-3-mini',
          displayName: 'Phi-3 Mini',
          fileSize: '2.3 GB',
          configPath: '/models/phi-3-mini/config.json',
          status: 'unloaded',
          contextSize: 4096,
          maxTokens: 2048,
          temperature: 0.7,
          systemPrompt: 'You are a helpful AI assistant.',
        },
      ]
      
      for (const model of sampleModels) {
        await db.lLMModel.create({ data: model })
      }
      
      models = await db.lLMModel.findMany({
        orderBy: { createdAt: 'desc' }
      })
    }
    
    return NextResponse.json({ models })
  } catch (error) {
    console.error('Error fetching models:', error)
    return NextResponse.json({ error: 'Failed to fetch models' }, { status: 500 })
  }
}
