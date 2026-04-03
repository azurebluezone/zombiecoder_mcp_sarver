"use client"

import { useEffect, useState } from "react"
import { Loader2, Upload, Database, FileText, Trash2, Search, RefreshCw, CheckCircle, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

type VectorDocument = {
  id: number
  content: string
  metadata?: any
  embedding_size?: number
  created_at: string
  source?: string
  score?: number
}

type IndexStats = {
  total_documents: number
  total_vectors: number
  index_size_mb?: number
  model_name?: string
  last_indexed?: string
}

export default function VectorDatabasePage() {
  const [documents, setDocuments] = useState<VectorDocument[]>([])
  const [stats, setStats] = useState<IndexStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [indexing, setIndexing] = useState(false)
  const [indexProgress, setIndexProgress] = useState(0)
  const [errorMessage, setErrorMessage] = useState("")
  const [successMessage, setSuccessMessage] = useState("")
  
  // Upload form state
  const [uploadText, setUploadText] = useState("")
  const [uploadMetadata, setUploadMetadata] = useState("")
  const [uploading, setUploading] = useState(false)
  
  // Search state
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<VectorDocument[]>([])
  const [searching, setSearching] = useState(false)

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/proxy/vector?endpoint=/vector/stats")
      if (res.ok) {
        const data = await res.json()
        setStats(data.stats || data)
      }
    } catch (error) {
      console.error("Failed to fetch vector stats:", error)
    }
  }

  const fetchDocuments = async () => {
    try {
      const res = await fetch("/api/proxy/vector?endpoint=/vector/documents&limit=100")
      if (res.ok) {
        const data = await res.json()
        setDocuments(data.documents || data)
      }
    } catch (error) {
      console.error("Failed to fetch documents:", error)
    }
  }

  const refreshAll = async () => {
    setLoading(true)
    setErrorMessage("")
    try {
      await Promise.all([fetchStats(), fetchDocuments()])
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to refresh data")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refreshAll()
  }, [])

  const handleUploadText = async () => {
    if (!uploadText.trim()) return
    
    setUploading(true)
    setErrorMessage("")
    setSuccessMessage("")
    
    try {
      const metadata = uploadMetadata.trim() ? JSON.parse(uploadMetadata) : {}
      
      const res = await fetch("/api/proxy/vector?endpoint=/vector/index", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: uploadText,
          metadata: { ...metadata, source: "manual_upload" }
        })
      })
      
      const data = await res.json()
      
      if (!res.ok || data.success === false) {
        throw new Error(data.message || "Failed to index text")
      }
      
      setSuccessMessage("✅ Text indexed successfully!")
      setUploadText("")
      setUploadMetadata("")
      await refreshAll()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to index text")
    } finally {
      setUploading(false)
      setTimeout(() => setSuccessMessage(""), 5000)
    }
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) return
    
    setSearching(true)
    setSearchResults([])
    
    try {
      const res = await fetch("/api/proxy/vector?endpoint=/vector/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: searchQuery,
          limit: 20
        })
      })
      
      const data = await res.json()
      if (res.ok) {
        setSearchResults(data.results || data)
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Search failed")
    } finally {
      setSearching(false)
    }
  }

  const handleDeleteDocument = async (id: number) => {
    try {
      const res = await fetch(`/api/proxy/vector?endpoint=/vector/documents/${id}`, {
        method: "DELETE"
      })
      
      if (res.ok) {
        setSuccessMessage("Document deleted successfully")
        await refreshAll()
      } else {
        throw new Error("Failed to delete document")
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Delete failed")
    } finally {
      setTimeout(() => setSuccessMessage(""), 5000)
    }
  }

  const handleAutoIndexWorkspace = async () => {
    setIndexing(true)
    setIndexProgress(0)
    setErrorMessage("")
    
    try {
      const res = await fetch("/api/proxy/vector?endpoint=/vector/index-workspace", {
        method: "POST"
      })
      
      const data = await res.json()
      
      if (!res.ok || data.success === false) {
        throw new Error(data.message || "Workspace indexing failed")
      }
      
      setSuccessMessage(`✅ Indexed ${data.indexed_count || 0} files successfully!`)
      await refreshAll()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Workspace indexing failed")
    } finally {
      setIndexing(false)
      setIndexProgress(100)
      setTimeout(() => {
        setSuccessMessage("")
        setIndexProgress(0)
      }, 5000)
    }
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Vector Database</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Manage embeddings and semantic search using all-MiniLM-L6-v2 model
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={refreshAll}
            disabled={loading}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {(errorMessage || successMessage) && (
        <div className="mb-6 space-y-2">
          {errorMessage && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}
          {successMessage && (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">{successMessage}</AlertDescription>
            </Alert>
          )}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-lg border border-border bg-card p-12">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading Vector Database…</span>
          </div>
        </div>
      ) : (
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="upload">Upload & Index</TabsTrigger>
            <TabsTrigger value="search">Semantic Search</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Documents</CardTitle>
                  <Database className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.total_documents || 0}</div>
                  <p className="text-xs text-muted-foreground">Indexed vectors</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Model</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold truncate">
                    {stats?.model_name?.split(/[\\/]/).pop() || "all-MiniLM-L6-v2"}
                  </div>
                  <p className="text-xs text-muted-foreground">Embedding model</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Last Indexed</CardTitle>
                  <RefreshCw className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats?.last_indexed 
                      ? new Date(stats.last_indexed).toLocaleDateString()
                      : "Never"}
                  </div>
                  <p className="text-xs text-muted-foreground">Last update</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Status</CardTitle>
                  <CheckCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <Badge variant={stats ? "default" : "secondary"}>
                    {stats ? "Active" : "Inactive"}
                  </Badge>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Manage your vector database</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Index Workspace Files</p>
                    <p className="text-sm text-muted-foreground">
                      Automatically index all files in the workspace
                    </p>
                  </div>
                  <Button 
                    onClick={handleAutoIndexWorkspace}
                    disabled={indexing}
                  >
                    {indexing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Indexing...
                      </>
                    ) : (
                      <>
                        <Upload className="mr-2 h-4 w-4" />
                        Index Workspace
                      </>
                    )}
                  </Button>
                </div>
                
                {indexing && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{indexProgress}%</span>
                    </div>
                    <Progress value={indexProgress} className="w-full" />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Documents */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Documents</CardTitle>
                <CardDescription>Latest indexed content</CardDescription>
              </CardHeader>
              <CardContent>
                {documents.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No documents indexed yet</p>
                ) : (
                  <div className="space-y-3">
                    {documents.slice(0, 10).map((doc) => (
                      <div 
                        key={doc.id}
                        className="flex items-start justify-between gap-4 rounded-md border border-border p-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium truncate">
                            {doc.content?.substring(0, 100) || "Untitled"}...
                          </div>
                          <div className="mt-1 text-xs text-muted-foreground">
                            {doc.source || "Unknown source"} • 
                            {new Date(doc.created_at).toLocaleString()}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteDocument(doc.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="upload" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Upload Text for Indexing</CardTitle>
                <CardDescription>
                  Add text content to the vector database for semantic search
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="content">Content</Label>
                  <Textarea
                    id="content"
                    placeholder="Enter text to index..."
                    value={uploadText}
                    onChange={(e) => setUploadText(e.target.value)}
                    rows={10}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="metadata">Metadata (JSON, optional)</Label>
                  <Textarea
                    id="metadata"
                    placeholder='{"author": "John", "category": "docs"}'
                    value={uploadMetadata}
                    onChange={(e) => setUploadMetadata(e.target.value)}
                    rows={4}
                  />
                </div>
                
                <Button 
                  onClick={handleUploadText}
                  disabled={uploading || !uploadText.trim()}
                  className="w-full"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Indexing...
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" />
                      Index Text
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="search" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Semantic Search</CardTitle>
                <CardDescription>
                  Search documents by meaning, not just keywords
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Search query..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                  />
                  <Button onClick={handleSearch} disabled={searching || !searchQuery.trim()}>
                    {searching ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                  </Button>
                </div>

                {searchResults.length > 0 && (
                  <div className="space-y-3">
                    <div className="text-sm font-medium">
                      Found {searchResults.length} result(s)
                    </div>
                    {searchResults.map((result, index) => (
                      <div 
                        key={index}
                        className="rounded-md border border-border p-4"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="text-sm font-medium mb-2">
                              {result.content?.substring(0, 150) || "Untitled"}...
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {result.metadata?.source || "Unknown"} •
                              Score: {((result.score || 0) * 100).toFixed(1)}%
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
