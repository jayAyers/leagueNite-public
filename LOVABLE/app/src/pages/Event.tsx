import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, Calendar, Trophy, Play as PlayIcon, Target, Gamepad2, Crown, Shield, Star, Edit3, PlayCircle, Trash2, Plus, Minus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getEventTypesForPage } from '@/utils/eventTypes';
import { useAuth } from '@/contexts/AuthContext';
import { UnifiedEvent, Player as UnifiedPlayer, createQuickScoreEvent } from '@/types/unifiedEvent';
import { setEventOwner, computeEventPermissions } from '@/utils/eventPermissions';
import { AccessDenied } from '@/components/auth/AccessDenied';
import OfflineScoreManager from '@/services/offlineScoreManager';
import { SyncStatus } from '@/components/SyncStatus';
import { QuickEventSyncService } from '@/services/quickEventSyncService';
import { useQuickEvents } from '@/hooks/useQuickEvents';

interface Event {
  id: string;
  name: string;
  type: 'league' | 'practice' | 'tournament' | 'casual';
  category: 'official' | 'unofficial';
  status: 'scheduled' | 'live' | 'completed';
  playerCount: number;
  date: string;
  location: string;
  description?: string;
  weekNumber?: number;
  totalWeeks?: number;
  startDate?: string;
  endDate?: string;
  series?: string;
}

interface Player {
  id: string;
  name: string;
  scores: number[];
  total: number;
  average: number;
}

// Use UnifiedEvent as the main type for Quick Game sessions
type ScoringSession = UnifiedEvent;

const Play: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  // Load active tab from localStorage, default to 'events'
  const [activeTab, setActiveTab] = useState<'events' | 'scores'>(() => {
    const savedTab = localStorage.getItem('play-active-tab');
    return (savedTab === 'events' || savedTab === 'scores') ? savedTab : 'events';
  });
  const [sessions, setSessions] = useState<ScoringSession[]>([]);
  const [currentSession, setCurrentSession] = useState<ScoringSession | null>(null);
  const [showNewGameModal, setShowNewGameModal] = useState(false);
  const [quickEvent, setQuickEvent] = useState({
    title: '',
    scoringType: '10-pin',
    participants: [] as { id: string; name: string; isMember: boolean; isCurrentUser?: boolean }[]
  });

  // Get event types for Play page (Casual, Practice)
  const playEventTypes = getEventTypesForPage('play');

  // Handle tab change and save to localStorage
  const handleTabChange = (value: 'events' | 'scores') => {
    setActiveTab(value);
    localStorage.setItem('play-active-tab', value);
  };

  // Use the useQuickEvents hook for cross-device sync
  const { quickEvents, loading: quickEventsLoading, error: quickEventsError, refreshQuickEvents } = useQuickEvents();

  // Convert Quick Events to sessions with permissions
  useEffect(() => {
    console.log('🔧 Event: useEffect triggered - quickEvents:', quickEvents);
    console.log('🔧 Event: quickEvents length:', quickEvents?.length);
    console.log('🔧 Event: quickEvents truthy:', !!quickEvents);
    
    if (quickEvents && quickEvents.length > 0) {
      console.log('🔧 Event: Processing Quick Events from useQuickEvents hook:', quickEvents);
      
      // Convert Quick Events to sessions with permissions
      const sessionsWithPermissions = quickEvents.map((quickEvent: any) => {
        // Convert Quick Event to unified format
        const unifiedSession = {
          id: quickEvent.id,
          name: quickEvent.name,
          description: quickEvent.description,
          eventType: quickEvent.eventType || 'quick-game',
          category: quickEvent.category || 'quick-game',
          status: quickEvent.status || 'active',
          players: quickEvent.players || [],
          currentGame: quickEvent.currentGame || 1,
          maxGames: quickEvent.maxGames || 1,
          createdAt: quickEvent.createdAt,
          updatedAt: quickEvent.updatedAt,
          linkedEventId: quickEvent.linkedEventId,
          isApiEvent: quickEvent.isApiEvent
        };
        
        return computeEventPermissions(unifiedSession as unknown as UnifiedEvent, user?.id || 'anonymous-user');
      });
      
      console.log('🔧 Event: Setting sessions with permissions:', sessionsWithPermissions);
      setSessions(sessionsWithPermissions);
    } else {
      console.log('🔧 Event: No Quick Events found, clearing sessions');
      setSessions([]);
    }
  }, [quickEvents, user?.id]);


  // Mock events data
  const [events, setEvents] = useState<Event[]>([
    {
      id: '1',
      name: 'Monday Night League',
      type: 'league',
      category: 'official',
      status: 'live',
      playerCount: 24,
      date: '2025-08-20',
      location: 'Arlington Lanes',
      description: 'Weekly competitive league with standings',
      weekNumber: 8,
      totalWeeks: 32,
      startDate: '2025-01-06',
      endDate: '2025-08-25',
      series: 'Spring 2025 League Series'
    },
    {
      id: '2',
      name: 'Thursday Scratch League',
      type: 'league',
      category: 'official',
      status: 'scheduled',
      playerCount: 18,
      date: '2025-08-22',
      location: 'Arlington Lanes',
      description: 'Advanced players only - no handicap',
      weekNumber: 1,
      totalWeeks: 16,
      startDate: '2025-08-28',
      endDate: '2025-12-18',
      series: 'Fall 2025 League Series'
    },
    {
      id: '3',
      name: 'Weekend Practice Session',
      type: 'practice',
      category: 'unofficial',
      status: 'scheduled',
      playerCount: 6,
      date: '2025-08-21',
      location: 'Arlington Lanes',
      description: 'Focused practice on spare shooting'
    },
    {
      id: '4',
      name: 'Summer Championship',
      type: 'tournament',
      category: 'official',
      status: 'scheduled',
      playerCount: 64,
      date: '2025-08-25',
      location: 'Arlington Lanes',
      description: 'Annual championship tournament',
      startDate: '2025-08-25',
      endDate: '2025-08-27',
      series: '2025 Championship Series'
    },
    {
      id: '5',
      name: 'Friday Night Fun',
      type: 'casual',
      category: 'unofficial',
      status: 'scheduled',
      playerCount: 12,
      date: '2025-08-23',
      location: 'Arlington Lanes',
      description: 'Relaxed bowling with friends'
    }
  ]);

  // Create new quick event
  const createNewQuickEvent = () => {
    // Generate default title
    const defaultTitle = `Quick Game ${new Date().toLocaleDateString()}`;

    // Prepare default participants - include logged-in user if authenticated
    const defaultParticipants = [];
    if (isAuthenticated && user) {
      defaultParticipants.push({
        id: `user-${user.id}`,
        name: user.fullName || `${user.firstName} ${user.lastName}`.trim() || user.email,
        isMember: true,
        isCurrentUser: true // Flag to make it read-only
      });
    }

    setQuickEvent({
      title: defaultTitle,
      scoringType: '10-pin',
      participants: defaultParticipants
    });
    setShowNewGameModal(true);
  };

  // Add participant to quick event
  const addParticipant = () => {
    const newParticipant = {
      id: `participant-${Date.now()}`,
      name: '',
      isMember: false
    };
    setQuickEvent(prev => ({
      ...prev,
      participants: [...prev.participants, newParticipant]
    }));
  };

  // Remove participant from quick event
  const removeParticipant = (id: string) => {
    setQuickEvent(prev => ({
      ...prev,
      participants: prev.participants.filter(p => p.id !== id)
    }));
  };

  // Update participant name
  const updateParticipantName = (id: string, name: string) => {
    setQuickEvent(prev => ({
      ...prev,
      participants: prev.participants.map(p => 
        p.id === id ? { ...p, name } : p
      )
    }));
  };

  // Start the quick event (create session and navigate to event page)
  const startQuickEvent = async () => {
    console.log('🔧 ========== FUNCTION START ==========');
    console.log('Starting quick event:', quickEvent);
    console.log('🔧 Participants count:', quickEvent.participants.length);
    
    if (quickEvent.participants.length === 0) {
      console.log('🔧 ERROR: No participants, showing alert');
      alert('Please add at least one participant');
      return;
    }

    console.log('🔧 Participants check passed, entering try block...');
    try {
      console.log('🔧 ========== QUICK EVENT CREATION DEBUG ==========');
      console.log('🔧 Starting Quick Event creation...');
      console.log('🔧 User authenticated:', isAuthenticated);
      console.log('🔧 User data:', user);
      console.log('🔧 Auth tokens in localStorage:');
      console.log('  - authToken:', localStorage.getItem('authToken'));
      console.log('  - accessToken:', localStorage.getItem('accessToken'));
      console.log('  - currentUser:', localStorage.getItem('currentUser'));
      
      // Generate a local storage ID upfront for deduplication
      const localStorageId = `quick-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      console.log('🔧 Generated localStorageId for deduplication:', localStorageId);

      // Create local session first with full data
      const localSessionId = `quick-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      console.log('🔧 ========== CREATING LOCAL SESSION FIRST ==========');
      console.log('🔧 Local Session ID:', localSessionId);
      
      const rawSession = {
        id: localSessionId,
        name: quickEvent.title,
        type: 'quick-game',
        status: 'active' as const,
        players: quickEvent.participants.map(p => ({
          id: p.id,
          name: p.name || 'Unnamed Player',
          scores: [],
          total: 0,
          average: 0,
          isMember: true
        })),
        currentGame: 1,
        maxGames: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        linkedEventId: null, // Will be set after API sync
        isApiEvent: false, // Local first
        localStorageId: localStorageId // Add for deduplication
      };

      // Try to sync to API immediately (with full data)
      let apiEventId = null;
      const authToken = localStorage.getItem('authToken') || localStorage.getItem('accessToken');
      
      if (authToken && isAuthenticated) {
        try {
          console.log('🔧 ========== SYNCING FULL SESSION TO API ==========');
          console.log('🔧 API URL:', 'http://localhost:7003/api/quickevents');
          console.log('🔧 Full session data:', rawSession);
          
          // Try direct API call first to get immediate response
          const response = await fetch('http://localhost:7003/api/quickevents', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
              name: rawSession.name,
              description: `Quick Game session - ${quickEvent.scoringType}`,
              location: 'Quick Game Session',
              startDate: rawSession.createdAt,
              endDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
              maxPlayers: rawSession.players.length,
              isPublic: false,
              eventData: JSON.stringify(rawSession), // Full event data as JSON
              ownerName: user?.fullName || `${user?.firstName} ${user?.lastName}`.trim() || user?.email || 'Anonymous User',
              adminIds: JSON.stringify([user?.id || 'anonymous-user']),
              adminNames: JSON.stringify([user?.fullName || `${user?.firstName} ${user?.lastName}`.trim() || user?.email || 'Anonymous User']),
              localStorageId: rawSession.localStorageId
            })
          });

          if (response.ok) {
            const createdEvent = await response.json();
            apiEventId = createdEvent.id;
            console.log('🔧 ========== IMMEDIATE API SUCCESS ==========');
            console.log('🔧 API Event ID:', apiEventId);
            console.log('🔧 Created Event:', createdEvent);
            
            // Update the local session with the API ID
            rawSession.linkedEventId = apiEventId;
            rawSession.isApiEvent = true;
          } else {
            console.warn('🔧 Immediate API call failed:', response.status, response.statusText);
            // Fall back to sync queue
            const syncService = QuickEventSyncService.getInstance();
            const quickEventForSync = {
              id: rawSession.id,
              name: rawSession.name,
              description: `Quick Game session - ${quickEvent.scoringType}`,
              eventType: 'quick-game' as const,
              category: 'quick-game' as const,
              status: rawSession.status,
              players: rawSession.players,
              currentGame: rawSession.currentGame,
              maxGames: rawSession.maxGames,
              createdAt: rawSession.createdAt,
              updatedAt: rawSession.updatedAt,
              linkedEventId: rawSession.linkedEventId,
              isApiEvent: rawSession.isApiEvent,
              localStorageId: rawSession.localStorageId
            };
            await syncService.syncQuickEvent(quickEventForSync, 'create');
          }
          
        } catch (apiError) {
          console.warn('🔧 Immediate API sync failed, will queue for later:', apiError);
          // Fall back to sync queue
          const syncService = QuickEventSyncService.getInstance();
          const quickEventForSync = {
            id: rawSession.id,
            name: rawSession.name,
            description: `Quick Game session - ${quickEvent.scoringType}`,
            eventType: 'quick-game' as const,
            category: 'quick-game' as const,
            status: rawSession.status,
            players: rawSession.players,
            currentGame: rawSession.currentGame,
            maxGames: rawSession.maxGames,
            createdAt: rawSession.createdAt,
            updatedAt: rawSession.updatedAt,
            linkedEventId: rawSession.linkedEventId,
            isApiEvent: rawSession.isApiEvent,
            localStorageId: rawSession.localStorageId
          };
          await syncService.syncQuickEvent(quickEventForSync, 'create');
        }
      } else {
        console.log('🔧 No auth token or not authenticated, will queue for later sync');
        // Add to sync queue for later
        const syncService = QuickEventSyncService.getInstance();
        const quickEventForSync = {
          id: rawSession.id,
          name: rawSession.name,
          description: `Quick Game session - ${quickEvent.scoringType}`,
          eventType: 'quick-game' as const,
          category: 'quick-game' as const,
          status: rawSession.status,
          players: rawSession.players,
          currentGame: rawSession.currentGame,
          maxGames: rawSession.maxGames,
          createdAt: rawSession.createdAt,
          updatedAt: rawSession.updatedAt,
          linkedEventId: rawSession.linkedEventId,
          isApiEvent: rawSession.isApiEvent,
          localStorageId: rawSession.localStorageId
        };
        await syncService.syncQuickEvent(quickEventForSync, 'create');
      }
      
      // Convert to unified format
      const unifiedSession = createQuickScoreEvent(rawSession);
      
      // Set the current user as the owner
      const userId = user?.id || 'anonymous-user';
      const userName = user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : 'Anonymous User';
      const sessionWithOwner = setEventOwner(unifiedSession, userId, userName);
      
      // Compute permissions for the current user
      const sessionWithPermissions = computeEventPermissions(sessionWithOwner as UnifiedEvent, userId);
      
      console.log('Event.tsx Debug - Creating new session:', {
        userId: userId,
        eventId: sessionWithPermissions.id,
        eventOwnerId: sessionWithPermissions.ownerId,
        isOwner: sessionWithPermissions.isOwner,
        isAdmin: sessionWithPermissions.isAdmin,
        canEdit: sessionWithPermissions.canEdit,
        canDelete: sessionWithPermissions.canDelete
      });
      
      const updatedSessions = [...sessions, sessionWithPermissions];
      setSessions(updatedSessions);
      
      // Save to localStorage
      localStorage.setItem('scoringSessions', JSON.stringify(updatedSessions));
      console.log('Saved session to localStorage:', sessionWithPermissions);
      
      // Trigger storage event to notify other tabs
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'scoringSessions',
        newValue: JSON.stringify(updatedSessions),
        oldValue: JSON.stringify(sessions),
        storageArea: localStorage
      }));
      
      setShowNewGameModal(false);
      
      // Navigate to the event page with Quick Games tab
      // Use API ID if available, otherwise use local ID
      const navigationId = apiEventId || localSessionId;
      console.log('🔧 Navigating to event:', navigationId, apiEventId ? '(API)' : '(Local - will sync to API)');
      navigate(`/event/${navigationId}?tab=scores`);
    } catch (error) {
      console.error('🔧 Error in startQuickEvent:', error);
      alert('Failed to create Quick Event. Please try again.');
    }
  };

  // Delete a session
  const deleteSession = async (sessionId: string) => {
    if (confirm('Are you sure you want to delete this session?')) {
      const updatedSessions = sessions.filter(s => s.id !== sessionId);
      setSessions(updatedSessions);
      
      // Update localStorage
      localStorage.setItem('scoringSessions', JSON.stringify(updatedSessions));
      
      // Trigger storage event to notify other tabs
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'scoringSessions',
        newValue: JSON.stringify(updatedSessions),
        oldValue: JSON.stringify(sessions),
        storageArea: localStorage
      }));
      
      // Find the session to delete and sync deletion to API
      const sessionToDelete = sessions.find(s => s.id === sessionId);
      if (sessionToDelete) {
        console.log('🔧 Event: Syncing deletion to API:', sessionToDelete.name);
        
        try {
          const syncService = QuickEventSyncService.getInstance();
          
          // Convert session to QuickEvent format for sync
          const quickEventForSync = {
            id: sessionToDelete.id,
            name: sessionToDelete.name,
            description: sessionToDelete.description || '',
            eventType: 'quick-game' as const,
            category: 'quick-game' as const,
            status: sessionToDelete.status === 'live' ? 'active' : sessionToDelete.status === 'completed' ? 'completed' : 'paused',
            players: sessionToDelete.players || [],
            currentGame: sessionToDelete.currentGame || 1,
            maxGames: sessionToDelete.maxGames || 1,
            createdAt: sessionToDelete.createdAt,
            updatedAt: sessionToDelete.updatedAt,
            linkedEventId: sessionToDelete.linkedEventId,
            isApiEvent: (sessionToDelete as any).isApiEvent,
            localStorageId: (sessionToDelete as any).localStorageId
          };
          
          await syncService.syncQuickEvent(quickEventForSync, 'delete');
          console.log('🔧 Event: Deletion synced to API successfully');
        } catch (error) {
          console.error('🔧 Event: Failed to sync deletion to API:', error);
        }
      }
      
      // If this was the current session, clear it
      if (currentSession?.id === sessionId) {
        setCurrentSession(null);
      }
      
      // Refresh Quick Events to ensure UI is in sync
      refreshQuickEvents();
    }
  };

  // Filter sessions by type
  const getFilteredSessions = () => {
    // Show all sessions - both API events and local events
    return sessions;
  };

  const getSessionTypeInfo = (type: string) => {
    return playEventTypes.find(t => t.id.toString() === type);
  };

  // Event type data
  const eventTypes = {
    league: {
      title: 'Leagues',
      description: 'Create a competitive 32-week league with standings, playoffs, and championship series.',
      image: '🏆',
      category: 'official',
      locked: false,
      record: { wins: 12, losses: 4, average: 187, highGame: 289 },
      formats: ['standard', 'handicap', 'scratch']
    },
    tournament: {
      title: 'Tournaments',
      description: 'Set up single or multi-day tournaments with brackets, eliminations, and prize pools.',
      image: '👑',
      category: 'official',
      locked: false,
      record: { wins: 3, losses: 2, average: 192, highGame: 298 },
      formats: ['abt', 'dutchman', 'steves', 'custom']
    },
    casual: {
      title: 'Casual Events',
      description: 'Relaxed bowling with friends - no pressure, just fun and good times.',
      image: '🎮',
      category: 'unofficial',
      locked: false,
      record: { wins: 8, losses: 6, average: 165, highGame: 245 },
      formats: ['flexible', 'head-to-head', 'tournament-style']
    },
    practice: {
      title: 'Practice Sessions',
      description: 'Focused practice sessions for skill development and technique improvement.',
      image: '🎯',
      category: 'unofficial',
      locked: false,
      record: { sessions: 24, average: 178, highGame: 267, improvement: '+12' },
      formats: ['recommended', 'coach-curated', 'custom']
    }
  };

  const getEventTypeIcon = (type: string) => {
    switch (type) {
      case 'league': return <Trophy className="h-4 w-4 text-yellow-500" />;
      case 'tournament': return <Crown className="h-4 w-4 text-purple-500" />;
      case 'practice': return <Target className="h-4 w-4 text-blue-500" />;
      case 'casual': return <Gamepad2 className="h-4 w-4 text-green-500" />;
      default: return <Users className="h-4 w-4" />;
    }
  };

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'league': return 'border-yellow-500 bg-yellow-100/20 dark:bg-yellow-900/20';
      case 'tournament': return 'border-purple-500 bg-purple-100/20 dark:bg-purple-900/20';
      case 'practice': return 'border-blue-500 bg-blue-100/20 dark:bg-blue-900/20';
      case 'casual': return 'border-green-500 bg-green-100/20 dark:bg-green-900/20';
      default: return 'border-gray-500 bg-gray-100/20 dark:bg-gray-800/20';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'official': return <Shield className="h-3 w-3 text-blue-500" />;
      case 'unofficial': return <Star className="h-3 w-3 text-orange-500" />;
      default: return <Star className="h-3 w-3" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'live':
        return <Badge variant="destructive" className="animate-pulse">LIVE</Badge>;
      case 'scheduled':
        return <Badge variant="secondary">SCHEDULED</Badge>;
      case 'completed':
        return <Badge variant="outline">COMPLETED</Badge>;
      default:
        return <Badge variant="outline">{status.toUpperCase()}</Badge>;
    }
  };

  // Group events by type
  const eventsByType = {
    league: events.filter(e => e.type === 'league'),
    practice: events.filter(e => e.type === 'practice'),
    tournament: events.filter(e => e.type === 'tournament'),
    casual: events.filter(e => e.type === 'casual')
  };

  const EventCard = ({ event }: { event: Event }) => (
    <Card className={`hover:shadow-lg transition-all duration-200 cursor-pointer min-w-[280px] bg-card text-card-foreground ${getEventTypeColor(event.type)}`}>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-2">
            {getEventTypeIcon(event.type)}
            <CardTitle className="text-lg">{event.name}</CardTitle>
          </div>
          <div className="flex items-center gap-1">
            {getCategoryIcon(event.category)}
            {getStatusBadge(event.status)}
          </div>
        </div>
        <CardDescription className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          {new Date(event.date).toLocaleDateString()}
          {event.type === 'league' && event.weekNumber && (
            <span className="text-xs bg-muted px-2 py-1 rounded">
              Week {event.weekNumber}/{event.totalWeeks}
            </span>
          )}
        </CardDescription>
        {event.series && (
          <div className="text-xs text-muted-foreground">
            Series: {event.series}
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {event.description && (
          <p className="text-sm text-muted-foreground">{event.description}</p>
        )}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Users className="h-4 w-4" />
          {event.playerCount} players
        </div>
        <div className="text-sm text-muted-foreground">
          {event.location}
        </div>
        
        <div className="flex gap-2 pt-2">
          {event.status === 'scheduled' && (
            <Button 
              onClick={() => navigate(`/event/${event.id}`)}
              className="flex items-center gap-2"
              size="sm"
            >
              <PlayIcon className="h-4 w-4" />
              Start Event
            </Button>
          )}
          {event.status === 'live' && (
            <Button 
              onClick={() => navigate(`/event/${event.id}`)}
              className="flex items-center gap-2"
              size="sm"
            >
              Continue
            </Button>
          )}
          <Button 
            variant="outline" 
            size="sm"
            className="flex items-center gap-2"
          >
            <Edit3 className="h-3 w-3" />
            Manage
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const EventSection = ({ title, events, type }: { title: string; events: Event[]; type: string }) => (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        {getEventTypeIcon(type)}
        <h2 className="text-xl font-semibold">{title}</h2>
        <Badge variant="outline">{events.length}</Badge>
      </div>
      {events.length > 0 ? (
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-muted-foreground">
          <p>No {type} events yet</p>
        </div>
      )}
    </div>
  );

  // Show access denied if not authenticated
  if (!isAuthenticated || !user) {
    return (
      <AccessDenied 
        title="Play Access Required"
        message="Please log in to find events, create games, and track your bowling sessions."
      />
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Play!</h1>
          <p className="text-muted-foreground">Find your next bowling adventure</p>
        </div>
        <div className="flex gap-2">
          <SyncStatus compact={true} />
          <Button 
            onClick={createNewQuickEvent}
            className="flex items-center gap-2"
          >
            <Target className="h-4 w-4" />
            New Game
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="events">Events</TabsTrigger>
          <TabsTrigger value="scores">Quick Games</TabsTrigger>
        </TabsList>

        <TabsContent value="events" className="space-y-8">
          {/* Event Categories */}
          <div className="space-y-8">
            <EventSection title="Leagues" events={eventsByType.league} type="league" />
            <EventSection title="Tournaments" events={eventsByType.tournament} type="tournament" />
            <EventSection title="Practice Sessions" events={eventsByType.practice} type="practice" />
            <EventSection title="Casual Events" events={eventsByType.casual} type="casual" />
          </div>

          {/* Empty State */}
          {events.length === 0 && (
            <Card className="text-center py-12">
              <CardContent>
                <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Ready to Bowl?</h3>
                <p className="text-muted-foreground mb-4">
                  No events available yet.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="scores" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Quick Games</h2>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={async () => {
                  console.log('🔧 DEBUG: Manual sync trigger');
                  const syncService = QuickEventSyncService.getInstance();
                  await syncService.processSyncQueue();
                }}
              >
                🔄 Sync Now
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  console.log('🔧 DEBUG: Checking sync status');
                  const syncService = QuickEventSyncService.getInstance();
                  const status = syncService.getSyncStatus();
                  console.log('🔧 Sync Status:', status);
                  alert(`Sync Status:\n- Queued Items: ${status.queuedItems}\n- Sync In Progress: ${status.syncInProgress}\n- Last Sync: ${status.lastSync}`);
                }}
              >
                📊 Status
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  console.log('🔧 DEBUG: Environment check');
                  console.log('🔧 Hostname:', window.location.hostname);
                  console.log('🔧 Auth token:', !!localStorage.getItem('authToken'));
                  console.log('🔧 Current user:', localStorage.getItem('currentUser'));
                  console.log('🔧 All localStorage keys:', Object.keys(localStorage));
                }}
              >
                🔍 Debug
              </Button>
            </div>
          </div>
          
          {/* Debug Info Panel */}
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-4">
              <div className="text-sm space-y-2 text-slate-200">
                <div className="flex justify-between">
                  <span className="font-medium text-slate-300">Environment:</span>
                  <span className="text-slate-100">{window.location.hostname}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-slate-300">Auth Token:</span>
                  <span className={localStorage.getItem('authToken') ? 'text-green-400' : 'text-red-400'}>
                    {localStorage.getItem('authToken') ? '✅ Present' : '❌ Missing'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-slate-300">Local Events:</span>
                  <span className="text-slate-100">{getFilteredSessions().length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-slate-300">API Status:</span>
                  <span className="text-amber-400">⚠️ Check Main API (port 7003)</span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {getFilteredSessions().length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Target className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Scoring Sessions</h3>
                <p className="text-muted-foreground mb-4">
                  No scoring sessions available yet.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {getFilteredSessions().map((session) => (
                <Card key={session.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{getSessionTypeInfo(session.eventType)?.icon}</span>
                        <div>
                          <CardTitle className="text-lg">{session.name}</CardTitle>
                          <CardDescription>{getSessionTypeInfo(session.eventType)?.name}</CardDescription>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Badge variant={session.status === 'live' ? 'default' : 'secondary'}>
                          {session.status}
                        </Badge>
                        {/* Sync Status Indicator */}
                        {session.linkedEventId ? (
                          <Badge variant="outline" className="bg-green-100 text-green-800">
                            ✅ Synced
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                            ⏳ Pending
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <div className="flex justify-between">
                        <span>Players:</span>
                        <span>{session.players.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Games:</span>
                        <span>{session.currentGame}/{session.maxGames}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Created:</span>
                        <span>{new Date(session.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button 
                        size="sm" 
                        className="flex-1"
                        onClick={() => navigate(`/event/${session.id}?tab=scores`)}
                      >
                        <PlayCircle className="h-4 w-4 mr-2" />
                        View
                      </Button>
                      <Button 
                        variant="destructive" 
                        size="sm"
                        onClick={() => deleteSession(session.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Quick Event Wizard Modal */}
      {showNewGameModal && (
        <QuickEventWizard 
          quickEvent={quickEvent}
          onUpdate={setQuickEvent}
          onAddParticipant={addParticipant}
          onRemoveParticipant={removeParticipant}
          onUpdateParticipantName={updateParticipantName}
          onStart={startQuickEvent}
          onClose={() => setShowNewGameModal(false)}
        />
      )}
    </div>
  );
};

// Quick Event Wizard Component
const QuickEventWizard: React.FC<{
  quickEvent: {
    title: string;
    scoringType: string;
    participants: { id: string; name: string; isMember: boolean; isCurrentUser?: boolean }[];
  };
  onUpdate: (event: any) => void;
  onAddParticipant: () => void;
  onRemoveParticipant: (id: string) => void;
  onUpdateParticipantName: (id: string, name: string) => void;
  onStart: () => void;
  onClose: () => void;
}> = ({ quickEvent, onUpdate, onAddParticipant, onRemoveParticipant, onUpdateParticipantName, onStart, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Quick Game Setup
              </CardTitle>
              <CardDescription>
                Set up your quick scoring session
              </CardDescription>
            </div>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Session Title */}
          <div className="space-y-2">
            <Label>Session Title</Label>
            <Input
              value={quickEvent.title}
              onChange={(e) => onUpdate({ ...quickEvent, title: e.target.value })}
              placeholder="Enter session title"
            />
          </div>

          {/* Scoring Type */}
          <div className="space-y-2">
            <Label>Scoring Type</Label>
            <Select 
              value={quickEvent.scoringType} 
              onValueChange={(value) => onUpdate({ ...quickEvent, scoringType: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10-pin">10 Pin</SelectItem>
                <SelectItem value="9-pin-no-tap">9 Pin No Tap</SelectItem>
                <SelectItem value="duckpin">Duckpin</SelectItem>
                <SelectItem value="candlepin">Candlepin</SelectItem>
              </SelectContent>
            </Select>
          </div>


          {/* Participants */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Participants</Label>
              <Button onClick={onAddParticipant} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Participant
              </Button>
            </div>

            {quickEvent.participants.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
                <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No participants added yet</p>
                <p className="text-sm">Click "Add Participant" to get started</p>
              </div>
            ) : (
              <div className="space-y-2">
                {quickEvent.participants.map((participant) => (
                  <div key={participant.id} className="flex items-center gap-2 p-3 border rounded-lg">
                    <Input
                      value={participant.name}
                      onChange={participant.isCurrentUser
                        ? undefined
                        : (e) => onUpdateParticipantName(participant.id, e.target.value)
                      }
                      placeholder="Enter participant name"
                      className={`flex-1 ${participant.isCurrentUser ? 'bg-muted cursor-not-allowed' : ''}`}
                      readOnly={participant.isCurrentUser}
                    />
                    <Badge variant={participant.isMember ? "default" : "outline"}>
                      {participant.isMember ? "Member" : "Guest"}
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onRemoveParticipant(participant.id)}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Start Button */}
          <div className="space-y-3 pt-4">
            <div className="text-sm text-muted-foreground text-center">
              💡 <strong>Tip:</strong> You can add more games during scoring in the scoresheet
            </div>
            <Button 
              onClick={onStart}
              disabled={quickEvent.participants.length === 0}
              className="w-full"
            >
              <PlayIcon className="h-4 w-4 mr-2" />
              Start Game
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Play;
