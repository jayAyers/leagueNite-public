import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  PlayIcon, 
  EyeIcon, 
  BarChart3, 
  Trophy, 
  Users, 
  Calendar, 
  MapPin, 
  Clock, 
  DollarSign,
  Target,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle,
  PlayCircle,
  Circle,
  ArrowLeft,
  ArrowRight,
  TrophyIcon,
  Medal,
  Zap,
  Edit3,
  Plus,
  X,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useEventById } from '../hooks/useEventService';
import { UnifiedEvent, createQuickScoreEvent, createApiEvent } from '../types/unifiedEvent';
import { EventQRCode } from '../components/EventQRCode';
import { EventAdminPanel } from '../components/EventAdminPanel';
import ScoresheetComponent from '../components/ScoresheetComponent';
import { computeEventPermissions, createMockEventWithOwnership } from '../utils/eventPermissions';
import { useAuth } from '../contexts/AuthContext';

// Use UnifiedEvent as the main Event type
type Event = UnifiedEvent;
import VoiceUI from '../components/ui/VoiceUI';

// Mock data for rounds
const mockRounds = [
  {
    id: 1,
    name: 'Qualifier',
    games: 6,
    type: 'qualifier',
    status: 'completed',
    leader: 'Sarah Johnson',
    story: 'Sarah dominated with consistent 200+ games, securing 1st place',
    cutLine: 'top-5'
  },
  {
    id: 2,
    name: 'Stepladder',
    games: 1,
    type: 'stepladder',
    status: 'live',
    leader: 'Emily Davis',
    story: 'Rd2: Emily leads over Sarah in Step 2 matchup',
    participants: 5
  }
];

// Mock standings data
const mockStandings = [
  {
    id: 1,
    name: 'Sarah Johnson',
    position: 1,
    totalScore: 1133,
    average: 188.8,
    prize: '$500',
    status: 'champion',
    qualifierScore: 1133,
    stepladderWins: 0,
    eliminations: 0
  },
  {
    id: 2,
    name: 'Mike Chen',
    position: 2,
    totalScore: 1133,
    average: 188.8,
    prize: '$300',
    status: 'finalist',
    qualifierScore: 1133,
    stepladderWins: 1,
    eliminations: 1
  },
  {
    id: 3,
    name: 'Emily Davis',
    position: 3,
    totalScore: 1133,
    average: 188.8,
    prize: '$200',
    status: 'semifinalist',
    qualifierScore: 1133,
    stepladderWins: 1,
    eliminations: 0
  },
  {
    id: 4,
    name: 'David Wilson',
    position: 4,
    totalScore: 1133,
    average: 188.8,
    prize: '$150',
    status: 'quarterfinalist',
    qualifierScore: 1133,
    stepladderWins: 0,
    eliminations: 0
  },
  {
    id: 5,
    name: 'Lisa Rodriguez',
    position: 5,
    totalScore: 1133,
    average: 188.8,
    prize: '$100',
    status: 'quarterfinalist',
    qualifierScore: 1133,
    stepladderWins: 0,
    eliminations: 0
  },
  {
    id: 6,
    name: 'James Brown',
    position: 6,
    totalScore: 1133,
    average: 188.8,
    prize: '$0',
    status: 'eliminated',
    qualifierScore: 1133,
    stepladderWins: 0,
    eliminations: 0
  },
  {
    id: 7,
    name: 'Maria Garcia',
    position: 7,
    totalScore: 1133,
    average: 188.8,
    prize: '$0',
    status: 'eliminated',
    qualifierScore: 1133,
    stepladderWins: 0,
    eliminations: 0
  },
  {
    id: 8,
    name: 'Robert Taylor',
    position: 8,
    totalScore: 1133,
    average: 188.8,
    prize: '$0',
    status: 'eliminated',
    qualifierScore: 1133,
    stepladderWins: 0,
    eliminations: 0
  }
];

const ScoresTabContent: React.FC<{ 
  event: Event; 
  onStartScoring?: (roundIndex: number) => void;
  onViewRounds?: () => void;
}> = ({ event, onStartScoring, onViewRounds }) => {
  const [currentRound, setCurrentRound] = useState(0);
  const [viewMode, setViewMode] = useState<'table' | 'bracket'>('table');

  // Handle Quick Game data
  if (event.eventType === 'quick-game') {
    const { players, currentGame, maxGames } = event;
    
    return (
      <div className="space-y-6">
        <div className="grid gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Quick Game Session</h3>
            <div className="text-sm text-muted-foreground">
              Game {currentGame} of {maxGames}
            </div>
          </div>
          
          <div className="grid gap-4">
            {players.map((player: any, index: number) => (
              <Card key={player.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">
                        {index + 1}
                      </div>
                      <div>
                        <div className="font-medium">{player.name}</div>
                        <div className="text-sm text-muted-foreground">
                          Total: {player.total} | Avg: {player.average.toFixed(1)}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{player.total}</div>
                      <div className="text-sm text-muted-foreground">
                        {player.scores.length} games
                      </div>
                    </div>
                  </div>
                  
                  {/* Show individual game scores */}
                  {player.scores.length > 0 && (
                    <div className="mt-3 pt-3 border-t">
                      <div className="flex gap-2 flex-wrap">
                        {player.scores.map((score: number, gameIndex: number) => (
                          <div 
                            key={gameIndex}
                            className="px-2 py-1 bg-muted rounded text-sm font-medium"
                          >
                            Game {gameIndex + 1}: {score}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Regular event handling
  const rounds = event.rounds || [];
  const currentRoundData = rounds[currentRound];

  const handleRoundChange = (direction: 'prev' | 'next') => {
    if (direction === 'prev' && currentRound > 0) {
      setCurrentRound(currentRound - 1);
    } else if (direction === 'next' && currentRound < rounds.length - 1) {
      setCurrentRound(currentRound + 1);
    }
  };

  const getPositionIcon = (change: string) => {
    switch (change) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down': return <TrendingDown className="h-4 w-4 text-red-500" />;
      default: return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  const renderQualifierTable = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Qualifier Round - 6 Games</h3>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-green-600 border-green-600">Completed</Badge>
          <span className="text-sm text-muted-foreground">Cut: Top 5</span>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th className="text-left p-3 font-medium">Pos</th>
              <th className="text-left p-3 font-medium">Player</th>
              <th className="text-right p-3 font-medium">Total</th>
              <th className="text-right p-3 font-medium">Avg</th>
              <th className="text-right p-3 font-medium">Prize</th>
              <th className="text-center p-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {mockStandings.map((player) => (
              <tr key={player.id} className="border-b hover:bg-muted/50">
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    {getPositionIcon(player.status === 'champion' ? 'up' : 'same')}
                    <span className="font-medium">#{player.position}</span>
                  </div>
                </td>
                <td className="p-3 font-medium">{player.name}</td>
                <td className="p-3 text-right font-mono">{player.totalScore}</td>
                <td className="p-3 text-right">{player.average}</td>
                <td className="p-3 text-right font-medium text-green-600">{player.prize}</td>
                <td className="p-3 text-center">
                  <Badge variant={player.status === 'champion' ? 'default' : 'secondary'}>
                    {player.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderStepladderBracket = () => {
    const stepladderData = [
      {
        title: "Step 1",
        seeds: [
          {
            id: 1,
            date: new Date().toLocaleDateString(),
            teams: [
              { name: "David Wilson", score: null },
              { name: "Lisa Rodriguez", score: null }
            ]
          }
        ]
      },
      {
        title: "Step 2", 
        seeds: [
          {
            id: 2,
            date: new Date().toLocaleDateString(),
            teams: [
              { name: "Emily Davis", score: null },
              { name: "Step 1 Winner", score: null }
            ]
          }
        ]
      },
      {
        title: "Step 3",
        seeds: [
          {
            id: 3,
            date: new Date().toLocaleDateString(),
            teams: [
              { name: "Mike Chen", score: null },
              { name: "Step 2 Winner", score: null }
            ]
          }
        ]
      },
      {
        title: "FINAL",
        seeds: [
          {
            id: 4,
            date: new Date().toLocaleDateString(),
            teams: [
              { name: "Sarah Johnson", score: null },
              { name: "Step 3 Winner", score: null }
            ]
          }
        ]
      }
    ];

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Stepladder Finals</h3>
          <div className="flex items-center gap-2">
            <Badge variant="destructive" className="animate-pulse">Live</Badge>
            <span className="text-sm text-muted-foreground">Best of 1</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {stepladderData.map((round, index) => (
            <div key={round.title} className="space-y-2">
              <h4 className="font-medium text-center">{round.title}</h4>
              {round.seeds.map((seed) => (
                <div key={seed.id} className="border rounded-lg p-3 space-y-2">
                  <div className="text-xs text-muted-foreground text-center">{seed.date}</div>
                  {seed.teams.map((team, teamIndex) => (
                    <div key={teamIndex} className="flex items-center justify-between">
                      <span className="text-sm">{team.name}</span>
                      <span className="text-sm font-mono">{team.score || '-'}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (rounds.length === 0) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No Rounds Available</h3>
        <p className="text-muted-foreground">
          This event doesn't have any rounds configured yet.
        </p>
      </div>
    );
  }

  const getRoundStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'live': return <PlayCircle className="h-4 w-4 text-red-500 animate-pulse" />;
      case 'scheduled': return <Circle className="h-4 w-4 text-gray-400" />;
      default: return <Circle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getRoundStatusBadge = (status: string) => {
    switch (status) {
      case 'completed': return <Badge variant="outline" className="text-green-600 border-green-600">Completed</Badge>;
      case 'live': return <Badge variant="destructive" className="animate-pulse">Live</Badge>;
      case 'scheduled': return <Badge variant="secondary">Scheduled</Badge>;
      default: return <Badge variant="outline">Unknown</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Rounds Overview - Hidden to focus on scoring data */}
      {/* Round summary cards moved to "View All Rounds" modal for better real estate usage */}
      
      {/* Current Round Display */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold">Round {currentRound + 1}</h2>
            {currentRoundData && (
              <div className="flex items-center gap-2">
                {getRoundStatusIcon(currentRoundData.status)}
                {getRoundStatusBadge(currentRoundData.status)}
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleRoundChange('prev')}
              disabled={currentRound === 0}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground">
              {currentRound + 1} of {rounds.length}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleRoundChange('next')}
              disabled={currentRound === rounds.length - 1}
            >
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Round Content */}
        <div className="space-y-4">
          {currentRoundData && renderQualifierTable()}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-4 border-t">
        <Button
          onClick={() => onStartScoring?.(currentRound)}
          className="flex items-center gap-2"
        >
          <Target className="h-4 w-4" />
          Start Scoring
        </Button>
        
        <Button
          variant="outline"
          onClick={onViewRounds}
          className="flex items-center gap-2"
        >
          <EyeIcon className="h-4 w-4" />
          View All Rounds
        </Button>
      </div>
    </div>
  );
};

const StandingsTabContent: React.FC<{ event: Event }> = ({ event }) => {
  // Handle Quick Game data
  if (event.eventType === 'quick-game') {
    const { players } = event;
    
    // Sort players by total score (descending)
    const sortedPlayers = [...players].sort((a, b) => b.total - a.total);
    
    return (
      <div className="space-y-4">
        <div className="grid gap-3">
          {sortedPlayers.map((player: any, index: number) => (
            <div key={player.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">
                  {index + 1}
                </div>
                <div>
                  <div className="font-medium">{player.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {player.scores.length} games played
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">{player.total}</div>
                <div className="text-sm text-muted-foreground">
                  Avg: {player.average.toFixed(1)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const getPositionIcon = (position: number) => {
    switch (position) {
      case 1: return <TrophyIcon className="h-6 w-6 text-yellow-500" />;
      case 2: return <Medal className="h-6 w-6 text-gray-400" />;
      case 3: return <Medal className="h-6 w-6 text-amber-600" />;
      default: return <span className="text-lg font-bold text-muted-foreground">#{position}</span>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'champion': return <Badge variant="default" className="bg-yellow-500 text-yellow-900">🏆 Champion</Badge>;
      case 'finalist': return <Badge variant="secondary" className="bg-gray-100 text-gray-800">🥈 Finalist</Badge>;
      case 'semifinalist': return <Badge variant="outline" className="border-amber-500 text-amber-600">🥉 Semifinalist</Badge>;
      case 'quarterfinalist': return <Badge variant="outline">Quarterfinalist</Badge>;
      case 'eliminated': return <Badge variant="outline" className="text-muted-foreground">Eliminated</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const renderPodiumView = () => (
    <div className="space-y-6">
      {/* Podium */}
      <div className="flex items-end justify-center gap-4 mb-8">
        {/* 2nd Place */}
        <div className="text-center">
          <div className="bg-gray-200 h-16 w-20 rounded-t-lg flex items-end justify-center pb-2">
            <TrophyIcon className="h-8 w-8 text-gray-400" />
          </div>
          <div className="mt-2">
            <div className="font-semibold">Mike Chen</div>
            <div className="text-sm text-muted-foreground">1,133</div>
          </div>
        </div>

        {/* 1st Place */}
        <div className="text-center">
          <div className="bg-yellow-200 h-20 w-24 rounded-t-lg flex items-end justify-center pb-2">
            <TrophyIcon className="h-10 w-10 text-yellow-500" />
          </div>
          <div className="mt-2">
            <div className="font-bold text-lg">Sarah Johnson</div>
            <div className="text-sm text-muted-foreground">1,133</div>
          </div>
        </div>

        {/* 3rd Place */}
        <div className="text-center">
          <div className="bg-amber-200 h-12 w-20 rounded-t-lg flex items-end justify-center pb-2">
            <TrophyIcon className="h-6 w-6 text-amber-600" />
          </div>
          <div className="mt-2">
            <div className="font-semibold">Emily Davis</div>
            <div className="text-sm text-muted-foreground">1,133</div>
          </div>
        </div>
      </div>

      {/* Full Standings Table */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Complete Standings</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3 font-medium">Position</th>
                <th className="text-left p-3 font-medium">Player</th>
                <th className="text-right p-3 font-medium">Total Score</th>
                <th className="text-right p-3 font-medium">Average</th>
                <th className="text-right p-3 font-medium">Prize</th>
                <th className="text-center p-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {mockStandings.map((player) => (
                <tr key={player.id} className="border-b hover:bg-muted/50">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      {getPositionIcon(player.position)}
                    </div>
                  </td>
                  <td className="p-3 font-medium">{player.name}</td>
                  <td className="p-3 text-right font-mono">{player.totalScore}</td>
                  <td className="p-3 text-right">{player.average}</td>
                  <td className="p-3 text-right font-medium text-green-600">{player.prize}</td>
                  <td className="p-3 text-center">
                    {getStatusBadge(player.status)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {renderPodiumView()}
    </div>
  );
};

const EventPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState<Event | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [activeTab, setActiveTab] = useState('play');
  
  // Voice UI handlers
  const handleVoiceCommand = (command: string, confidence: number) => {
    console.log('🎤 Voice command received on EventPage:', command, 'Confidence:', confidence);
    
    // Parse voice commands for event management
    const lowerCommand = command.toLowerCase();
    
    // Handle navigation commands
    if (lowerCommand.includes('go to') || lowerCommand.includes('navigate to')) {
      if (lowerCommand.includes('dashboard')) {
        navigate('/dashboard');
      } else if (lowerCommand.includes('events')) {
        navigate('/events');
      } else if (lowerCommand.includes('scoresheet')) {
        navigate(`/scoresheet/${eventId}`);
      }
    }
    
    // Handle event management commands
    if (lowerCommand.includes('start event') || lowerCommand.includes('begin event')) {
      console.log('🎤 Voice: Starting event');
      // Add event start logic here
    }
    
    if (lowerCommand.includes('end event') || lowerCommand.includes('finish event')) {
      console.log('🎤 Voice: Ending event');
      // Add event end logic here
    }
  };

  const handleVoiceScoreUpdate = (playerName: string, gameIndex: number, score: number) => {
    console.log(`🎤 Voice score update on EventPage: ${playerName} game ${gameIndex + 1} = ${score}`);
    // Redirect to scoresheet for actual scoring
    navigate(`/scoresheet/${eventId}`);
  };

  const handleVoicePlayerSelect = (playerName: string) => {
    console.log(`🎤 Voice player select on EventPage: ${playerName}`);
    // Find player and set selection
    if (event) {
      const player = event.players.find(p => 
        p.name.toLowerCase() === playerName.toLowerCase()
      );
      if (player) {
        console.log(`✅ Selected player: ${player.name}`);
      }
    }
  };
  
  // Table Options State - Initialize from event or use defaults
  const [tableOptions, setTableOptions] = useState({
    showHdcp: false,
    showPlusMinus200: false,
    showRank: false,
    showAvg: false,
    showName: false,
    showHdcpPersonal: false,
    showGames: false,
    showScratch: false,
    showHdcpTotal: false,
    showTotal: false,
    showBottomTotal: true,
    showBottomHandicap: true,
    showBottomHdcpTotal: true,
    allowAlias: false,
  });

  // Callback for table options changes
  const handleTableOptionsChange = useCallback((newTableOptions: any) => {
    // Update local state
    setTableOptions(newTableOptions);
    
    // Save table options to event in localStorage
    const savedSessions = localStorage.getItem('scoringSessions');
    if (savedSessions) {
      const sessions = JSON.parse(savedSessions);
      const updatedSessions = sessions.map((s: any) => 
        s.id === event?.id ? { ...s, tableOptions: newTableOptions } : s
      );
      localStorage.setItem('scoringSessions', JSON.stringify(updatedSessions));
      console.log('Updated table options in localStorage:', newTableOptions);
      
      // Update the local event state to reflect changes
      setEvent(prev => prev ? { ...prev, tableOptions: newTableOptions } : null);
    }
  }, [event?.id]);

  // Check if this is a Quick Game session (starts with 'quick-' OR is in localStorage OR is UUID format)
  const isQuickGame = eventId?.startsWith('quick-') || (() => {
    // Also check if this event ID exists in localStorage scoringSessions
    try {
      const savedSessions = localStorage.getItem('scoringSessions');
      if (savedSessions) {
        const sessions = JSON.parse(savedSessions);
        const found = sessions.some((session: any) => session.id === eventId);
        console.log('🔧 EventPage: Checking localStorage for event:', {
          eventId,
          sessionsFound: sessions.length,
          eventFoundInSessions: found,
          sessionIds: sessions.map((s: any) => s.id),
          sessions: sessions,
          actualSessionId: sessions[0]?.id,
          sessionIdMatch: sessions[0]?.id === eventId
        });
        
        // If we have sessions but the specific event ID isn't found, 
        // and the event ID is a UUID format, treat it as a Quick Game
        if (sessions.length > 0 && !found) {
          const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
          if (eventId && uuidRegex.test(eventId)) {
            console.log('🔧 EventPage: Event ID is UUID format and we have sessions, treating as Quick Game');
            return true;
          }
        }
        
        return found;
      }
    } catch (error) {
      console.log('🔧 EventPage: Error checking localStorage for event:', error);
    }
    return false;
  })();
  
  console.log('🔧 EventPage: Event ID analysis:', {
    eventId,
    startsWithQuick: eventId?.startsWith('quick-'),
    isQuickGame,
    eventType: 'determining...'
  });
  
  // Load table options from event when event loads
  useEffect(() => {
    if (event?.tableOptions) {
      setTableOptions({...event.tableOptions, allowAlias: false});
    } else if (event && !event.tableOptions) {
      // If event doesn't have table options, use defaults and save them
      const defaultTableOptions = {
        showHdcp: false,
        showPlusMinus200: false,
        showRank: false,
        showAvg: false,
        showName: false,
        showHdcpPersonal: false,
        showGames: false,
        showScratch: false,
        showHdcpTotal: false,
        showTotal: false,
        showBottomTotal: true,
        showBottomHandicap: true,
        showBottomHdcpTotal: true,
        allowAlias: false,
      };
      setTableOptions({...defaultTableOptions, allowAlias: false});
      
      // Save default table options to the event
      const savedSessions = localStorage.getItem('scoringSessions');
      if (savedSessions) {
        const sessions = JSON.parse(savedSessions);
        const updatedSessions = sessions.map((s: any) => 
          s.id === event.id ? { ...s, tableOptions: defaultTableOptions } : s
        );
        localStorage.setItem('scoringSessions', JSON.stringify(updatedSessions));
        setEvent(prev => prev ? { ...prev, tableOptions: defaultTableOptions } : null);
      }
    }
  }, [event?.id, event?.tableOptions]);
  
  // Use API hook for regular events
  const { data: apiEvent, loading: apiLoading, error: apiError } = useEventById(eventId || '');
  
  // Load event data based on type
  useEffect(() => {
    const loadEvent = async () => {
      console.log('EventPage useEffect - Loading event:', {
        eventId,
        isQuickGame,
        userId: user?.id,
        userLoaded: !!user
      });
      
      // Don't load Quick Games until user is available
      if (isQuickGame && !user?.id) {
        console.log('EventPage - Waiting for user to load before computing permissions');
        return;
      }
      // For testing, create a mock event with ownership if no real event is found
      if (!eventId || eventId === 'test-event') {
        const mockEvent = createMockEventWithOwnership({
          id: 'test-event',
          name: 'Monday Night League - Week 2',
          description: 'Weekly league night with 4 games',
          eventType: 'league',
          category: 'official',
          status: 'live',
          location: 'Strike Zone Bowling',
          maxPlayers: 16,
          players: [
            { id: '1', name: 'You', scores: [180, 195, 210, 185], total: 770, average: 192.5, isMember: true },
            { id: '2', name: 'Sarah Johnson', scores: [200, 185, 220, 195], total: 800, average: 200, isMember: true },
            { id: '3', name: 'Mike Chen', scores: [175, 190, 205, 180], total: 750, average: 187.5, isMember: true },
            { id: '4', name: 'Lisa Rodriguez', scores: [165, 180, 195, 170], total: 710, average: 177.5, isMember: true }
          ]
        }, user?.id || 'current-user', user?.firstName + ' ' + user?.lastName || 'Current User');
        setEvent(mockEvent);
        return;
      }
      
      if (isQuickGame) {
        // Load from localStorage for Quick Game sessions
        const savedSessions = localStorage.getItem('scoringSessions');
        console.log('EventPage - Loading Quick Game from localStorage:', {
          savedSessions: savedSessions ? 'found' : 'not found',
          eventId
        });
        if (savedSessions) {
          const sessions = JSON.parse(savedSessions);
          const session = sessions.find((s: any) => s.id === eventId);
          console.log('EventPage - Found session:', {
            eventId,
            sessionFound: !!session,
            sessionOwnerId: session?.ownerId,
            sessionEventType: session?.eventType,
            allSessionIds: sessions.map((s: any) => s.id),
            sessionDetails: session
          });
          if (session) {
            let unifiedEvent;
            if (session.eventType) {
              // Already in unified format, just compute permissions
              unifiedEvent = session;
            } else {
              // Convert old format to unified format
              unifiedEvent = createQuickScoreEvent(session);
            }
            // Compute permissions for the current user
            const eventWithPermissions = computeEventPermissions(unifiedEvent, user?.id || 'anonymous-user');
            
            console.log('EventPage Debug - Quick Game:', {
              userId: user?.id,
              eventId: eventWithPermissions.id,
              eventOwnerId: eventWithPermissions.ownerId,
              isOwner: eventWithPermissions.isOwner,
              isAdmin: eventWithPermissions.isAdmin,
              canEdit: eventWithPermissions.canEdit,
              canDelete: eventWithPermissions.canDelete
            });
            
            setEvent(eventWithPermissions);
          } else {
            // Event not found in localStorage, but we have sessions
            // This might be a case where the event ID doesn't match
            console.log('EventPage - Event not found in localStorage, but sessions exist:', {
              eventId,
              availableSessions: sessions.length,
              sessionIds: sessions.map((s: any) => s.id)
            });
            
            // For now, let's try to use the first available session as a fallback
            if (sessions.length > 0) {
              console.log('EventPage - Using first available session as fallback');
              const fallbackSession = sessions[0];
              let unifiedEvent;
              if (fallbackSession.eventType) {
                unifiedEvent = fallbackSession;
              } else {
                unifiedEvent = createQuickScoreEvent(fallbackSession);
              }
              const eventWithPermissions = computeEventPermissions(unifiedEvent, user?.id || 'anonymous-user');
              setEvent(eventWithPermissions);
            }
          }
        }
      } else if (apiEvent) {
        // Convert API event to unified format
        const unifiedEvent = createApiEvent(apiEvent);
        // Compute permissions for the current user
        const eventWithPermissions = computeEventPermissions(unifiedEvent, user?.id || 'anonymous-user');
        setEvent(eventWithPermissions);
      }
    };

    loadEvent();
  }, [eventId, isQuickGame, apiEvent, user?.id]);

  // Determine loading and error states
  const loading = isQuickGame ? false : apiLoading;
  const error = isQuickGame ? null : apiError;

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading event...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <p className="text-destructive">Error loading event: {error}</p>
          <Button onClick={() => navigate('/events')} className="mt-4">
            Back to Events
          </Button>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Event not found</p>
          <Button onClick={() => navigate('/events')} className="mt-4">
            Back to Events
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => navigate('/events')}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Events
        </Button>
      </div>

      {/* Event Header Card */}
      <Card className="bg-gradient-to-r from-blue-500/5 to-purple-500/5 border-blue-500/20">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <Trophy className="h-6 w-6 text-blue-500" />
                <CardTitle className="text-3xl">{event.name}</CardTitle>
                <Badge variant="default" className="animate-pulse">{event.category.toUpperCase()}</Badge>
              </div>
              <CardDescription className="text-lg">
                {event.description || 'A competitive bowling tournament'}
              </CardDescription>
            </div>
            <div className="text-right space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>{(() => {
                  // Extract date from ISO string to avoid timezone issues
                  const dateStr = event.startDate;
                  if (dateStr && dateStr.includes('T')) {
                    const datePart = dateStr.split('T')[0]; // Get YYYY-MM-DD part
                    const [year, month, day] = datePart.split('-');
                    return `${month}/${day}/${year}`;
                  }
                  return dateStr || 'No date set';
                })()}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>{event.location}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>{event.players?.length || 0} players</span>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <EventAdminPanel 
                  event={event} 
                  onTableOptionsChange={handleTableOptionsChange}
                  onUpdateEvent={(updates) => {
                    // Update the event in localStorage
                    const savedSessions = localStorage.getItem('scoringSessions');
                    if (savedSessions) {
                      const sessions = JSON.parse(savedSessions);
                      const updatedSessions = sessions.map((s: any) => 
                        s.id === event.id ? { ...s, ...updates } : s
                      );
                      localStorage.setItem('scoringSessions', JSON.stringify(updatedSessions));
                      console.log('Updated event in localStorage:', updates);
                      
                      // Update the local event state to reflect changes
                      setEvent(prev => ({ ...prev, ...updates }));
                    }
                  }}
                  onDeleteEvent={() => {
                    // Delete the event from localStorage
                    const savedSessions = localStorage.getItem('scoringSessions');
                    if (savedSessions) {
                      const sessions = JSON.parse(savedSessions);
                      const updatedSessions = sessions.filter((s: any) => s.id !== event.id);
                      localStorage.setItem('scoringSessions', JSON.stringify(updatedSessions));
                      console.log('Deleted event from localStorage:', event.id);
                    }
                    // Navigate back to Play page since that's where we launched it
                    navigate('/play');
                  }}
                />
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="play" className="flex items-center gap-2">
            <PlayIcon className="h-4 w-4" />
            Play
          </TabsTrigger>
          <TabsTrigger value="watch" className="flex items-center gap-2">
            <EyeIcon className="h-4 w-4" />
            Watch
          </TabsTrigger>
          <TabsTrigger value="scores" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Scores
          </TabsTrigger>
          <TabsTrigger value="standings" className="flex items-center gap-2">
            <Trophy className="h-4 w-4" />
            Standings
          </TabsTrigger>
          <TabsTrigger value="info" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Info
          </TabsTrigger>
        </TabsList>

        {/* Play Tab */}
        <TabsContent value="play" className="space-y-6">
          <ScoresheetComponent 
            event={event} 
            tableOptions={tableOptions}
            onEventUpdate={(updatedEvent) => {
              // Update the event in localStorage
              const savedSessions = localStorage.getItem('scoringSessions');
              if (savedSessions) {
                const sessions = JSON.parse(savedSessions);
                const updatedSessions = sessions.map((s: any) => 
                  s.id === event.id ? updatedEvent : s
                );
                localStorage.setItem('scoringSessions', JSON.stringify(updatedSessions));
                console.log('Updated event from scoresheet:', updatedEvent);
                
                // Update the local event state
                setEvent(updatedEvent);
              }
            }}
          />
        </TabsContent>

        {/* Watch Tab */}
        <TabsContent value="watch" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <EyeIcon className="h-5 w-5" />
                Live Coverage
              </CardTitle>
              <CardDescription>
                Watch live scoring and updates
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <EyeIcon className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Live Coverage Coming Soon</h3>
                <p className="text-muted-foreground">
                  Real-time scoring and live updates will be available here
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Scores Tab */}
        <TabsContent value="scores" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Scores & Rounds
                  </CardTitle>
                  <CardDescription>
                    View round results and scoring data
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <EyeIcon className="h-4 w-4 mr-2" />
                    View All Rounds
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ScoresTabContent 
                event={event} 
                onStartScoring={(roundIndex) => {
                  setActiveTab('play');
                }}
                onViewRounds={() => {}}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Standings Tab */}
        <TabsContent value="standings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                Standings
              </CardTitle>
              <CardDescription>
                Current tournament standings and leaderboard
              </CardDescription>
            </CardHeader>
            <CardContent>
              <StandingsTabContent event={event} />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Info Tab */}
        <TabsContent value="info" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Event Information
                  </CardTitle>
                  <CardDescription>
                    Tournament details, rules, and information
                  </CardDescription>
                </div>
                <EventQRCode event={event} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Event Type</Label>
                    <p className="text-lg font-semibold">{event.category}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Location</Label>
                    <p className="text-lg">{event.location}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Date</Label>
                    <p className="text-lg">
                      {(() => {
                        const formatDate = (dateStr: string) => {
                          if (dateStr && dateStr.includes('T')) {
                            const datePart = dateStr.split('T')[0];
                            const [year, month, day] = datePart.split('-');
                            return `${month}/${day}/${year}`;
                          }
                          return dateStr || 'No date set';
                        };
                        return `${formatDate(event.startDate)} - ${formatDate(event.endDate)}`;
                      })()}
                    </p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Entry Fee</Label>
                    <p className="text-lg font-semibold">${event.entryFee}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Prize Pool</Label>
                    <p className="text-lg font-semibold text-green-600">${event.prizePool}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Participants</Label>
                    <p className="text-lg">{event.players?.length || 0} / {event.maxPlayers}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Voice UI Component */}
      {event && (
        <VoiceUI
          onCommand={handleVoiceCommand}
          onScoreUpdate={handleVoiceScoreUpdate}
          onPlayerSelect={handleVoicePlayerSelect}
          availablePlayers={event.players.map(player => {
            console.log('🎤 Player from event:', player.name);
            return player.name;
          })}
        />
      )}
    </div>
  );
};

export default EventPage;