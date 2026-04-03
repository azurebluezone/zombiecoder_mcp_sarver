'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAppStore, PageType, User, LLMModel, Session, VectorDocument, SystemLog, ChatMessage } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'
import {
  Activity,
  AlertTriangle,
  Brain,
  ChevronLeft,
  ChevronRight,
  Database,
  HardDrive,
  Home,
  LogOut,
  MessageSquare,
  Moon,
  Server,
  Settings,
  Sun,
  Terminal,
  Trash2,
  Users,
  Zap,
  Search,
  Play,
  Square,
  RefreshCw,
  Send,
  Clock,
  Cpu,
  Loader2,
  Plus,
  Edit,
  MoreHorizontal,
  Shield,
  Info,
  ArrowUpRight,
  Sparkles,
  Image as ImageIcon,
  Video,
  Mic2,
  Box,
  Rocket,
  Layout,
  Cloud,
  Download,
  Upload,
  Archive,
  FileDown,
  RotateCcw,
} from 'lucide-react'
import { toast } from 'sonner'

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString()
}

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'operational':
    case 'active':
    case 'loaded':
    case 'healthy':
    case 'indexed':
    case 'success':
      return 'bg-matrix-green text-black'
    case 'degraded':
    case 'loading':
    case 'processing':
    case 'warning':
      return 'bg-warning-yellow text-black'
    case 'error':
    case 'terminated':
    case 'suspended':
      return 'bg-destructive text-white'
    default:
      return 'bg-muted text-muted-foreground'
  }
}

// ============================================================================
// LANDING PAGE COMPONENTS
// ============================================================================

function LandingPage({ onEnterAdmin }: { onEnterAdmin: () => void }) {
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-black/80 backdrop-blur-md">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-tr from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-semibold tracking-tight">ZombieCoder Gateway</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <span className="text-sm text-gray-400">Documentation</span>
            <span className="text-sm text-gray-400">API Reference</span>
            <span className="text-sm text-gray-400">Case Studies</span>
            <Button 
              variant="outline" 
              className="rounded-full border-white/20 text-sm hover:bg-white/5"
              onClick={onEnterAdmin}
            >
              <Settings className="w-4 h-4 mr-2" />
              Admin Panel
            </Button>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative pt-24 pb-16 overflow-hidden">
          <div className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px),
                               linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)`,
              backgroundSize: '40px 40px'
            }}
          />
          <div className="container mx-auto px-6 relative z-10 text-center">
            <h1 className="text-5xl md:text-7xl font-light mb-6 tracking-tight">
              <span className="text-primary">ZombieCoder</span> LLM Gateway
            </h1>
            <p className="max-w-2xl mx-auto text-xl text-gray-400 font-light mb-12">
              Unified gateway for managing multiple LLM models with RAG capabilities. 
              Deploy, monitor, and scale your AI infrastructure.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
              <Button 
                size="lg"
                className="px-6 py-3 rounded-lg bg-primary text-white font-medium flex items-center gap-2 hover:bg-primary/90"
                onClick={onEnterAdmin}
              >
                <Server className="w-4 h-4" />
                Open Admin Panel
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="px-6 py-3 rounded-lg border border-white/20 text-white font-medium flex items-center gap-2 hover:bg-white/5"
              >
                <Layout className="w-4 h-4" />
                View Documentation
              </Button>
            </div>

            {/* Hero Card */}
            <div className="max-w-5xl mx-auto aspect-video rounded-2xl relative overflow-hidden flex items-center justify-center border border-white/20"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 100%)'
              }}
            >
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/20 blur-[120px] animate-pulse" />
              <div className="relative text-center">
                <Brain className="w-16 h-16 text-primary mb-8 mx-auto opacity-80" />
                <h2 className="text-4xl md:text-6xl font-medium leading-tight">
                  Manage Your<br /><span className="text-matrix-green">AI Models</span>
                </h2>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24">
          <div className="container mx-auto px-6 flex flex-col md:flex-row items-center gap-16">
            <div className="flex-1">
              <span className="text-sm font-medium text-primary mb-4 block">Model Management</span>
              <h2 className="text-3xl md:text-4xl font-normal mb-6 tracking-tight leading-snug">
                Load, configure, and monitor LLM models in real-time
              </h2>
              <p className="text-lg text-gray-400 mb-8 leading-relaxed font-light">
                Manage multiple LLM models from a unified interface. Monitor performance metrics, 
                configure parameters, and scale resources dynamically.
              </p>
              <Button variant="outline" className="rounded-lg border-white/20">
                <ArrowUpRight className="w-4 h-4 mr-2" />
                Explore Models
              </Button>
            </div>
            <div className="flex-1 w-full flex justify-center">
              <div className="w-full max-w-md aspect-square rounded-3xl bg-neutral-900 border border-white/10 p-6 flex flex-col gap-4 shadow-2xl">
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                  <div className="flex items-center gap-3">
                    <Cpu className="w-5 h-5 text-matrix-green" />
                    <div className="text-sm text-gray-300">llama-3-8b</div>
                  </div>
                  <Badge className="bg-matrix-green text-black">Loaded</Badge>
                </div>
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                  <div className="flex items-center gap-3">
                    <Cpu className="w-5 h-5 text-gray-500" />
                    <div className="text-sm text-gray-300">gemma-2b-it</div>
                  </div>
                  <Badge variant="outline">Unloaded</Badge>
                </div>
                <div className="mt-auto pt-4 border-t border-white/5">
                  <div className="text-xs text-gray-500 mb-2">Active: <span className="text-white">llama-3-8b</span></div>
                  <div className="h-10 w-full bg-primary/10 rounded-lg flex items-center px-4 border border-primary/30">
                    <span className="text-sm text-primary">Ready for inference...</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* RAG Section */}
        <section className="py-24">
          <div className="container mx-auto px-6 flex flex-col md:flex-row items-center gap-16">
            <div className="flex-1 w-full flex justify-center order-2 md:order-1">
              <div className="w-full max-w-md aspect-[3/4] rounded-3xl bg-neutral-900 border border-white/10 p-4 flex flex-col gap-4 shadow-2xl">
                <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                  <div className="text-xs text-gray-500 mb-1">User Query</div>
                  <div className="text-sm">What is the API rate limit?</div>
                </div>
                <div className="bg-primary/5 rounded-2xl p-4 border border-primary/20">
                  <div className="text-xs text-primary mb-1">Vector Search • Found 3 matches</div>
                  <div className="text-sm mb-4">Based on the documentation...</div>
                  <div className="space-y-2">
                    {['doc_001: API Reference', 'doc_002: Rate Limits'].map((file, i) => (
                      <div key={i} className="flex items-center justify-between p-2 bg-white/5 rounded-lg text-xs text-gray-400">
                        <span>{file}</span>
                        <div className="w-4 h-4 rounded-full border border-matrix-green/50 flex items-center justify-center">
                          <div className="w-1.5 h-1.5 bg-matrix-green rounded-full" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex-1 order-1 md:order-2">
              <span className="text-sm font-medium text-matrix-green mb-4 block">RAG Integration</span>
              <h2 className="text-3xl md:text-4xl font-normal mb-6 tracking-tight leading-snug">
                Retrieval-Augmented Generation built-in
              </h2>
              <p className="text-lg text-gray-400 mb-8 leading-relaxed font-light">
                Index documents, search semantic content, and enhance LLM responses 
                with your own knowledge base. Full vector database management.
              </p>
              <Button variant="outline" className="rounded-lg border-white/20">
                <ArrowUpRight className="w-4 h-4 mr-2" />
                Manage Vector Store
              </Button>
            </div>
          </div>
        </section>

        {/* Models Grid */}
        <section className="py-24 border-t border-white/5">
          <div className="container mx-auto px-6">
            <h2 className="text-2xl font-normal mb-12">Supported Model Types</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { name: 'LLM Models', icon: Brain, desc: 'Llama, Mistral, Gemma, Phi and more. Full parameter control.' },
                { name: 'Vector Store', icon: Database, desc: 'SQLite-based vector database for RAG applications.' },
                { name: 'Chat API', icon: MessageSquare, desc: 'RESTful API endpoints for chat completions.' },
                { name: 'Session Management', icon: Activity, desc: 'Real-time monitoring of active sessions.' },
                { name: 'User Directory', icon: Users, desc: 'Role-based access control and user management.' },
                { name: 'Backup System', icon: Archive, desc: 'Automated backups and data export.' }
              ].map((model, i) => (
                <div key={i} className="p-8 rounded-2xl relative group hover:border-white/20 transition-colors cursor-pointer border border-white/10"
                  style={{ background: 'linear-gradient(180deg, #111 0%, #000 100%)' }}
                >
                  <h3 className="text-xl font-medium mb-4">{model.name}</h3>
                  <p className="text-sm text-gray-500 font-light leading-relaxed mb-12">{model.desc}</p>
                  <div className="absolute bottom-8 right-8 text-gray-800">
                    <model.icon className="w-12 h-12 stroke-[0.5px]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="pt-32 pb-16 border-t border-white/5">
        <div className="container mx-auto px-6">
          <div className="text-center mb-32">
            <div className="flex items-center justify-center gap-2 mb-6">
              <div className="w-10 h-10 bg-gradient-to-tr from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <span className="text-3xl font-semibold tracking-tight">ZombieCoder Gateway</span>
            </div>
            <p className="text-xl text-gray-400 mb-10">Start managing your AI infrastructure today</p>
            <Button 
              size="lg"
              className="rounded-full border border-white/20 hover:bg-white/5"
              onClick={onEnterAdmin}
            >
              <Server className="w-4 h-4 mr-2" />
              Open Admin Panel
            </Button>
          </div>
          <div className="flex flex-wrap gap-12 text-sm text-gray-500 justify-center">
            <span className="hover:text-white transition-colors cursor-pointer">Terms</span>
            <span className="hover:text-white transition-colors cursor-pointer">Privacy</span>
            <span className="hover:text-white transition-colors cursor-pointer">Documentation</span>
            <span className="hover:text-white transition-colors cursor-pointer">API Reference</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

// ============================================================================
// ADMIN HEADER COMPONENT
// ============================================================================

function AdminHeader({ onBackToHome }: { onBackToHome: () => void }) {
  const { adminUser, systemStatus, theme, setTheme, activeModel } = useAppStore()
  
  return (
    <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50 flex items-center justify-between px-4">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={onBackToHome} className="text-muted-foreground">
          <Home className="h-4 w-4 mr-2" />
          Back to Home
        </Button>
        <Separator orientation="vertical" className="h-6" />
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-orange-600 flex items-center justify-center">
            <Brain className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">ZombieCoder</h1>
            <p className="text-[10px] text-muted-foreground -mt-1">Admin Panel v1.0.0</p>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-6">
        {/* System Status Indicator */}
        <div className="hidden md:flex items-center gap-4">
          {activeModel && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/50">
                    <Cpu className="h-4 w-4 text-matrix-green" />
                    <span className="text-sm font-mono">{activeModel.name}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Active Model: {activeModel.displayName}</p>
                  <p className="text-xs text-muted-foreground">Context: {activeModel.contextSize} tokens</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${
                    systemStatus?.healthStatus === 'operational' ? 'bg-matrix-green animate-pulse' :
                    systemStatus?.healthStatus === 'degraded' ? 'bg-warning-yellow' :
                    'bg-destructive'
                  }`} />
                  <span className="text-sm text-muted-foreground">
                    {systemStatus?.healthStatus || 'Unknown'}
                  </span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <div className="space-y-1">
                  <p className="font-semibold">System Health</p>
                  <p className="text-xs">Uptime: {systemStatus?.uptime || 0}ms</p>
                  <p className="text-xs">Latency: {systemStatus?.apiLatency || 0}ms</p>
                  <p className="text-xs">Total Requests: {systemStatus?.totalRequests || 0}</p>
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        
        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
        
        {/* User Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary text-white">
                  {adminUser.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="hidden md:inline text-sm">{adminUser.name}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              {theme === 'dark' ? <Sun className="mr-2 h-4 w-4" /> : <Moon className="mr-2 h-4 w-4" />}
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onBackToHome}>
              <Home className="mr-2 h-4 w-4" />
              Back to Home
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

// ============================================================================
// ADMIN SIDEBAR COMPONENT
// ============================================================================

const menuItems: { id: PageType; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <Home className="h-5 w-5" /> },
  { id: 'models', label: 'Model Management', icon: <Server className="h-5 w-5" /> },
  { id: 'users', label: 'User Directory', icon: <Users className="h-5 w-5" /> },
  { id: 'vector', label: 'Vector Store', icon: <Database className="h-5 w-5" /> },
  { id: 'sessions', label: 'Active Sessions', icon: <Activity className="h-5 w-5" /> },
  { id: 'logs', label: 'Real-time Logs', icon: <Terminal className="h-5 w-5" /> },
  { id: 'playground', label: 'Playground', icon: <MessageSquare className="h-5 w-5" /> },
  { id: 'backup', label: 'Backup', icon: <Archive className="h-5 w-5" /> },
]

function AdminSidebar() {
  const { currentPage, setCurrentPage, sidebarCollapsed } = useAppStore()
  
  return (
    <aside className={`
      ${sidebarCollapsed ? 'w-16' : 'w-64'}
      h-full border-r border-border bg-card/30 backdrop-blur-sm
      transition-all duration-300 flex flex-col
    `}>
      <nav className="flex-1 p-2 space-y-1">
        {menuItems.map((item) => (
          <Button
            key={item.id}
            variant={currentPage === item.id ? 'secondary' : 'ghost'}
            className={`w-full justify-start gap-3 ${currentPage === item.id ? 'bg-primary/10 text-primary border-l-2 border-primary' : ''}`}
            onClick={() => setCurrentPage(item.id)}
          >
            {item.icon}
            {!sidebarCollapsed && <span>{item.label}</span>}
          </Button>
        ))}
      </nav>
      
      <div className="p-4 border-t border-border">
        {!sidebarCollapsed && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Zap className="h-4 w-4 text-primary" />
              <span>Powered by ZombieCoder</span>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}

// ============================================================================
// DASHBOARD PAGE
// ============================================================================

function DashboardPage() {
  const { models, users, sessions, vectorDocuments, activeModel, logs, systemStatus, setCurrentPage } = useAppStore()
  
  const stats = [
    {
      title: 'Active Model',
      value: activeModel?.name || 'None',
      status: activeModel?.status || 'unloaded',
      icon: <Cpu className="h-5 w-5" />,
      onClick: () => setCurrentPage('models'),
    },
    {
      title: 'Total Users',
      value: users.length.toString(),
      status: 'active',
      icon: <Users className="h-5 w-5" />,
      onClick: () => setCurrentPage('users'),
    },
    {
      title: 'Vector Health',
      value: vectorDocuments.length > 0 ? 'Healthy' : 'Empty',
      status: vectorDocuments.length > 0 ? 'operational' : 'degraded',
      icon: <Database className="h-5 w-5" />,
      onClick: () => setCurrentPage('vector'),
    },
    {
      title: 'Live Threads',
      value: sessions.filter(s => s.status === 'active').length.toString(),
      status: sessions.filter(s => s.status === 'active').length > 0 ? 'active' : 'idle',
      icon: <Activity className="h-5 w-5" />,
      onClick: () => setCurrentPage('sessions'),
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">System overview and real-time metrics</p>
      </div>
      
      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Card key={i} className="hover:border-primary/50 transition-colors cursor-pointer" onClick={stat.onClick}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className="text-muted-foreground">{stat.icon}</div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono">{stat.value}</div>
              <Badge className={`mt-2 ${getStatusColor(stat.status)}`}>
                {stat.status}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {/* System Performance */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-matrix-green" />
              System Performance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>CPU Usage</span>
                <span className="font-mono">45%</span>
              </div>
              <Progress value={45} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Memory Usage</span>
                <span className="font-mono">68%</span>
              </div>
              <Progress value={68} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>API Latency</span>
                <span className="font-mono">{systemStatus?.apiLatency || 0}ms</span>
              </div>
              <Progress value={Math.min((systemStatus?.apiLatency || 0) / 10, 100)} className="h-2" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Terminal className="h-5 w-5 text-primary" />
              Event Feed
            </CardTitle>
            <CardDescription>Real-time system activity</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[200px]">
              <div className="space-y-2">
                {logs.slice(0, 10).map((log) => (
                  <div key={log.id} className="flex items-start gap-2 text-xs font-mono p-2 rounded bg-secondary/30">
                    <span className="text-muted-foreground shrink-0">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                    <Badge variant="outline" className={`text-[10px] ${getStatusColor(log.status)}`}>
                      {log.status}
                    </Badge>
                    <span className="truncate">{log.action}</span>
                  </div>
                ))}
                {logs.length === 0 && (
                  <div className="text-center text-muted-foreground py-8">
                    No recent events
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ============================================================================
// MODEL MANAGEMENT PAGE
// ============================================================================

function ModelManagementPage() {
  const { models, setModels, activeModel, setActiveModel, loading, setLoading, addLog } = useAppStore()
  const [configDialog, setConfigDialog] = useState<string | null>(null)
  const [selectedModel, setSelectedModel] = useState<LLMModel | null>(null)
  
  const handleLoadModel = async (model: LLMModel) => {
    setLoading('models', true)
    try {
      const res = await fetch('/api/admin/models/load', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modelId: model.id }),
      })
      const data = await res.json()
      if (data.success) {
        setActiveModel({ ...model, status: 'loaded' })
        setModels(models.map(m => m.id === model.id ? { ...m, status: 'loaded' } : m))
        addLog({
          id: `log_${Date.now()}`,
          timestamp: new Date().toISOString(),
          userId: 'admin_1',
          action: `POST /admin/v1/models/load ${model.name}`,
          status: 'success',
          details: null,
        })
        toast.success(`Model ${model.name} loaded successfully`)
      }
    } catch (error) {
      toast.error('Failed to load model')
    } finally {
      setLoading('models', false)
    }
  }
  
  const handleUnloadModel = async (model: LLMModel) => {
    setLoading('models', true)
    try {
      const res = await fetch('/api/admin/models/unload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modelId: model.id }),
      })
      const data = await res.json()
      if (data.success) {
        if (activeModel?.id === model.id) setActiveModel(null)
        setModels(models.map(m => m.id === model.id ? { ...m, status: 'unloaded' } : m))
        addLog({
          id: `log_${Date.now()}`,
          timestamp: new Date().toISOString(),
          userId: 'admin_1',
          action: `POST /admin/v1/models/unload ${model.name}`,
          status: 'success',
          details: null,
        })
        toast.success(`Model ${model.name} unloaded`)
      }
    } catch (error) {
      toast.error('Failed to unload model')
    } finally {
      setLoading('models', false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Model Management</h2>
          <p className="text-muted-foreground">LLM lifecycle management and configuration</p>
        </div>
        <Button onClick={async () => {
          setLoading('models', true)
          const res = await fetch('/api/admin/models')
          const data = await res.json()
          setModels(data.models || [])
          setLoading('models', false)
        }}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>
      
      {/* Model Registry Table */}
      <Card>
        <CardHeader>
          <CardTitle>Model Registry</CardTitle>
          <CardDescription>Available models from configuration</CardDescription>
        </CardHeader>
        <CardContent>
          {loading.models ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Model ID</TableHead>
                  <TableHead>Display Name</TableHead>
                  <TableHead>File Size</TableHead>
                  <TableHead>Context Size</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {models.map((model) => (
                  <TableRow key={model.id}>
                    <TableCell className="font-mono">{model.name}</TableCell>
                    <TableCell>{model.displayName}</TableCell>
                    <TableCell className="font-mono">{model.fileSize}</TableCell>
                    <TableCell className="font-mono">{model.contextSize.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(model.status)}>
                        {model.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {model.status === 'loaded' ? (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleUnloadModel(model)}
                            disabled={loading.models}
                          >
                            <Square className="h-4 w-4 mr-1" />
                            Unload
                          </Button>
                        ) : (
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => handleLoadModel(model)}
                            disabled={loading.models}
                          >
                            <Play className="h-4 w-4 mr-1" />
                            Load
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedModel(model)
                            setConfigDialog(model.id)
                          }}
                        >
                          <Settings className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {models.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No models configured. Add models to your gateway configuration.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
      
      {/* Active Model Telemetry */}
      {activeModel && (
        <Card className="border-matrix-green/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-matrix-green animate-pulse" />
              Active Model Telemetry
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Context Size</p>
                <p className="text-xl font-bold font-mono">{activeModel.contextSize.toLocaleString()}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Active Threads</p>
                <p className="text-xl font-bold font-mono">{activeModel.activeThreads}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Memory Usage</p>
                <p className="text-xl font-bold font-mono">{activeModel.memoryUsage || 'N/A'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Temperature</p>
                <p className="text-xl font-bold font-mono">{activeModel.temperature}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Configuration Dialog */}
      <Dialog open={!!configDialog} onOpenChange={() => setConfigDialog(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Model Configuration</DialogTitle>
            <DialogDescription>
              Configure parameters for {selectedModel?.displayName}
            </DialogDescription>
          </DialogHeader>
          {selectedModel && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Temperature</Label>
                <div className="flex items-center gap-4">
                  <Slider
                    value={[selectedModel.temperature * 100]}
                    max={100}
                    step={1}
                    className="flex-1"
                  />
                  <span className="font-mono text-sm w-12">{selectedModel.temperature}</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Max Tokens</Label>
                <Input type="number" value={selectedModel.maxTokens} onChange={() => {}} />
              </div>
              <div className="space-y-2">
                <Label>Context Size</Label>
                <Input type="number" value={selectedModel.contextSize} onChange={() => {}} />
              </div>
              <div className="space-y-2">
                <Label>System Prompt</Label>
                <Textarea
                  value={selectedModel.systemPrompt || ''}
                  onChange={() => {}}
                  rows={4}
                  className="font-mono text-sm"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfigDialog(null)}>Cancel</Button>
            <Button onClick={() => {
              toast.success('Configuration saved')
              setConfigDialog(null)
            }}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ============================================================================
// USER DIRECTORY PAGE
// ============================================================================

function UserDirectoryPage() {
  const { users, setUsers, loading, setLoading, addLog } = useAppStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [createDialog, setCreateDialog] = useState(false)
  const [editUserId, setEditUserId] = useState<string | null>(null)
  const [newUser, setNewUser] = useState({ name: '', email: '', roles: 'user' })
  
  const filteredUsers = users.filter(user => 
    user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  )
  
  const handleCreateUser = async () => {
    if (!newUser.email) {
      toast.error('Email is required')
      return
    }
    setLoading('users', true)
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      })
      const data = await res.json()
      if (data.user) {
        setUsers([...users, data.user])
        addLog({
          id: `log_${Date.now()}`,
          timestamp: new Date().toISOString(),
          userId: 'admin_1',
          action: `POST /users ${newUser.email}`,
          status: 'success',
          details: null,
        })
        toast.success('User created successfully')
        setCreateDialog(false)
        setNewUser({ name: '', email: '', roles: 'user' })
      }
    } catch (error) {
      toast.error('Failed to create user')
    } finally {
      setLoading('users', false)
    }
  }
  
  const handleDeleteUser = async (userId: string) => {
    try {
      const res = await fetch(`/api/users/${userId}`, { method: 'DELETE' })
      const data = await res.json()
      if (data.success) {
        setUsers(users.filter(u => u.id !== userId))
        toast.success('User deleted')
      }
    } catch (error) {
      toast.error('Failed to delete user')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">User Directory</h2>
          <p className="text-muted-foreground">Manage user accounts and permissions</p>
        </div>
        <Dialog open={createDialog} onOpenChange={setCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add User
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New User</DialogTitle>
              <DialogDescription>Add a new user to the system</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  placeholder="John Doe"
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="john@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label>Roles</Label>
                <Input
                  value={newUser.roles}
                  onChange={(e) => setNewUser({ ...newUser, roles: e.target.value })}
                  placeholder="user, admin"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateDialog(false)}>Cancel</Button>
              <Button onClick={handleCreateUser} disabled={loading.users}>Create User</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search users..."
          className="pl-10"
        />
      </div>
      
      {/* Users Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Roles</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>{user.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{user.name || 'No Name'}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm">{user.email}</TableCell>
                  <TableCell>
                    <div className="flex gap-1 flex-wrap">
                      {user.roles.split(',').map((role, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {role.trim()}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(user.status)}>
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(user.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setEditUserId(user.id)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit User
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Shield className="mr-2 h-4 w-4" />
                          Manage Roles
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteUser(user.id)}>
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete User
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {filteredUsers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No users found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      {/* Edit User Dialog */}
      <Dialog open={!!editUserId} onOpenChange={() => setEditUserId(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>Modify user details and permissions</DialogDescription>
          </DialogHeader>
          {editUserId && (
            <UserEditForm userId={editUserId} onClose={() => setEditUserId(null)} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function UserEditForm({ userId, onClose }: { userId: string, onClose: () => void }) {
  const { users, setUsers } = useAppStore()
  const user = users.find(u => u.id === userId)
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    roles: user?.roles || 'user',
    status: user?.status || 'active',
  })
  
  const handleSave = async () => {
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const data = await res.json()
      if (data.user) {
        setUsers(users.map(u => u.id === userId ? data.user : u))
        toast.success('User updated successfully')
        onClose()
      }
    } catch (error) {
      toast.error('Failed to update user')
    }
  }
  
  return (
    <div className="space-y-4 py-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Full Name</Label>
          <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label>Email</Label>
          <Input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Roles (comma-separated)</Label>
        <Input value={formData.roles} onChange={(e) => setFormData({ ...formData, roles: e.target.value })} />
      </div>
      <div className="space-y-2">
        <Label>Status</Label>
        <div className="flex gap-2">
          {['active', 'inactive', 'suspended'].map((status) => (
            <Button key={status} variant={formData.status === status ? 'default' : 'outline'} size="sm" onClick={() => setFormData({ ...formData, status })}>
              {status}
            </Button>
          ))}
        </div>
      </div>
      <div className="pt-4 flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave}>Save Changes</Button>
      </div>
    </div>
  )
}

// ============================================================================
// VECTOR STORE PAGE
// ============================================================================

function VectorStorePage() {
  const { vectorDocuments, setVectorDocuments, loading, setLoading } = useAppStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<{ snippet: string; sourceId: string; score: number }[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [clearDialog, setClearDialog] = useState(false)
  
  const handleSearch = async () => {
    if (!searchQuery.trim()) return
    setIsSearching(true)
    try {
      const res = await fetch('/api/admin/vector/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery }),
      })
      const data = await res.json()
      setSearchResults(data.results || [])
    } catch (error) {
      toast.error('Search failed')
    } finally {
      setIsSearching(false)
    }
  }
  
  const handleClearIndex = async () => {
    setLoading('vector', true)
    try {
      const res = await fetch('/api/admin/vector/clear', { method: 'DELETE' })
      const data = await res.json()
      if (data.success) {
        setVectorDocuments([])
        toast.success('Vector index cleared')
        setClearDialog(false)
      }
    } catch (error) {
      toast.error('Failed to clear index')
    } finally {
      setLoading('vector', false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Vector Store</h2>
        <p className="text-muted-foreground">RAG knowledge base management</p>
      </div>
      
      {/* Index Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Index Size</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold font-mono">{vectorDocuments.length}</p>
            <p className="text-xs text-muted-foreground">documents indexed</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Query Latency</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold font-mono">45ms</p>
            <p className="text-xs text-muted-foreground">average response</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Connection</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-matrix-green" />
              <span className="text-sm">Healthy</span>
            </div>
            <p className="text-xs text-muted-foreground">SQLite Vector DB v1.0</p>
          </CardContent>
        </Card>
      </div>
      
      {/* Search Tester */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Tester
          </CardTitle>
          <CardDescription>Query the vector store directly for debugging</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter search query..."
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button onClick={handleSearch} disabled={isSearching}>
              {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            </Button>
          </div>
          {searchResults.length > 0 && (
            <div className="space-y-2">
              <Label>Results</Label>
              <ScrollArea className="h-[200px] rounded border p-2">
                {searchResults.map((result, i) => (
                  <div key={i} className="p-3 rounded bg-secondary/30 mb-2">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-xs font-mono text-muted-foreground">{result.sourceId}</span>
                      <Badge variant="outline" className="text-xs">{(result.score * 100).toFixed(1)}%</Badge>
                    </div>
                    <p className="text-sm">{result.snippet}</p>
                  </div>
                ))}
              </ScrollArea>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Document List */}
      <Card>
        <CardHeader>
          <CardTitle>Indexed Documents</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Source ID</TableHead>
                <TableHead>File Name</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Indexed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vectorDocuments.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell className="font-mono text-sm">{doc.sourceId}</TableCell>
                  <TableCell>{doc.fileName}</TableCell>
                  <TableCell className="font-mono text-sm">{doc.fileSize || 'N/A'}</TableCell>
                  <TableCell><Badge className={getStatusColor(doc.status)}>{doc.status}</Badge></TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(doc.indexedAt)}</TableCell>
                </TableRow>
              ))}
              {vectorDocuments.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No documents indexed</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      {/* Danger Zone */}
      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-destructive flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent>
          <AlertDialog open={clearDialog} onOpenChange={setClearDialog}>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 className="h-4 w-4 mr-2" />
                Clear Vector Index
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>This will permanently delete all indexed documents.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleClearIndex} className="bg-destructive text-destructive-foreground">Delete Everything</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  )
}

// ============================================================================
// LIVE SESSIONS PAGE
// ============================================================================

function LiveSessionsPage() {
  const { sessions, setSessions, loading, setLoading } = useAppStore()
  
  const handleTerminateSession = async (sessionId: string) => {
    setLoading('sessions', true)
    try {
      const res = await fetch(`/api/admin/sessions/${sessionId}`, { method: 'DELETE' })
      const data = await res.json()
      if (data.success) {
        setSessions(sessions.map(s => s.id === sessionId ? { ...s, status: 'terminated' } : s))
        toast.success('Session terminated')
      }
    } catch (error) {
      toast.error('Failed to terminate session')
    } finally {
      setLoading('sessions', false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Active Sessions</h2>
          <p className="text-muted-foreground">Real-time session monitoring and control</p>
        </div>
        <Button onClick={async () => {
          setLoading('sessions', true)
          const res = await fetch('/api/admin/sessions')
          const data = await res.json()
          setSessions(data.sessions || [])
          setLoading('sessions', false)
        }}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>
      
      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardContent className="pt-6"><div className="text-2xl font-bold font-mono">{sessions.filter(s => s.status === 'active').length}</div><p className="text-xs text-muted-foreground">Active Sessions</p></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-2xl font-bold font-mono">{sessions.reduce((acc, s) => acc + s.tokenCount, 0).toLocaleString()}</div><p className="text-xs text-muted-foreground">Total Tokens</p></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-2xl font-bold font-mono">{sessions.filter(s => s.type === 'chat').length}</div><p className="text-xs text-muted-foreground">Chat Sessions</p></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-2xl font-bold font-mono">{sessions.filter(s => s.type === 'api').length}</div><p className="text-xs text-muted-foreground">API Calls</p></CardContent></Card>
      </div>
      
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Session ID</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Start Time</TableHead>
                <TableHead>Tokens</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessions.map((session) => (
                <TableRow key={session.id}>
                  <TableCell className="font-mono text-sm">{session.id.slice(0, 8)}...</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6"><AvatarFallback>{session.userName?.[0] || '?'}</AvatarFallback></Avatar>
                      <span>{session.userName || 'Anonymous'}</span>
                    </div>
                  </TableCell>
                  <TableCell><Badge variant="outline">{session.type}</Badge></TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(session.startTime)}</TableCell>
                  <TableCell className="font-mono">{session.tokenCount.toLocaleString()}</TableCell>
                  <TableCell><Badge className={getStatusColor(session.status)}>{session.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    {session.status === 'active' && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="sm"><Square className="h-3 w-3 mr-1" />Terminate</Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Terminate Session?</AlertDialogTitle>
                            <AlertDialogDescription>This will forcefully end the session.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleTerminateSession(session.id)} className="bg-destructive">Terminate</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {sessions.length === 0 && (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No active sessions</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

// ============================================================================
// REAL-TIME LOGS PAGE
// ============================================================================

function RealTimeLogsPage() {
  const { logs, setLogs, loading, setLoading } = useAppStore()
  const [filter, setFilter] = useState<string>('all')
  
  useEffect(() => {
    const fetchLogs = async () => {
      setLoading('logs', true)
      const res = await fetch('/api/admin/logs')
      const data = await res.json()
      setLogs(data.logs || [])
      setLoading('logs', false)
    }
    fetchLogs()
  }, [setLogs, setLoading])
  
  const filteredLogs = logs.filter(log => filter === 'all' || log.status === filter)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Real-time Logs</h2>
          <p className="text-muted-foreground">System audit trail and event stream</p>
        </div>
        <Button onClick={async () => {
          setLoading('logs', true)
          const res = await fetch('/api/admin/logs')
          const data = await res.json()
          setLogs(data.logs || [])
          setLoading('logs', false)
        }}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>
      
      <div className="flex gap-2">
        {['all', 'success', 'warning', 'error'].map((status) => (
          <Button key={status} variant={filter === status ? 'default' : 'outline'} size="sm" onClick={() => setFilter(status)}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Button>
        ))}
      </div>
      
      <Card>
        <CardContent className="p-0">
          <ScrollArea className="h-[600px]">
            <div className="p-4 space-y-1 font-mono text-sm">
              {loading.logs ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                filteredLogs.map((log) => (
                  <div key={log.id} className={`p-2 rounded border-l-2 ${
                    log.status === 'success' ? 'border-matrix-green bg-matrix-green/5' :
                    log.status === 'warning' ? 'border-warning-yellow bg-warning-yellow/5' :
                    log.status === 'error' ? 'border-destructive bg-destructive/5' :
                    'border-muted bg-muted/5'
                  }`}>
                    <span className="text-muted-foreground">[{new Date(log.timestamp).toLocaleString()}]</span>
                    <span className="text-primary mx-2">[{log.userId || 'system'}]</span>
                    <span className="text-foreground">{log.action}</span>
                    <span className={`ml-2 ${
                      log.status === 'success' ? 'text-matrix-green' :
                      log.status === 'warning' ? 'text-warning-yellow' :
                      log.status === 'error' ? 'text-destructive' :
                      'text-muted-foreground'
                    }`}>
                      [{log.status.toUpperCase()}]
                    </span>
                  </div>
                ))
              )}
              {filteredLogs.length === 0 && !loading.logs && (
                <div className="text-center py-8 text-muted-foreground">No logs found</div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}

// ============================================================================
// PLAYGROUND (CHAT) PAGE
// ============================================================================

function PlaygroundPage() {
  const { chatMessages, addChatMessage, systemPrompt, setSystemPrompt, activeModel, currentChatSessionId, setCurrentChatSessionId, loading, setLoading } = useAppStore()
  const [input, setInput] = useState('')
  const [showMetadata, setShowMetadata] = useState<string | null>(null)
  const [showVectorContext, setShowVectorContext] = useState(false)
  
  const handleSend = async () => {
    if (!input.trim() || !activeModel) {
      if (!activeModel) toast.error('No model loaded. Please load a model first.')
      return
    }
    
    const sessionId = currentChatSessionId || `session_${Date.now()}`
    if (!currentChatSessionId) setCurrentChatSessionId(sessionId)
    
    const userMessage: ChatMessage = {
      id: `msg_${Date.now()}`,
      sessionId,
      role: 'user',
      content: input,
      tokens: input.split(' ').length,
      latency: null,
      timestamp: new Date().toISOString(),
      modelId: activeModel.id,
      vectorUsed: false,
      vectorSource: null,
    }
    addChatMessage(userMessage)
    setInput('')
    
    setLoading('chat', true)
    const startTime = Date.now()
    
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input, sessionId, systemPrompt, modelId: activeModel.id }),
      })
      const data = await res.json()
      
      const assistantMessage: ChatMessage = {
        id: `msg_${Date.now()}`,
        sessionId,
        role: 'assistant',
        content: data.response || 'No response generated',
        tokens: data.tokens || null,
        latency: Date.now() - startTime,
        timestamp: new Date().toISOString(),
        modelId: activeModel.id,
        vectorUsed: data.vectorUsed || false,
        vectorSource: data.vectorSource || null,
      }
      addChatMessage(assistantMessage)
    } catch (error) {
      toast.error('Failed to get response')
    } finally {
      setLoading('chat', false)
    }
  }

  return (
    <div className="h-[calc(100vh-8rem)]">
      <ResizablePanelGroup direction="horizontal" className="h-full rounded-lg border">
        <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
          <div className="h-full flex flex-col">
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold">Chat History</h3>
                <Button variant="ghost" size="sm" onClick={() => { setCurrentChatSessionId(null); useAppStore.getState().setChatMessages([]) }}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <ScrollArea className="flex-1">
              <div className="p-2 space-y-1">
                {currentChatSessionId && (
                  <Button variant="secondary" className="w-full justify-start text-left">
                    <MessageSquare className="h-4 w-4 mr-2 shrink-0" />
                    <span className="truncate">Current Session</span>
                  </Button>
                )}
              </div>
            </ScrollArea>
          </div>
        </ResizablePanel>
        
        <ResizableHandle withHandle />
        
        <ResizablePanel defaultSize={80}>
          <div className="h-full flex flex-col">
            <div className="p-3 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-matrix-green" />
                  <span className="font-mono text-sm">{activeModel?.name || 'No Model'}</span>
                </div>
                {activeModel && <Badge variant="outline" className="text-xs">{activeModel.contextSize} ctx</Badge>}
              </div>
              <Button variant="ghost" size="sm" onClick={() => setShowVectorContext(!showVectorContext)}>
                <Database className="h-4 w-4 mr-1" />Vector Context
              </Button>
            </div>
            
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4 max-w-4xl mx-auto">
                {chatMessages.length === 0 && (
                  <div className="text-center py-12">
                    <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Start a Conversation</h3>
                    <p className="text-sm text-muted-foreground max-w-md mx-auto">
                      {activeModel ? `You're chatting with ${activeModel.displayName}. Type a message below to begin.` : 'Load a model from Model Management to start chatting.'}
                    </p>
                  </div>
                )}
                
                {chatMessages.map((message) => (
                  <div key={message.id} className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                    {message.role !== 'user' && (
                      <Avatar className="h-8 w-8 shrink-0">
                        <AvatarFallback className="bg-matrix-green text-black">AI</AvatarFallback>
                      </Avatar>
                    )}
                    <div className={`flex flex-col ${message.role === 'user' ? 'items-end' : ''}`}>
                      <div className={`rounded-lg p-3 max-w-[80%] ${message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}>
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      </div>
                      {message.role === 'assistant' && (
                        <div className="mt-1 flex items-center gap-2">
                          <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => setShowMetadata(showMetadata === message.id ? null : message.id)}>
                            <Info className="h-3 w-3 mr-1" />Show Metadata
                          </Button>
                          {message.vectorUsed && <Badge variant="outline" className="text-xs"><Database className="h-3 w-3 mr-1" />RAG</Badge>}
                        </div>
                      )}
                      {showMetadata === message.id && message.role === 'assistant' && (
                        <Card className="mt-2 p-3 text-xs font-mono">
                          <div className="grid grid-cols-2 gap-2">
                            <div><span className="text-muted-foreground">Tokens:</span> {message.tokens || 'N/A'}</div>
                            <div><span className="text-muted-foreground">Latency:</span> {message.latency ? `${message.latency}ms` : 'N/A'}</div>
                            <div><span className="text-muted-foreground">Vector Used:</span> {message.vectorUsed ? 'Yes' : 'No'}</div>
                            <div><span className="text-muted-foreground">Model:</span> {message.modelId || 'N/A'}</div>
                          </div>
                        </Card>
                      )}
                    </div>
                    {message.role === 'user' && (
                      <Avatar className="h-8 w-8 shrink-0">
                        <AvatarFallback className="bg-primary text-white">U</AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                ))}
                
                {loading.chat && (
                  <div className="flex gap-3">
                    <Avatar className="h-8 w-8 shrink-0">
                      <AvatarFallback className="bg-matrix-green text-black">AI</AvatarFallback>
                    </Avatar>
                    <div className="bg-secondary rounded-lg p-3">
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span className="text-sm text-muted-foreground">Generating...</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
            
            <div className="p-4 border-t border-border">
              <div className="flex gap-2 max-w-4xl mx-auto">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={activeModel ? "Type your message..." : "Load a model to start chatting..."}
                  disabled={!activeModel || loading.chat}
                  className="min-h-[60px] resize-none"
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
                />
                <Button onClick={handleSend} disabled={!activeModel || loading.chat || !input.trim()} className="h-auto">
                  {loading.chat ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </div>
        </ResizablePanel>
        
        {showVectorContext && (
          <>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={25} minSize={20} maxSize={35}>
              <div className="h-full flex flex-col">
                <div className="p-4 border-b border-border">
                  <h3 className="font-semibold flex items-center gap-2"><Settings className="h-4 w-4" />System Prompt</h3>
                </div>
                <div className="flex-1 p-4">
                  <Textarea value={systemPrompt} onChange={(e) => setSystemPrompt(e.target.value)} placeholder="Enter system prompt..." className="h-full resize-none font-mono text-sm" />
                </div>
              </div>
            </ResizablePanel>
          </>
        )}
      </ResizablePanelGroup>
    </div>
  )
}

// ============================================================================
// BACKUP PAGE
// ============================================================================

function BackupPage() {
  const { models, users, sessions, vectorDocuments, logs } = useAppStore()
  const [isExporting, setIsExporting] = useState(false)
  const [isRestoring, setIsRestoring] = useState(false)
  const [lastBackup, setLastBackup] = useState<string | null>(null)
  const [restoreDialog, setRestoreDialog] = useState(false)
  
  const handleExportBackup = async () => {
    setIsExporting(true)
    try {
      const backupData = {
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        data: {
          models,
          users,
          sessions,
          vectorDocuments,
          logs: logs.slice(0, 100),
        }
      }
      
      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `zombiecoder-backup-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      setLastBackup(new Date().toISOString())
      toast.success('Backup exported successfully')
    } catch (error) {
      toast.error('Failed to export backup')
    } finally {
      setIsExporting(false)
    }
  }
  
  const handleRestoreBackup = async (file: File) => {
    setIsRestoring(true)
    try {
      const text = await file.text()
      const backupData = JSON.parse(text)
      
      if (!backupData.data) {
        throw new Error('Invalid backup file format')
      }
      
      // Restore data to database via API
      if (backupData.data.users && backupData.data.users.length > 0) {
        for (const user of backupData.data.users) {
          await fetch('/api/admin/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: user.name,
              email: `restored_${user.email}`,
              roles: user.roles
            })
          })
        }
      }
      
      toast.success('Backup restored successfully')
      setRestoreDialog(false)
    } catch (error) {
      toast.error('Failed to restore backup')
    } finally {
      setIsRestoring(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Backup & Restore</h2>
        <p className="text-muted-foreground">Manage system backups and data export</p>
      </div>
      
      {/* Backup Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold font-mono">{users.length}</p>
                <p className="text-xs text-muted-foreground">Users</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-matrix-green/10">
                <Server className="h-5 w-5 text-matrix-green" />
              </div>
              <div>
                <p className="text-2xl font-bold font-mono">{models.length}</p>
                <p className="text-xs text-muted-foreground">Models</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Database className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold font-mono">{vectorDocuments.length}</p>
                <p className="text-xs text-muted-foreground">Documents</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-warning-yellow/10">
                <Activity className="h-5 w-5 text-warning-yellow" />
              </div>
              <div>
                <p className="text-2xl font-bold font-mono">{logs.length}</p>
                <p className="text-xs text-muted-foreground">Logs</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Export Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Export Backup
          </CardTitle>
          <CardDescription>Download a complete backup of your system data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/30">
            <div className="flex items-center gap-3">
              <FileDown className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Full System Backup</p>
                <p className="text-sm text-muted-foreground">
                  {lastBackup ? `Last backup: ${formatDate(lastBackup)}` : 'No recent backup'}
                </p>
              </div>
            </div>
            <Button onClick={handleExportBackup} disabled={isExporting}>
              {isExporting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}
              Export
            </Button>
          </div>
        </CardContent>
      </Card>
      
      {/* Restore Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Restore Backup
          </CardTitle>
          <CardDescription>Restore system data from a backup file</CardDescription>
        </CardHeader>
        <CardContent>
          <AlertDialog open={restoreDialog} onOpenChange={setRestoreDialog}>
            <AlertDialogTrigger asChild>
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors">
                <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-4" />
                <p className="font-medium mb-1">Click to upload backup file</p>
                <p className="text-sm text-muted-foreground">Supports JSON backup files</p>
              </div>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Restore Backup?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will restore data from the backup file. Some existing data may be duplicated.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction asChild>
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept=".json"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) handleRestoreBackup(file)
                      }}
                    />
                    {isRestoring ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Select File & Restore
                  </label>
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
      
      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Button variant="outline" className="justify-start" onClick={handleExportBackup}>
              <Archive className="h-4 w-4 mr-2" />
              Export Users
            </Button>
            <Button variant="outline" className="justify-start" onClick={handleExportBackup}>
              <HardDrive className="h-4 w-4 mr-2" />
              Export Models Config
            </Button>
            <Button variant="outline" className="justify-start" onClick={handleExportBackup}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Export Logs
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================

export default function AdminPanel() {
  const [showAdmin, setShowAdmin] = useState(false)
  const { currentPage, theme, setModels, setUsers, setSessions, setVectorDocuments, setLogs, setSystemStatus, models, addLog, setActiveModel } = useAppStore()
  const socketRef = useRef<Socket | null>(null)
  
  // Initialize data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [modelsRes, usersRes, sessionsRes, vectorRes, logsRes, statusRes] = await Promise.all([
          fetch('/api/admin/models'),
          fetch('/api/admin/users'),
          fetch('/api/admin/sessions'),
          fetch('/api/admin/vector'),
          fetch('/api/admin/logs'),
          fetch('/api/admin/status'),
        ])
        
        const modelsData = await modelsRes.json()
        const usersData = await usersRes.json()
        const sessionsData = await sessionsRes.json()
        const vectorData = await vectorRes.json()
        const logsData = await logsRes.json()
        const statusData = await statusRes.json()
        
        if (modelsData.models) setModels(modelsData.models)
        if (usersData.users) setUsers(usersData.users)
        if (sessionsData.sessions) setSessions(sessionsData.sessions)
        if (vectorData.documents) setVectorDocuments(vectorData.documents)
        if (logsData.logs) setLogs(logsData.logs)
        if (statusData.status) setSystemStatus(statusData.status)
        
        // Set active model if one is loaded
        const loadedModel = modelsData.models?.find((m: LLMModel) => m.status === 'loaded')
        if (loadedModel) setActiveModel(loadedModel)
      } catch (error) {
        console.error('Failed to fetch initial data:', error)
      }
    }
    
    fetchData()
  }, [setModels, setUsers, setSessions, setVectorDocuments, setLogs, setSystemStatus, setActiveModel])
  
  // WebSocket connection
  useEffect(() => {
    const connectWebSocket = () => {
      try {
        socketRef.current = io('/?XTransformPort=3003', {
          transports: ['websocket', 'polling'],
          reconnection: true,
          reconnectionAttempts: 5,
          reconnectionDelay: 1000,
        })
        
        socketRef.current.on('connect', () => console.log('Connected to WebSocket'))
        
        socketRef.current.on('system:event', (event: { type: string; data: any; timestamp: string }) => {
          switch (event.type) {
            case 'log':
              addLog(event.data)
              break
            case 'metrics':
              setSystemStatus({
                id: 'system_status',
                activeModelId: null,
                healthStatus: 'operational',
                uptime: event.data.uptime,
                apiLatency: event.data.latency,
                totalRequests: event.data.totalRequests,
                lastUpdated: new Date().toISOString(),
              })
              break
            case 'model':
              if (event.data.status === 'loaded') {
                const model = models.find(m => m.id === event.data.modelId)
                if (model) setActiveModel(model)
              }
              break
          }
        })
        
        socketRef.current.on('connect_error', () => console.log('WebSocket not available'))
      } catch (error) {
        console.log('WebSocket connection failed')
      }
    }
    
    if (showAdmin) connectWebSocket()
    
    return () => {
      if (socketRef.current) socketRef.current.disconnect()
    }
  }, [addLog, setSystemStatus, models, setActiveModel, showAdmin])
  
  // Theme effect
  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark')
    document.documentElement.classList.add(theme)
  }, [theme])
  
  const renderAdminPage = () => {
    switch (currentPage) {
      case 'dashboard': return <DashboardPage />
      case 'models': return <ModelManagementPage />
      case 'users': return <UserDirectoryPage />
      case 'vector': return <VectorStorePage />
      case 'sessions': return <LiveSessionsPage />
      case 'logs': return <RealTimeLogsPage />
      case 'playground': return <PlaygroundPage />
      case 'backup': return <BackupPage />
      default: return <DashboardPage />
    }
  }

  // Show Landing Page or Admin Panel
  if (!showAdmin) {
    return <LandingPage onEnterAdmin={() => setShowAdmin(true)} />
  }

  return (
    <div className={`min-h-screen flex flex-col ${theme}`}>
      <AdminHeader onBackToHome={() => setShowAdmin(false)} />
      <div className="flex-1 flex">
        <AdminSidebar />
        <main className="flex-1 p-6 overflow-auto bg-background">
          {renderAdminPage()}
        </main>
      </div>
      
      {/* Footer */}
      <footer className="h-12 border-t border-border bg-card/30 backdrop-blur-sm flex items-center justify-center">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Zap className="h-3 w-3 text-primary" />
            ZombieCoder LLM Gateway
          </span>
          <span>v1.0.0</span>
          <Separator orientation="vertical" className="h-4" />
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-matrix-green animate-pulse" />
            System Operational
          </span>
          <Separator orientation="vertical" className="h-4" />
          <span className="cursor-pointer hover:text-foreground" onClick={() => setShowAdmin(false)}>
            Back to Home
          </span>
        </div>
      </footer>
    </div>
  )
}
