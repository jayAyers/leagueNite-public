// Database Events Test Page
// Simple test page to demonstrate our database-first approach
// This shows only database events with no local storage complexity

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Trash2, Plus, RefreshCw, Database, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { useDatabaseEvents } from '@/hooks/useDatabaseEvents';

const DatabaseEventsTest: React.FC = () => {
  const { 
    events, 
    loading, 
    error, 
    loadEvents, 
    loadQuickEvents, 
    createEvent, 
    deleteEvent, 
    refreshEvents 
  } = useDatabaseEvents();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [apiStatus, setApiStatus] = useState<'unknown' | 'online' | 'offline'>('unknown');
  const [newEvent, setNewEvent] = useState({
    name: '',
    description: '',
    location: 'Test Location',
    maxPlayers: 4
  });

  // Check API status on component mount
  useEffect(() => {
    checkApiStatus();
  }, []);

  const checkApiStatus = async () => {
    try {
      const response = await fetch('http://localhost:7003/api/events', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });
      setApiStatus(response.ok ? 'online' : 'offline');
    } catch (err) {
      setApiStatus('offline');
    }
  };

  const handleCreateEvent = async () => {
    if (!newEvent.name.trim()) {
      alert('Please enter an event name');
      return;
    }

    const eventData = {
      name: newEvent.name,
      description: newEvent.description,
      eventType: 3, // Casual
      category: 'test-event',
      status: 1, // Live
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      location: newEvent.location,
      maxPlayers: newEvent.maxPlayers,
      isPublic: false
    };

    const created = await createEvent(eventData);
    if (created) {
      setNewEvent({ name: '', description: '', location: 'Test Location', maxPlayers: 4 });
      setShowCreateForm(false);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (confirm('Are you sure you want to delete this event?')) {
      await deleteEvent(eventId);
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

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Database className="h-8 w-8" />
            Database Events Test
          </h1>
          <p className="text-muted-foreground">Testing our database-first approach</p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={checkApiStatus}
            variant="outline"
            size="sm"
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Check API
          </Button>
          <Button 
            onClick={loadEvents}
            variant="outline"
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Load All Events
          </Button>
          <Button 
            onClick={loadQuickEvents}
            variant="outline"
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Load Quick Events
          </Button>
          <Button 
            onClick={() => setShowCreateForm(true)}
            className="flex items-center gap-2"
            disabled={apiStatus === 'offline'}
          >
            <Plus className="h-4 w-4" />
            Create Event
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
              <span className="font-medium text-slate-300">Error:</span>
              <span className={error ? 'text-red-400' : 'text-green-400'}>
                {error ? `❌ ${error}` : '✅ None'}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* API Status Message */}
      {apiStatus === 'offline' && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-orange-800">
                <XCircle className="h-4 w-4" />
                <span className="font-medium">API Offline:</span>
                <span>Database services are not running.</span>
              </div>
              <div className="text-sm text-orange-700">
                <p className="font-medium mb-2">To start the API services:</p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Open Docker Desktop</li>
                  <li>Run: <code className="bg-orange-100 px-1 rounded">docker-compose up -d</code></li>
                  <li>Wait for services to start (may take 1-2 minutes)</li>
                  <li>Click "Check API" button above</li>
                </ol>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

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
              No events found in the database. Create one to get started!
            </p>
            <Button onClick={() => setShowCreateForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create First Event
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <Card key={event.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{event.name}</CardTitle>
                    <CardDescription>{event.description}</CardDescription>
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
                    <span>{event.category}</span>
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
                    <span>Created:</span>
                    <span>{new Date(event.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button 
                    variant="destructive" 
                    size="sm"
                    onClick={() => handleDeleteEvent(event.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Event Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Create New Event</CardTitle>
              <CardDescription>Add a new event to the database</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Event Name</Label>
                <Input
                  value={newEvent.name}
                  onChange={(e) => setNewEvent({ ...newEvent, name: e.target.value })}
                  placeholder="Enter event name"
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                  placeholder="Enter event description"
                />
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <Input
                  value={newEvent.location}
                  onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                  placeholder="Enter location"
                />
              </div>
              <div className="space-y-2">
                <Label>Max Players</Label>
                <Input
                  type="number"
                  value={newEvent.maxPlayers}
                  onChange={(e) => setNewEvent({ ...newEvent, maxPlayers: parseInt(e.target.value) || 4 })}
                  placeholder="Enter max players"
                />
              </div>
              <div className="flex gap-2 pt-4">
                <Button onClick={handleCreateEvent} className="flex-1">
                  Create Event
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowCreateForm(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default DatabaseEventsTest;
