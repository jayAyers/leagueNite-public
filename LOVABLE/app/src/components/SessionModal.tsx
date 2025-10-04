import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { 
  Users, 
  Globe, 
  User, 
  Home, 
  Play, 
  Settings, 
  Clock,
  Trophy,
  Target,
  Zap,
  ChevronLeft,
  ChevronRight,
  UserPlus
} from "lucide-react";

interface SessionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type SessionStep = 'mode' | 'type' | 'players' | 'settings' | 'confirm';

interface SessionConfig {
  mode: string;
  sessionType: 'solo' | 'local' | 'online';
  playerCount: number;
  players: string[];
  frames: number;
  location: string;
}

export const SessionModal = ({ open, onOpenChange }: SessionModalProps) => {
  const [currentStep, setCurrentStep] = useState<SessionStep>('mode');
  const [config, setConfig] = useState<SessionConfig>({
    mode: '',
    sessionType: 'solo',
    playerCount: 1,
    players: ['You'],
    frames: 10,
    location: 'Lane 1'
  });

  const bowlingModes = [
    { id: 'standard', name: 'Standard Bowling', description: '10 frames, traditional scoring', icon: Target },
    { id: 'speed', name: 'Speed Bowling', description: 'Fast-paced, timed frames', icon: Zap },
    { id: 'tournament', name: 'Tournament Style', description: 'Official tournament rules', icon: Trophy },
    { id: 'practice', name: 'Practice Mode', description: 'Casual practice session', icon: Play }
  ];

  const unfinishedSessions = [
    { id: '1', mode: 'Standard Bowling', players: ['You', 'Mike'], frame: 7, date: '2 hours ago', category: 'League', league: 'Sunday Night League' },
    { id: '2', mode: 'Speed Bowling', players: ['You'], frame: 4, date: '1 day ago', category: 'Pick-up', league: null },
    { id: '3', mode: 'Tournament Style', players: ['You', 'Sarah', 'Alex'], frame: 5, date: '3 days ago', category: 'Tournament', league: 'Winter Championship' },
    { id: '4', mode: 'Practice Mode', players: ['You'], frame: 8, date: '1 week ago', category: 'Pick-up', league: null }
  ];

  const [sessionFilter, setSessionFilter] = useState<'all' | 'pick-up' | 'league' | 'tournament'>('all');

  const steps: SessionStep[] = ['mode', 'type', 'players', 'settings', 'confirm'];
  const currentStepIndex = steps.indexOf(currentStep);

  const nextStep = () => {
    const nextIndex = Math.min(currentStepIndex + 1, steps.length - 1);
    setCurrentStep(steps[nextIndex]);
  };

  const prevStep = () => {
    const prevIndex = Math.max(currentStepIndex - 1, 0);
    setCurrentStep(steps[prevIndex]);
  };

  const canProceed = () => {
    switch (currentStep) {
      case 'mode': return config.mode !== '';
      case 'type': return true;
      case 'players': return config.players.length > 0;
      case 'settings': return config.frames > 0;
      default: return true;
    }
  };

  const startSession = () => {
    console.log('Starting session with config:', config);
    onOpenChange(false);
    // Navigate to sessions page to see the new session
    window.location.href = "/sessions";
  };

  const resumeSession = (sessionId: string) => {
    console.log('Resuming session:', sessionId);
    onOpenChange(false);
    // Navigate to the game session
    window.location.href = `/session/${sessionId}`;
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 'mode':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Choose Game Mode</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bowlingModes.map((mode) => {
                  const Icon = mode.icon;
                  return (
                    <Card 
                      key={mode.id}
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        config.mode === mode.id ? 'ring-2 ring-primary bg-primary/5' : ''
                      }`}
                      onClick={() => setConfig(prev => ({ ...prev, mode: mode.id }))}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-center gap-3">
                          <Icon className="w-6 h-6 text-primary" />
                          <CardTitle className="text-base">{mode.name}</CardTitle>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <p className="text-sm text-muted-foreground">{mode.description}</p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>

            {unfinishedSessions.length > 0 && (
              <div>
                <Separator className="my-6" />
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Continue Session</h3>
                  <Select value={sessionFilter} onValueChange={(value: 'all' | 'pick-up' | 'league' | 'tournament') => setSessionFilter(value)}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Sessions</SelectItem>
                      <SelectItem value="pick-up">Pick-up</SelectItem>
                      <SelectItem value="league">League</SelectItem>
                      <SelectItem value="tournament">Tournament</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-3">
                  {unfinishedSessions
                    .filter(session => sessionFilter === 'all' || session.category.toLowerCase() === sessionFilter)
                    .map((session) => (
                    <Card key={session.id} className="cursor-pointer hover:shadow-md transition-all">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Clock className="w-5 h-5 text-muted-foreground" />
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-medium">{session.mode}</p>
                                <Badge variant="outline" className="text-xs">
                                  {session.category}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {session.players.join(', ')} • Frame {session.frame}/10 • {session.date}
                              </p>
                              {session.league && (
                                <p className="text-xs text-muted-foreground">
                                  {session.league}
                                </p>
                              )}
                            </div>
                          </div>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => resumeSession(session.id)}
                          >
                            Resume
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'type':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Session Type</h3>
            <RadioGroup 
              value={config.sessionType} 
              onValueChange={(value: 'solo' | 'local' | 'online') => 
                setConfig(prev => ({ ...prev, sessionType: value }))
              }
            >
              <div className="space-y-4">
                <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                  <RadioGroupItem value="solo" id="solo" />
                  <User className="w-5 h-5 text-muted-foreground" />
                  <div className="flex-1">
                    <Label htmlFor="solo" className="font-medium cursor-pointer">Solo Session</Label>
                    <p className="text-sm text-muted-foreground">Play by yourself</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                  <RadioGroupItem value="local" id="local" />
                  <Home className="w-5 h-5 text-muted-foreground" />
                  <div className="flex-1">
                    <Label htmlFor="local" className="font-medium cursor-pointer">Local Multiplayer</Label>
                    <p className="text-sm text-muted-foreground">Play with friends in the same location</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                  <RadioGroupItem value="online" id="online" />
                  <Globe className="w-5 h-5 text-muted-foreground" />
                  <div className="flex-1">
                    <Label htmlFor="online" className="font-medium cursor-pointer">Online Session</Label>
                    <p className="text-sm text-muted-foreground">Invite players or join public games</p>
                  </div>
                </div>
              </div>
            </RadioGroup>
          </div>
        );

      case 'players':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Players</h3>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="playerCount">Number of Players</Label>
                <Select 
                  value={config.playerCount.toString()} 
                  onValueChange={(value) => {
                    const count = parseInt(value);
                    setConfig(prev => ({
                      ...prev,
                      playerCount: count,
                      players: count === 1 ? ['You'] : Array(count).fill('').map((_, i) => i === 0 ? 'You' : `Player ${i + 1}`)
                    }));
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 Player</SelectItem>
                    <SelectItem value="2">2 Players</SelectItem>
                    <SelectItem value="3">3 Players</SelectItem>
                    <SelectItem value="4">4 Players</SelectItem>
                    <SelectItem value="5">5 Players</SelectItem>
                    <SelectItem value="6">6 Players</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                {config.players.map((player, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                    <Input
                      placeholder={`Player ${index + 1} name`}
                      value={player}
                      onChange={(e) => {
                        const newPlayers = [...config.players];
                        newPlayers[index] = e.target.value;
                        setConfig(prev => ({ ...prev, players: newPlayers }));
                      }}
                    />
                    {config.sessionType === 'online' && index > 0 && (
                      <Button variant="outline" size="sm">
                        <UserPlus className="w-4 h-4 mr-1" />
                        Invite
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Game Settings</h3>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="frames">Number of Frames</Label>
                <Select 
                  value={config.frames.toString()} 
                  onValueChange={(value) => setConfig(prev => ({ ...prev, frames: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 Frames (Quick Game)</SelectItem>
                    <SelectItem value="10">10 Frames (Standard)</SelectItem>
                    <SelectItem value="15">15 Frames (Extended)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="location">Lane/Location</Label>
                <Select 
                  value={config.location} 
                  onValueChange={(value) => setConfig(prev => ({ ...prev, location: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Lane 1">Lane 1</SelectItem>
                    <SelectItem value="Lane 2">Lane 2</SelectItem>
                    <SelectItem value="Lane 3">Lane 3</SelectItem>
                    <SelectItem value="Lane 4">Lane 4</SelectItem>
                    <SelectItem value="Virtual">Virtual Lane</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 'confirm':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Confirm Session</h3>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Session Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Mode:</span>
                  <span className="font-medium">
                    {bowlingModes.find(m => m.id === config.mode)?.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type:</span>
                  <Badge variant="secondary" className="capitalize">
                    {config.sessionType}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Players:</span>
                  <span className="font-medium">{config.playerCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Frames:</span>
                  <span className="font-medium">{config.frames}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Location:</span>
                  <span className="font-medium">{config.location}</span>
                </div>
                
                <Separator className="my-3" />
                
                <div>
                  <span className="text-muted-foreground text-sm">Player List:</span>
                  <div className="mt-2 space-y-1">
                    {config.players.map((player, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs">
                          {index + 1}
                        </div>
                        <span className="text-sm font-medium">{player || `Player ${index + 1}`}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 'mode': return 'Game Mode';
      case 'type': return 'Session Type';
      case 'players': return 'Players';
      case 'settings': return 'Settings';
      case 'confirm': return 'Confirmation';
      default: return '';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
        {/* Pinned Header */}
        <DialogHeader className="shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <Play className="w-5 h-5" />
            Session Setup - {getStepTitle()}
          </DialogTitle>
        </DialogHeader>

        {/* Progress indicator */}
        <div className="flex justify-between items-center mb-6 shrink-0">
          {steps.map((step, index) => (
            <div key={step} className="flex items-center">
              <div 
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                  index <= currentStepIndex 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {index + 1}
              </div>
              {index < steps.length - 1 && (
                <div 
                  className={`w-12 h-0.5 mx-2 transition-colors ${
                    index < currentStepIndex ? 'bg-primary' : 'bg-muted'
                  }`} 
                />
              )}
            </div>
          ))}
        </div>

        {/* Scrollable Step content */}
        <div className="flex-1 overflow-y-auto min-h-[300px]">
          {renderStepContent()}
        </div>

        {/* Pinned Footer */}
        <div className="flex justify-between pt-6 border-t shrink-0">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={currentStepIndex === 0}
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </Button>

          {currentStep === 'confirm' ? (
            <Button onClick={startSession} className="bg-gradient-primary">
              <Play className="w-4 h-4 mr-2" />
              Start Session
            </Button>
          ) : (
            <Button
              onClick={nextStep}
              disabled={!canProceed()}
            >
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};