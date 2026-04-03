import { create } from 'zustand'

export type PageType = 'dashboard' | 'models' | 'users' | 'vector' | 'sessions' | 'logs' | 'playground'

export interface User {
  id: string
  email: string
  name: string | null
  avatar: string | null
  roles: string
  status: string
  createdAt: string
  updatedAt: string
}

export interface LLMModel {
  id: string
  name: string
  displayName: string
  fileSize: string
  configPath: string
  status: string
  contextSize: number
  maxTokens: number
  temperature: number
  systemPrompt: string | null
  memoryUsage: string | null
  activeThreads: number
  loadedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface Session {
  id: string
  userId: string | null
  userName: string | null
  type: string
  startTime: string
  lastActivity: string
  tokenCount: number
  status: string
  modelId: string | null
  metadata: string | null
}

export interface VectorDocument {
  id: string
  sourceId: string
  fileName: string
  fileSize: string | null
  indexedAt: string
  lastModified: string
  metadata: string | null
  status: string
}

export interface SystemLog {
  id: string
  timestamp: string
  userId: string | null
  action: string
  status: string
  details: string | null
}

export interface ChatMessage {
  id: string
  sessionId: string
  role: 'user' | 'assistant' | 'system'
  content: string
  tokens: number | null
  latency: number | null
  timestamp: string
  modelId: string | null
  vectorUsed: boolean
  vectorSource: string | null
}

export interface SystemStatus {
  id: string
  activeModelId: string | null
  healthStatus: string
  uptime: number
  apiLatency: number
  totalRequests: number
  lastUpdated: string
}

interface AppState {
  // Navigation
  currentPage: PageType
  setCurrentPage: (page: PageType) => void
  sidebarCollapsed: boolean
  toggleSidebar: () => void
  
  // Theme
  theme: 'dark' | 'light'
  setTheme: (theme: 'dark' | 'light') => void
  
  // Current Admin User
  adminUser: {
    id: string
    name: string
    email: string
    avatar: string | null
  }
  
  // System Status
  systemStatus: SystemStatus | null
  setSystemStatus: (status: SystemStatus) => void
  
  // Models
  models: LLMModel[]
  setModels: (models: LLMModel[]) => void
  activeModel: LLMModel | null
  setActiveModel: (model: LLMModel | null) => void
  
  // Users
  users: User[]
  setUsers: (users: User[]) => void
  
  // Sessions
  sessions: Session[]
  setSessions: (sessions: Session[]) => void
  
  // Vector Documents
  vectorDocuments: VectorDocument[]
  setVectorDocuments: (docs: VectorDocument[]) => void
  
  // Logs
  logs: SystemLog[]
  setLogs: (logs: SystemLog[]) => void
  addLog: (log: SystemLog) => void
  
  // Chat
  chatMessages: ChatMessage[]
  setChatMessages: (messages: ChatMessage[]) => void
  addChatMessage: (message: ChatMessage) => void
  currentChatSessionId: string | null
  setCurrentChatSessionId: (id: string | null) => void
  systemPrompt: string
  setSystemPrompt: (prompt: string) => void
  
  // Loading States
  loading: {
    models: boolean
    users: boolean
    sessions: boolean
    vector: boolean
    logs: boolean
    chat: boolean
  }
  setLoading: (key: keyof AppState['loading'], value: boolean) => void
}

export const useAppStore = create<AppState>((set) => ({
  // Navigation
  currentPage: 'dashboard',
  setCurrentPage: (page) => set({ currentPage: page }),
  sidebarCollapsed: false,
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  
  // Theme
  theme: 'dark',
  setTheme: (theme) => set({ theme }),
  
  // Current Admin User (mock)
  adminUser: {
    id: 'admin_1',
    name: 'Admin User',
    email: 'admin@zombiecoder.dev',
    avatar: null,
  },
  
  // System Status
  systemStatus: null,
  setSystemStatus: (status) => set({ systemStatus: status }),
  
  // Models
  models: [],
  setModels: (models) => set({ models }),
  activeModel: null,
  setActiveModel: (model) => set({ activeModel: model }),
  
  // Users
  users: [],
  setUsers: (users) => set({ users }),
  
  // Sessions
  sessions: [],
  setSessions: (sessions) => set({ sessions }),
  
  // Vector Documents
  vectorDocuments: [],
  setVectorDocuments: (docs) => set({ vectorDocuments: docs }),
  
  // Logs
  logs: [],
  setLogs: (logs) => set({ logs }),
  addLog: (log) => set((state) => ({ logs: [log, ...state.logs].slice(0, 500) })),
  
  // Chat
  chatMessages: [],
  setChatMessages: (messages) => set({ chatMessages: messages }),
  addChatMessage: (message) => set((state) => ({ chatMessages: [...state.chatMessages, message] })),
  currentChatSessionId: null,
  setCurrentChatSessionId: (id) => set({ currentChatSessionId: id }),
  systemPrompt: 'You are a helpful AI assistant.',
  setSystemPrompt: (prompt) => set({ systemPrompt: prompt }),
  
  // Loading States
  loading: {
    models: false,
    users: false,
    sessions: false,
    vector: false,
    logs: false,
    chat: false,
  },
  setLoading: (key, value) => set((state) => ({ loading: { ...state.loading, [key]: value } })),
}))
