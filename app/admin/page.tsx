'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/use-toast';
import { Server, Wifi, WifiOff, Activity, HardDrive, Loader2, RefreshCw } from 'lucide-react';

export default function AdminBackupPage() {
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backups, setBackups] = useState<Array<{ name: string, path: string, created: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [llamaStatus, setLlamaStatus] = useState<{ healthy: boolean; url: string; model?: string } | null>(null);
  const [websocketStatus, setWebsocketStatus] = useState<{ connected: boolean; clients?: number } | null>(null);

  const handleCreateBackup = async () => {
    setIsBackingUp(true);
    try {
      const response = await fetch('/api/backup', {
        method: 'POST',
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: 'Backup created',
          description: `Backup created successfully at ${data.path}`,
          variant: 'default',
        });
        // Refresh backup list
        fetchBackups();
      } else {
        throw new Error(data.error || 'Failed to create backup');
      }
    } catch (error) {
      console.error('Backup failed:', error);
      toast({
        title: 'Backup failed',
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: 'destructive',
      });
    } finally {
      setIsBackingUp(false);
    }
  };

  const fetchBackups = async () => {
    try {
      const response = await fetch('/api/backup');
      const data = await response.json();
      if (data.backups) {
        setBackups(data.backups);
      }
    } catch (error) {
      console.error('Failed to fetch backups:', error);
      toast({
        title: 'Failed to load backups',
        description: 'Could not load backup list',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Load backups on component mount
  useEffect(() => {
    fetchBackups();
    checkLlamaStatus();
    checkWebsocketStatus();
  }, []);

  const checkLlamaStatus = async () => {
    try {
      const response = await fetch('/api/proxy/health');
      if (response.ok) {
        const data = await response.json();
        setLlamaStatus({
          healthy: data.success || data.healthy || false,
          url: 'http://127.0.0.1:15000',
          model: data.model || 'local-gguf'
        });
      }
    } catch (error) {
      console.error('Failed to check Llama.cpp status:', error);
      setLlamaStatus({ healthy: false, url: 'http://127.0.0.1:15000' });
    }
  };

  const checkWebsocketStatus = async () => {
    try {
      const response = await fetch('/api/proxy/status');
      if (response.ok) {
        const data = await response.json();
        setWebsocketStatus({
          connected: data.websocket?.connected || false,
          clients: data.websocket?.clients || 0
        });
      }
    } catch (error) {
      console.error('Failed to check WebSocket status:', error);
      setWebsocketStatus({ connected: false });
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">System Backup</h1>
        <Button
          onClick={handleCreateBackup}
          disabled={isBackingUp}
          className="bg-green-600 hover:bg-green-700"
        >
          {isBackingUp ? 'Creating Backup...' : 'Create New Backup'}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Available Backups</CardTitle>
          <CardDescription>
            Manage your system backups. Backups include database, prompt templates, and vector indexes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-900"></div>
            </div>
          ) : backups.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No backups available. Create your first backup to get started.
            </div>
          ) : (
            <div className="space-y-4">
              {backups.map((backup, index) => (
                <div key={index} className="flex justify-between items-center p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">{backup.name}</h3>
                    <p className="text-sm text-gray-500">
                      Created: {new Date(backup.created).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <a
                      href={`/api/backup/download?file=${encodeURIComponent(backup.name)}`}
                      download
                      className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                    >
                      Download
                    </a>
                    <Button variant="outline" size="sm">
                      Restore
                    </Button>
                    <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* System Services Status */}
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {/* Llama.cpp Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="h-5 w-5" />
              Llama.cpp Server
            </CardTitle>
            <CardDescription>Local AI inference server status</CardDescription>
          </CardHeader>
          <CardContent>
            {llamaStatus ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge variant={llamaStatus.healthy ? "default" : "destructive"} className="gap-1">
                    {llamaStatus.healthy ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                    {llamaStatus.healthy ? "Running" : "Offline"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Endpoint</span>
                  <code className="text-xs bg-muted px-2 py-1 rounded">{llamaStatus.url}</code>
                </div>
                {llamaStatus.model && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Model</span>
                    <span className="text-sm font-medium">{llamaStatus.model}</span>
                  </div>
                )}
                <Button
                  onClick={checkLlamaStatus}
                  variant="outline"
                  size="sm"
                  className="w-full mt-2"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh Status
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-center p-4">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                <span className="ml-2 text-sm text-muted-foreground">Checking status...</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* WebSocket Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              WebSocket Server
            </CardTitle>
            <CardDescription>Real-time connection status</CardDescription>
          </CardHeader>
          <CardContent>
            {websocketStatus ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Connection</span>
                  <Badge variant={websocketStatus.connected ? "default" : "destructive"} className="gap-1">
                    {websocketStatus.connected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                    {websocketStatus.connected ? "Connected" : "Disconnected"}
                  </Badge>
                </div>
                {websocketStatus.clients !== undefined && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Active Clients</span>
                    <span className="text-sm font-medium">{websocketStatus.clients}</span>
                  </div>
                )}
                <Button
                  onClick={checkWebsocketStatus}
                  variant="outline"
                  size="sm"
                  className="w-full mt-2"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh Status
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-center p-4">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                <span className="ml-2 text-sm text-muted-foreground">Checking status...</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
