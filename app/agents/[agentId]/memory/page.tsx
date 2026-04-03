"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { 
  Database, 
  Loader2, 
  Trash2, 
  Download, 
  Upload, 
  Search, 
  Calendar, 
  Clock,
  HardDrive,
  Users,
  BarChart3,
  FileText,
  Settings,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  X
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface MemoryStats {
  totalMemories: number
  sessionsCount: number
  avgImportance: number
  dateRange: {
    earliest: string
    latest: string
  }
}

interface Memory {
  id: number
  agent_id: string
  session_id?: string
  content: string
  metadata: any
  created_at: string
  updated_at: string
  relevance_score?: number
}

interface ExportData {
  exportedAt: string
  agentId: string
  version: string
  memories: any[]
  stats: {
    totalMemories: number
    dateRange: {
      earliest: string | null
      latest: string | null
    }
  }
}

export default function AgentMemoryPage() {
  const params = useParams()
  const agentId = params.agentId as string
  
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<MemoryStats | null>(null)
  const [memories, setMemories] = useState<Memory[]>([])
  const [totalMemories, setTotalMemories] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [activeTab, setActiveTab] = useState("overview")
  
  // Filters
  const [sessionId, setSessionId] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [limit] = useState(50)
  const [offset, setOffset] = useState(0)
  
  // Search
  const [searchQuery, setSearchQuery] = useState("")
  const [searching, setSearching] = useState(false)
  const [searchResults, setSearchResults] = useState<Memory[]>([])
  
  // Import/Export
  const [exporting, setExporting] = useState(false)
  const [importing, setImporting] = useState(false)
  const [importDialogOpen, setImportDialogOpen] = useState(false)
  const [importFile, setImportFile] = useState<File | null>(null)
  const [mergeStrategy, setMergeStrategy] = useState<"skip" | "merge" | "replace">("skip")
  
  // Delete all
  const [deletingAll, setDeletingAll] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  
  // Notifications
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null)

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message })
    setTimeout(() => setNotification(null), 5000)
  }

  const fetchStats = async () => {
    try {
      const response = await fetch(`/api/proxy/memory/stats/agent/${agentId}`)
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setStats(data.stats)
        }
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error)
    }
  }

  const fetchMemories = async (reset = false) => {
    if (reset) {
      setOffset(0)
      setCurrentPage(1)
    }

    const currentOffset = reset ? 0 : offset
    
    try {
      const queryParams = new URLSearchParams({
        limit: limit.toString(),
        offset: currentOffset.toString()
      })
      
      if (sessionId) queryParams.append('sessionId', sessionId)
      if (startDate) queryParams.append('startDate', startDate)
      if (endDate) queryParams.append('endDate', endDate)

      const response = await fetch(`/api/proxy/memory/agent/${agentId}/filtered?${queryParams}`)
      
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setMemories(data.memories)
          setTotalMemories(data.total)
          setHasMore(data.hasMore)
        }
      }
    } catch (error) {
      console.error("Failed to fetch memories:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
    fetchMemories()
  }, [agentId, sessionId, startDate, endDate, offset])

  const handleSearch = async () => {
    if (!searchQuery.trim()) return
    
    setSearching(true)
    try {
      const response = await fetch(`/api/proxy/memory/agent/${agentId}/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery, useSemantic: true })
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setSearchResults(data.results)
          setActiveTab("search")
        }
      }
    } catch (error) {
      console.error("Search failed:", error)
      showNotification('error', 'Search failed')
    } finally {
      setSearching(false)
    }
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      const response = await fetch(`/api/proxy/memory/agent/${agentId}/export`)
      
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          // Create download
          const blob = new Blob([JSON.stringify(data.data, null, 2)], { type: 'application/json' })
          const url = URL.createObjectURL(blob)
          const link = document.createElement('a')
          link.href = url
          link.download = `agent-${agentId}-memories-${new Date().toISOString().split('T')[0]}.json`
          link.click()
          URL.revokeObjectURL(url)
          showNotification('success', 'Memories exported successfully')
        }
      }
    } catch (error) {
      console.error("Export failed:", error)
      showNotification('error', 'Export failed')
    } finally {
      setExporting(false)
    }
  }

  const handleImport = async () => {
    if (!importFile) return
    
    setImporting(true)
    try {
      const text = await importFile.text()
      const jsonData = JSON.parse(text)
      
      const memoriesToImport = Array.isArray(jsonData) ? jsonData : 
                               Array.isArray(jsonData?.memories) ? jsonData.memories : []
      
      if (memoriesToImport.length === 0) {
        showNotification('error', 'No memories found in file')
        return
      }

      const response = await fetch(`/api/proxy/memory/agent/${agentId}/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memories: memoriesToImport,
          mergeStrategy: mergeStrategy
        })
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          showNotification('success', `Imported ${data.imported} memories (${data.skipped} skipped, ${data.errors} errors)`)
          setImportDialogOpen(false)
          fetchStats()
          fetchMemories(true)
        }
      }
    } catch (error) {
      console.error("Import failed:", error)
      showNotification('error', 'Import failed - invalid file format')
    } finally {
      setImporting(false)
    }
  }

  const handleDeleteAll = async () => {
    setDeletingAll(true)
    try {
      const response = await fetch(`/api/proxy/memory/agent/${agentId}/all`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          showNotification('success', `Deleted ${data.deletedCount} memories`)
          setDeleteConfirmOpen(false)
          fetchStats()
          fetchMemories(true)
        }
      }
    } catch (error) {
      console.error("Delete failed:", error)
      showNotification('error', 'Delete failed')
    } finally {
      setDeletingAll(false)
    }
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleString()
  }

  const StatCard = ({ title, value, icon: Icon, description }: any) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </CardContent>
    </Card>
  )

  return (
    <div className="p-8">
      {/* Notification */}
      {notification && (
        <Alert className={`mb-6 ${notification.type === 'success' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
          {notification.type === 'success' ? <CheckCircle className="h-4 w-4 text-green-600" /> : <AlertCircle className="h-4 w-4 text-red-600" />}
          <AlertDescription className="ml-2">{notification.message}</AlertDescription>
          <button onClick={() => setNotification(null)} className="ml-auto"><X className="h-4 w-4" /></button>
        </Alert>
      )}

      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Agent Memory Management</h1>
          <p className="mt-2 text-sm text-muted-foreground">View, search, and manage agent memories</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => fetchStats()} variant="outline" size="sm" disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <StatCard
            title="Total Memories"
            value={stats.totalMemories}
            icon={Database}
            description="All stored memories"
          />
          <StatCard
            title="Sessions"
            value={stats.sessionsCount}
            icon={Users}
            description="Unique conversation sessions"
          />
          <StatCard
            title="Date Range"
            value={`${stats.dateRange.earliest ? new Date(stats.dateRange.earliest).toLocaleDateString() : 'N/A'}`}
            icon={Calendar}
            description={stats.dateRange.latest ? `to ${new Date(stats.dateRange.latest).toLocaleDateString()}` : ''}
          />
          <StatCard
            title="Storage"
            value={`${(stats.totalMemories * 0.5).toFixed(1)} KB`}
            icon={HardDrive}
            description="Estimated storage used"
          />
        </div>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">
            <BarChart3 className="h-4 w-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="memories">
            <FileText className="h-4 w-4 mr-2" />
            All Memories
          </TabsTrigger>
          <TabsTrigger value="search">
            <Search className="h-4 w-4 mr-2" />
            Search
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common operations for managing agent memories</CardDescription>
            </CardHeader>
            <CardContent className="flex gap-4">
              <Button onClick={handleExport} variant="outline" disabled={exporting || stats?.totalMemories === 0}>
                <Download className="mr-2 h-4 w-4" />
                {exporting ? "Exporting..." : "Export Memories"}
              </Button>
              <Button onClick={() => setImportDialogOpen(true)} variant="outline">
                <Upload className="mr-2 h-4 w-4" />
                Import Memories
              </Button>
              <Button 
                onClick={() => setDeleteConfirmOpen(true)} 
                variant="outline" 
                className="text-red-600 hover:text-red-700"
                disabled={stats?.totalMemories === 0}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete All Memories
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Memories</CardTitle>
              <CardDescription>Latest memories stored for this agent</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : memories.length === 0 ? (
                <div className="text-center p-8 text-muted-foreground">
                  <Database className="mx-auto h-12 w-12 mb-4 opacity-50" />
                  <p>No memories found</p>
                </div>
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {memories.map((memory) => (
                      <div key={memory.id} className="rounded-lg border bg-card p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {memory.session_id && (
                              <Badge variant="secondary" className="text-xs">
                                Session: {memory.session_id.substring(0, 8)}
                              </Badge>
                            )}
                            <span className="text-xs text-muted-foreground">
                              {formatDate(memory.created_at)}
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {memory.content}
                        </p>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* All Memories Tab */}
        <TabsContent value="memories" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Filter Memories</CardTitle>
              <CardDescription>Apply filters to narrow down results</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="sessionId">Session ID</Label>
                  <Input
                    id="sessionId"
                    value={sessionId}
                    onChange={(e) => {
                      setSessionId(e.target.value)
                      fetchMemories(true)
                    }}
                    placeholder="Filter by session"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value)
                      fetchMemories(true)
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={endDate}
                    onChange={(e) => {
                      setEndDate(e.target.value)
                      fetchMemories(true)
                    }}
                  />
                </div>
              </div>
              {(sessionId || startDate || endDate) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSessionId("")
                    setStartDate("")
                    setEndDate("")
                    fetchMemories(true)
                  }}
                  className="mt-4"
                >
                  Clear Filters
                </Button>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                Memories ({totalMemories} total)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : memories.length === 0 ? (
                <div className="text-center p-8 text-muted-foreground">
                  <Database className="mx-auto h-12 w-12 mb-4 opacity-50" />
                  <p>No memories found with current filters</p>
                </div>
              ) : (
                <>
                  <ScrollArea className="h-[500px]">
                    <div className="space-y-3">
                      {memories.map((memory) => (
                        <div key={memory.id} className="rounded-lg border bg-card p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              {memory.session_id && (
                                <Badge variant="secondary" className="text-xs">
                                  Session: {memory.session_id.substring(0, 8)}
                                </Badge>
                              )}
                              <span className="text-xs text-muted-foreground">
                                {formatDate(memory.created_at)}
                              </span>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                            {memory.content}
                          </p>
                          {memory.metadata && Object.keys(memory.metadata).length > 0 && (
                            <div className="mt-2 text-xs text-muted-foreground">
                              <strong>Metadata:</strong> {JSON.stringify(memory.metadata, null, 2)}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                  
                  {/* Pagination */}
                  <div className="flex items-center justify-between mt-4">
                    <div className="text-sm text-muted-foreground">
                      Showing {memories.length} of {totalMemories} memories
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setOffset(Math.max(0, offset - limit))}
                        disabled={offset === 0}
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setOffset(offset + limit)}
                        disabled={!hasMore}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Search Tab */}
        <TabsContent value="search" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Search Memories</CardTitle>
              <CardDescription>Search through agent memories using semantic search</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Enter search query..."
                  className="flex-1"
                />
                <Button onClick={handleSearch} disabled={searching || !searchQuery.trim()}>
                  <Search className="mr-2 h-4 w-4" />
                  {searching ? "Searching..." : "Search"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {searchResults.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Search Results ({searchResults.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px]">
                  <div className="space-y-3">
                    {searchResults.map((result: any) => (
                      <div key={result.id} className="rounded-lg border bg-card p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Badge>{result.relevance_score ? `Relevance: ${(result.relevance_score * 100).toFixed(0)}%` : 'Match'}</Badge>
                            <span className="text-xs text-muted-foreground">
                              {formatDate(result.created_at)}
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {result.content}
                        </p>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Data Management</CardTitle>
              <CardDescription>Export, import, or delete agent memories</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg border">
                <div className="flex items-center gap-4">
                  <Download className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Export Memories</p>
                    <p className="text-sm text-muted-foreground">Download all memories as JSON</p>
                  </div>
                </div>
                <Button onClick={handleExport} variant="outline" disabled={exporting || stats?.totalMemories === 0}>
                  {exporting ? "Exporting..." : "Export"}
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg border">
                <div className="flex items-center gap-4">
                  <Upload className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Import Memories</p>
                    <p className="text-sm text-muted-foreground">Upload memories from JSON file</p>
                  </div>
                </div>
                <Button onClick={() => setImportDialogOpen(true)} variant="outline">
                  Import
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg border border-red-200">
                <div className="flex items-center gap-4">
                  <Trash2 className="h-5 w-5 text-red-600" />
                  <div>
                    <p className="font-medium text-red-600">Delete All Memories</p>
                    <p className="text-sm text-muted-foreground">Permanently delete all agent memories</p>
                  </div>
                </div>
                <Button 
                  onClick={() => setDeleteConfirmOpen(true)} 
                  variant="outline" 
                  className="text-red-600 hover:text-red-700"
                  disabled={stats?.totalMemories === 0}
                >
                  Delete All
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Import Dialog */}
      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import Memories</DialogTitle>
            <DialogDescription>
              Upload a JSON file containing memories to import
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="import-file">JSON File</Label>
              <Input
                id="import-file"
                type="file"
                accept=".json,application/json"
                onChange={(e) => setImportFile(e.target.files?.[0] || null)}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Merge Strategy</Label>
              <Select value={mergeStrategy} onValueChange={(v: any) => setMergeStrategy(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="skip">Skip Duplicates</SelectItem>
                  <SelectItem value="merge">Merge (Keep Both)</SelectItem>
                  <SelectItem value="replace">Replace Existing</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {mergeStrategy === 'skip' && 'Skip memories that already exist (based on content)'}
                {mergeStrategy === 'merge' && 'Import all memories, even duplicates'}
                {mergeStrategy === 'replace' && 'Replace existing memories with imported ones'}
              </p>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setImportDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleImport} disabled={importing || !importFile}>
              {importing ? "Importing..." : "Import"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete All Memories?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete all {stats?.totalMemories || 0} memories for this agent.
            </DialogDescription>
          </DialogHeader>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeleteAll}
              disabled={deletingAll}
            >
              {deletingAll ? "Deleting..." : "Delete All"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
