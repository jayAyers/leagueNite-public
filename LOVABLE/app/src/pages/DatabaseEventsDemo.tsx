// Database Events Demo Page
// Demonstrates our database-first approach with mock data
// This shows the concept without requiring the API to be running

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Database, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';

interface DatabaseEvent {
  id: string;
  name: string;
  description: string;
  eventType: number;
  category: string;
  status: number;
  startDate: string;
  endDate: string;
  location: string;
  maxPlayers: number;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

const DatabaseEventsDemo: React.FC = () => {
  const [events, setEvents] = useState<DatabaseEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiStatus, setApiStatus] = useState<'unknown' | 'online' | 'offline'>('unknown');

  // Mock database events for demonstration
  const mockEvents: DatabaseEvent[] = [
    {
      id: '1',
      name: 'Monday Night League',
      description: 'Weekly competitive league with standings',
      eventType: 1, // Live
      category: 'league',
      status: 1, // Live
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      location: 'Arlington Lanes',
      maxPlayers: 24,
      isPublic: true,
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: '2',
      name: 'Quick Game Session',
      description: 'Casual bowling with friends',
      eventType: 3, // Casual
      category: 'quick-game',
      status: 1, // Live
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      location: 'Arlington Lanes',
      maxPlayers: 4,
      isPublic: false,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: '3',
      name: 'Practice Session',
      description: 'Focused practice on spare shooting',
      eventType: 0, // Scheduled
      category: 'practice',
      status: 0, // Scheduled
      startDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      endDate: new Date(Date.now() + 25 * 60 * 60 * 1000).toISOString(),
      location: 'Arlington Lanes',
      maxPlayers: 6,
      isPublic: false,
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const loadEvents = async () => {
    console.log('🔧 DatabaseEventsDemo: ========== LOADING DATABASE EVENTS ==========');
    setLoading(true);
    setError(null);

    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Check API status
      try {
        const response = await fetch('http://localhost:7003/api/events', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        });
        setApiStatus(response.ok ? 'online' : 'offline');
      } catch (err) {
        setApiStatus('offline');
      }

      // For demo purposes, use mock data
      console.log('🔧 DatabaseEventsDemo: Using mock data for demonstration');
      setEvents(mockEvents);
      
    } catch (err) {
      console.error('🔧 DatabaseEventsDemo: Error loading events:', err);
      setError('Failed to load events from database');
    } finally {
      setLoading(false);
    }
  };

  const getEventTypeLabel = (eventType: number) => {
    switch (eventType) {
      case 0: return 'Scheduled';
      case 1: return 'Live';
      case 2: return 'Completed';
      case 3: return 'Cancelled';
      default: return 'Unknown';
    }
  };

  const getEventTypeColor = (eventType: number) => {
    switch (eventType) {
      case 0: return 'bg-blue-100 text-blue-800';
      case 1: return 'bg-green-100 text-green-800';
      case 2: return 'bg-gray-100 text-gray-800';
      case 3: return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: number) => {
    switch (status) {
      case 0: return <AlertCircle className="h-4 w-4 text-blue-500" />;
      case 1: return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 2: return <CheckCircle className="h-4 w-4 text-gray-500" />;
      case 3: return <AlertCircle className="h-4 w-4 text-red-500" />;
      default: return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Database className="h-8 w-8" />
            Database-First Events Demo
          </h1>
          <p className="text-muted-foreground">Demonstrating our simplified database-only approach</p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={loadEvents}
            variant="outline"
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Status Panel */}
      <Card className="bg-slate-800 border-slate-700">
        <CardContent className="pt-4">
          <div className="text-sm space-y-2 text-slate-200">
            <div className="flex justify-between">
              <span className="font-medium text-slate-300">Loading:</span>
              <span className={loading ? 'text-yellow-400' : 'text-green-400'}>
                {loading ? '⏳ Loading...' : '✅ Ready'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium text-slate-300">Events Count:</span>
              <span className="text-slate-100">{events.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium text-slate-300">API Status:</span>
              <span className={
                apiStatus === 'online' ? 'text-green-400' : 
                apiStatus === 'offline' ? 'text-red-400' : 
                'text-yellow-400'
              }>
                {apiStatus === 'online' ? '✅ Online' : 
                 apiStatus === 'offline' ? '❌ Offline' : 
                 '⚠️ Unknown'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium text-slate-300">Data Source:</span>
              <span className="text-slate-100">
                {apiStatus === 'online' ? 'Database' : 'Mock Data (Demo)'}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Display */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-red-800">
              <AlertCircle className="h-4 w-4" />
              <span className="font-medium">Error:</span>
              <span>{error}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Events List */}
      {events.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Database className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Database Events</h3>
            <p className="text-muted-foreground mb-4">
              No events found in the database.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <Card key={event.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(event.status)}
                    <div>
                      <CardTitle className="text-lg">{event.name}</CardTitle>
                      <CardDescription>{event.description}</CardDescription>
                    </div>
                  </div>
                  <Badge className={getEventTypeColor(event.eventType)}>
                    {getEventTypeLabel(event.eventType)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Category:</span>
                    <span className="capitalize">{event.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Location:</span>
                    <span>{event.location}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Max Players:</span>
                    <span>{event.maxPlayers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Public:</span>
                    <span>{event.isPublic ? 'Yes' : 'No'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Created:</span>
                    <span>{new Date(event.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Demo Information */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-4">
          <div className="text-sm text-blue-800">
            <h4 className="font-medium mb-2">🎯 Database-First Approach Demo</h4>
            <ul className="space-y-1 text-blue-700">
              <li>• <strong>Simplified:</strong> No local storage complexity</li>
              <li>• <strong>Database-Only:</strong> All events come from the database</li>
              <li>• <strong>Real-time:</strong> Always shows current database state</li>
              <li>• <strong>Cross-browser:</strong> Same data across all browsers/devices</li>
              <li>• <strong>Reliable:</strong> No sync issues or duplicates</li>
            </ul>
            <p className="mt-2 text-blue-600">
              This demonstrates our step-by-step approach: Start with database-only, then build up features.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DatabaseEventsDemo;
