import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Trophy, Medal, TrendingUp, TrendingDown, Minus, Clock, ChevronDown, Target, Gamepad2, Menu, X, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Player {
  id: string;
  name: string;
  game1: number;
  game2: number;
  game3: number;
  series: number;
  average: number;
  rank: number;
  previousRank?: number;
}

interface ScoreboardEvent {
  id: string;
  name: string;
  type: 'league' | 'practice' | 'tournament' | 'casual';
  status: 'live' | 'completed';
  playerCount: number;
  date: string;
  location: string;
  players: Player[];
  currentGame: number;
  timeRemaining?: string;
}

const Scoreboard: React.FC = () => {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    leagues: true,
    tournaments: false,
    practice: false,
    casual: false
  });

  const [scoreboards, setScoreboards] = useState<ScoreboardEvent[]>([
    {
      id: '1',
      name: 'Monday Night League',
      type: 'league',
      status: 'live',
      playerCount: 24,
      date: '2025-08-20',
      location: 'Arlington Lanes',
      currentGame: 2,
      timeRemaining: '45:30',
      players: [
        {
          id: '1',
          name: 'John Smith',
          game1: 156,
          game2: 189,
          game3: 142,
          series: 487,
          average: 162.3,
          rank: 1,
          previousRank: 2
        },
        {
          id: '2',
          name: 'Sarah Johnson',
          game1: 178,
          game2: 165,
          game3: 192,
          series: 535,
          average: 178.3,
          rank: 2,
          previousRank: 1
        },
        {
          id: '3',
          name: 'Mike Davis',
          game1: 145,
          game2: 167,
          game3: 189,
          series: 501,
          average: 167.0,
          rank: 3,
          previousRank: 3
        }
      ]
    },
    {
      id: '2',
      name: 'Thursday Scratch League',
      type: 'league',
      status: 'live',
      playerCount: 18,
      date: '2025-08-22',
      location: 'Arlington Lanes',
      currentGame: 1,
      timeRemaining: '1:23:45',
      players: [
        {
          id: '4',
          name: 'Lisa Wilson',
          game1: 134,
          game2: 156,
          game3: 178,
          series: 468,
          average: 156.0,
          rank: 1,
          previousRank: 3
        },
        {
          id: '5',
          name: 'Tom Brown',
          game1: 167,
          game2: 145,
          game3: 156,
          series: 468,
          average: 156.0,
          rank: 2,
          previousRank: 1
        },
        {
          id: '6',
          name: 'Emma Davis',
          game1: 189,
          game2: 178,
          game3: 0,
          series: 367,
          average: 183.5,
          rank: 3,
          previousRank: 2
        }
      ]
    },
    {
      id: '3',
      name: 'Weekend Practice Session',
      type: 'practice',
      status: 'live',
      playerCount: 6,
      date: '2025-08-21',
      location: 'Arlington Lanes',
      currentGame: 3,
      timeRemaining: '12:30',
      players: [
        {
          id: '7',
          name: 'Alex Chen',
          game1: 145,
          game2: 167,
          game3: 189,
          series: 501,
          average: 167.0,
          rank: 1,
          previousRank: 1
        },
        {
          id: '8',
          name: 'Maria Garcia',
          game1: 134,
          game2: 156,
          game3: 178,
          series: 468,
          average: 156.0,
          rank: 2,
          previousRank: 2
        }
      ]
    }
  ]);

  // Group events by type
  const eventsByType = {
    leagues: scoreboards.filter(event => event.type === 'league'),
    tournaments: scoreboards.filter(event => event.type === 'tournament'),
    practice: scoreboards.filter(event => event.type === 'practice'),
    casual: scoreboards.filter(event => event.type === 'casual')
  };


  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Trophy className="h-4 w-4 text-yellow-500" />;
      case 2: return <Medal className="h-4 w-4 text-gray-400" />;
      case 3: return <Medal className="h-4 w-4 text-amber-600" />;
      default: return <span className="text-sm font-medium">{rank}</span>;
    }
  };

  const getRankChange = (player: Player) => {
    if (!player.previousRank) return null;
    if (player.rank < player.previousRank) {
      return <TrendingUp className="h-3 w-3 text-green-500" />;
    } else if (player.rank > player.previousRank) {
      return <TrendingDown className="h-3 w-3 text-red-500" />;
    }
    return <Minus className="h-3 w-3 text-gray-400" />;
  };

  const currentScoreboard = scoreboards[0]; // Default to first scoreboard

  const handleEventSelect = (eventId: string) => {
    navigate(`/event/${eventId}`);
  };


  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleEventClick = (event: ScoreboardEvent) => {
    // Navigate to event page
    navigate(`/event/${event.id}`);
  };



  const getSectionIcon = (type: string) => {
    switch (type) {
      case 'leagues': return <Trophy className="h-4 w-4 text-yellow-500" />;
      case 'tournaments': return <Medal className="h-4 w-4 text-purple-500" />;
      case 'practice': return <Target className="h-4 w-4 text-blue-500" />;
      case 'casual': return <Gamepad2 className="h-4 w-4 text-green-500" />;
      default: return <Trophy className="h-4 w-4" />;
    }
  };

  const EventSection = ({ title, events, type }: { title: string; events: ScoreboardEvent[]; type: keyof typeof expandedSections }) => {
    if (events.length === 0) return null;
    
    return (
      <div className="space-y-2">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-between h-auto p-2 hover:bg-muted"
          onClick={() => toggleSection(type)}
        >
          <div className="flex items-center gap-2">
            {getSectionIcon(type)}
            <span className="font-medium">{title}</span>
            <Badge variant="outline" className="text-xs">
              {events.length}
            </Badge>
          </div>
          {expandedSections[type] ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </Button>
        
        {expandedSections[type] && (
          <div className="space-y-1 ml-4">
            {events.map((event, index) => (
              <Button
                key={event.id}
                variant={event.id === currentScoreboard.id ? "default" : "outline"}
                className="w-full justify-start h-auto p-2 text-sm"
                onClick={() => {
                  handleEventClick(event);
                  setShowModal(false); // Close modal when selecting an event
                }}
              >
                <div className="flex items-center gap-2">
                  <Badge variant={event.status === 'live' ? 'destructive' : 'secondary'} className="text-xs">
                    {event.status === 'live' ? 'LIVE' : 'ENDED'}
                  </Badge>
                  <span className="truncate">{event.name}</span>
                </div>
              </Button>
            ))}
          </div>
        )}
      </div>
    );
  };


  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6 relative pb-32">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Scoreboard</h1>
          <p className="text-muted-foreground">Live scoreboards from around the league</p>
        </div>
      </div>


      {/* Main Scoreboard Display - Full Width */}
      <div className="w-full">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-2xl">{currentScoreboard.name}</CardTitle>
                  <CardDescription>
                    {currentScoreboard.location}
                  </CardDescription>
                  <div className="flex items-center gap-2 mt-1">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground font-mono">{currentScoreboard.timeRemaining}</span>
                    <span className="text-xs text-muted-foreground">• Game {currentScoreboard.currentGame} of 3</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEventSelect(currentScoreboard.id)}
                    className="flex items-center gap-2"
                  >
                    Go to Event
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3 font-medium">Rank</th>
                      <th className="text-left p-3 font-medium">Player</th>
                      <th className="text-center p-3 font-medium">Game 1</th>
                      <th className="text-center p-3 font-medium">Game 2</th>
                      <th className="text-center p-3 font-medium">Game 3</th>
                      <th className="text-center p-3 font-medium">Series</th>
                      <th className="text-center p-3 font-medium">Average</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentScoreboard.players.map((player) => (
                      <tr key={player.id} className="border-b hover:bg-muted/50 transition-colors">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            {getRankIcon(player.rank)}
                            {getRankChange(player)}
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback>
                                {player.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{player.name}</span>
                          </div>
                        </td>
                        <td className="p-3 text-center">
                          <span className={`font-mono ${player.game1 === 0 ? 'text-muted-foreground' : ''}`}>
                            {player.game1 || '-'}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <span className={`font-mono ${player.game2 === 0 ? 'text-muted-foreground' : ''}`}>
                            {player.game2 || '-'}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <span className={`font-mono ${player.game3 === 0 ? 'text-muted-foreground' : ''}`}>
                            {player.game3 || '-'}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <span className="font-mono font-bold text-lg">
                            {player.series}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <span className="font-mono text-sm">
                            {player.average}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>


      {/* Event Selection Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Menu className="h-5 w-5" />
              All Active Events
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <EventSection title="Leagues" events={eventsByType.leagues} type="leagues" />
            <EventSection title="Tournaments" events={eventsByType.tournaments} type="tournaments" />
            <EventSection title="Practice Sessions" events={eventsByType.practice} type="practice" />
            <EventSection title="Casual Events" events={eventsByType.casual} type="casual" />
            
            <div className="pt-4 border-t">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => {
                  navigate('/play');
                  setShowModal(false);
                }}
              >
                View All Events
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
};

export default Scoreboard;
