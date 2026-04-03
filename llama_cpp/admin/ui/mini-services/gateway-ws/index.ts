import { Server } from 'socket.io'

const PORT = 3003

const io = new Server(PORT, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
})

console.log(`ZombieCoder Gateway WebSocket Server running on port ${PORT}`)

// Store connected clients
const connectedClients = new Map<string, any>()

// System metrics simulation
let systemMetrics = {
  cpu: 45,
  memory: 68,
  latency: 45,
  totalRequests: 15234,
  activeSessions: 3,
  uptime: 86400000
}

// Event types
interface SystemEvent {
  type: 'log' | 'metrics' | 'session' | 'model'
  data: any
  timestamp: string
}

// Broadcast system metrics every 5 seconds
setInterval(() => {
  // Simulate metric changes
  systemMetrics.cpu = Math.max(20, Math.min(90, systemMetrics.cpu + (Math.random() - 0.5) * 10))
  systemMetrics.memory = Math.max(40, Math.min(85, systemMetrics.memory + (Math.random() - 0.5) * 5))
  systemMetrics.latency = Math.max(20, Math.min(100, systemMetrics.latency + (Math.random() - 0.5) * 20))
  systemMetrics.totalRequests += Math.floor(Math.random() * 5)
  systemMetrics.uptime += 5000
  
  const event: SystemEvent = {
    type: 'metrics',
    data: systemMetrics,
    timestamp: new Date().toISOString()
  }
  
  io.emit('system:event', event)
}, 5000)

// Simulate random system events
const eventTemplates = [
  { action: 'API request processed', status: 'success' },
  { action: 'Chat session started', status: 'success' },
  { action: 'Vector search completed', status: 'success' },
  { action: 'Memory cleanup performed', status: 'warning' },
  { action: 'Health check passed', status: 'success' },
  { action: 'Cache invalidated', status: 'success' },
  { action: 'Rate limit warning', status: 'warning' },
  { action: 'Session timeout', status: 'warning' },
]

setInterval(() => {
  if (Math.random() > 0.7) {
    const template = eventTemplates[Math.floor(Math.random() * eventTemplates.length)]
    const event: SystemEvent = {
      type: 'log',
      data: {
        id: `log_${Date.now()}`,
        timestamp: new Date().toISOString(),
        userId: `user_${Math.floor(Math.random() * 10)}`,
        action: template.action,
        status: template.status,
        details: `Automated system event`
      },
      timestamp: new Date().toISOString()
    }
    
    io.emit('system:event', event)
  }
}, 8000)

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`)
  connectedClients.set(socket.id, socket)
  
  // Send initial metrics
  socket.emit('system:event', {
    type: 'metrics',
    data: systemMetrics,
    timestamp: new Date().toISOString()
  })
  
  // Handle model load/unload events
  socket.on('model:load', (data) => {
    console.log(`Model load request: ${data.modelId}`)
    io.emit('system:event', {
      type: 'model',
      data: {
        action: 'load',
        modelId: data.modelId,
        status: 'loading'
      },
      timestamp: new Date().toISOString()
    })
    
    // Simulate loading time
    setTimeout(() => {
      io.emit('system:event', {
        type: 'model',
        data: {
          action: 'load',
          modelId: data.modelId,
          status: 'loaded'
        },
        timestamp: new Date().toISOString()
      })
    }, 2000)
  })
  
  socket.on('model:unload', (data) => {
    console.log(`Model unload request: ${data.modelId}`)
    io.emit('system:event', {
      type: 'model',
      data: {
        action: 'unload',
        modelId: data.modelId,
        status: 'unloaded'
      },
      timestamp: new Date().toISOString()
    })
  })
  
  // Handle session termination
  socket.on('session:terminate', (data) => {
    console.log(`Session terminate request: ${data.sessionId}`)
    io.emit('system:event', {
      type: 'session',
      data: {
        action: 'terminate',
        sessionId: data.sessionId,
        status: 'terminated'
      },
      timestamp: new Date().toISOString()
    })
  })
  
  // Handle chat messages
  socket.on('chat:message', (data) => {
    console.log(`Chat message received`)
    // Broadcast to all clients
    io.emit('system:event', {
      type: 'log',
      data: {
        id: `log_${Date.now()}`,
        timestamp: new Date().toISOString(),
        userId: data.userId || 'anonymous',
        action: 'Chat message sent',
        status: 'success',
        details: `Session: ${data.sessionId}`
      },
      timestamp: new Date().toISOString()
    })
  })
  
  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`)
    connectedClients.delete(socket.id)
  })
})

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('Shutting down WebSocket server...')
  io.close(() => {
    console.log('WebSocket server closed')
    process.exit(0)
  })
})
