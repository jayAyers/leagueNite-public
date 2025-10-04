import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useSidebar } from '@/components/ui/sidebar';
import { useTickerSettings } from '@/contexts/TickerSettingsContext';
import { TickerOptions } from '@/components/TickerOptions';
import { MobileSidebarToggle } from '@/components/MobileSidebarToggle';
import { useLayoutColors } from '@/hooks/useLayoutColors';
import { 
  ChevronLeft, 
  ChevronRight, 
  Menu, 
  Play, 
  Pause, 
  Monitor,
  Trophy,
  Target,
  Users,
  Calendar,
  Settings
} from 'lucide-react';

interface Event {
  id: string;
  name: string;
  type: 'league' | 'tournament' | 'casual' | 'practice';
  status: 'live' | 'ended' | 'upcoming';
  currentGame?: string;
  leader?: string;
  score?: string;
}

interface GlobalEventFooterProps {
  events?: Event[];
  className?: string;
}

const getSectionIcon = (type: string) => {
  switch (type) {
    case 'leagues': return <Trophy className="h-4 w-4" />;
    case 'tournaments': return <Target className="h-4 w-4" />;
    case 'practice': return <Users className="h-4 w-4" />;
    case 'casual': return <Calendar className="h-4 w-4" />;
    default: return <Monitor className="h-4 w-4" />;
  }
};

export const GlobalEventFooter: React.FC<GlobalEventFooterProps> = ({ 
  events = [], 
  className = "" 
}) => {
  const navigate = useNavigate();
  const { state, isMobile } = useSidebar();
  const collapsed = state === "collapsed";
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showOptionsModal, setShowOptionsModal] = useState(false);
  const [progress, setProgress] = useState(0);
  
  // Use ticker settings from context
  const { options } = useTickerSettings();
  const { getColorClasses } = useLayoutColors();
  const ribbonRef = useRef<HTMLDivElement>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const rotationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Mock events if none provided
  const scoreboards = events.length > 0 ? events : [
    {
      id: '1',
      name: 'Monday Night League',
      type: 'league' as const,
      status: 'live' as const,
      currentGame: 'Game 3 of 4',
      leader: 'Sarah Johnson',
      score: '245'
    },
    {
      id: '2', 
      name: 'Thursday Tournament',
      type: 'tournament' as const,
      status: 'live' as const,
      currentGame: 'Stepladder Finals',
      leader: 'Mike Chen',
      score: '289'
    },
    {
      id: '3',
      name: 'Weekend Casual',
      type: 'casual' as const,
      status: 'ended' as const,
      currentGame: 'Final Scores',
      leader: 'Alex Rodriguez',
      score: '267'
    }
  ];

  // Auto-rotation logic
  useEffect(() => {
    if (isAutoRotating && scoreboards.length > 1) {
      // Start progress bar
      setProgress(0);
      progressIntervalRef.current = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            return 0;
          }
          return prev + (100 / (options.tickerDuration * 20)); // Dynamic based on duration
        });
      }, 100);

      // Auto-rotate based on configured duration
      rotationIntervalRef.current = setInterval(() => {
        setCurrentIndex(prev => (prev + 1) % scoreboards.length);
      }, options.tickerDuration * 1000);
    } else {
      // Clear intervals when not auto-rotating
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
      if (rotationIntervalRef.current) {
        clearInterval(rotationIntervalRef.current);
        rotationIntervalRef.current = null;
      }
    }

    return () => {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      if (rotationIntervalRef.current) clearInterval(rotationIntervalRef.current);
    };
  }, [isAutoRotating, scoreboards.length, options.tickerDuration]);

  // Reset progress when currentIndex changes (manual selection)
  useEffect(() => {
    if (isAutoRotating) {
      setProgress(0);
    }
  }, [currentIndex, isAutoRotating]);

  const handlePrevious = () => {
    setCurrentIndex(prev => prev === 0 ? scoreboards.length - 1 : prev - 1);
  };

  const handleNext = () => {
    setCurrentIndex(prev => (prev + 1) % scoreboards.length);
  };

  const handleToggleAutoRotate = () => {
    setIsAutoRotating(prev => !prev);
  };

  const handleRibbonSelect = (eventId: string) => {
    const index = scoreboards.findIndex(event => event.id === eventId);
    if (index !== -1) {
      setCurrentIndex(index);
    }
  };

  const handleGoToScoreboard = () => {
    navigate('/scoreboard');
  };

  const handleEventSelect = (eventId: string) => {
    // Navigate to scoreboard and change current event
    const eventIndex = scoreboards.findIndex(event => event.id === eventId);
    if (eventIndex !== -1) {
      setCurrentIndex(eventIndex);
    }
    navigate('/scoreboard');
    setShowModal(false);
  };

  if (scoreboards.length === 0 || !options.showTicker) {
    return null;
  }

  return (
    <>
      <div className={`fixed bottom-0 left-0 right-0 z-40 bg-background border-t border-border shadow-lg ${className}`}>
        <div className={`py-2 ${
          isMobile
            ? 'pl-4' // No sidebar space on mobile
            : collapsed
              ? 'pl-12' // Collapsed sidebar width (3rem = 48px)
              : 'pl-64' // Expanded sidebar width (16rem = 256px)
        }`}>
          <div className="container mx-auto px-4">
            {/* Compact Single Row Layout */}
            <div className="flex items-center justify-between gap-4">
              {/* Event Ticker Section - Made 50% wider */}
              <div className="flex items-center gap-2 flex-1 min-w-0">
                {/* Mobile Sidebar Toggle */}
                <MobileSidebarToggle />
                
                {/* Current Event Display - Wider for future leaderboard */}
                <div className={`flex items-center gap-2 rounded-lg px-4 py-1.5 flex-shrink-0 min-w-0 flex-1 ${getColorClasses('ticker').bg} ${getColorClasses('ticker').text} ${getColorClasses('ticker').border} border`}>
                  <div className="flex items-center gap-2 min-w-0">
                    {getSectionIcon(scoreboards[currentIndex]?.type === 'league' ? 'leagues' : 
                                   scoreboards[currentIndex]?.type === 'tournament' ? 'tournaments' :
                                   scoreboards[currentIndex]?.type === 'practice' ? 'practice' : 'casual')}
                    <button
                      onClick={handleGoToScoreboard}
                      className="font-medium truncate hover:text-primary transition-colors cursor-pointer text-left"
                      style={{ fontSize: `${options.eventFontSize}px` }}
                      title="Go to Scoreboard"
                    >
                      {scoreboards[currentIndex]?.name}
                    </button>
                    <Badge 
                      variant={scoreboards[currentIndex]?.status === 'live' ? 'default' : 'secondary'}
                      className="text-xs px-1.5 py-0.5 flex-shrink-0"
                    >
                      {scoreboards[currentIndex]?.status === 'live' ? 'LIVE' : 'ENDED'}
                    </Badge>
                  </div>
                  
                  {/* Future Leaderboard Space */}
                  <div 
                    className={`hidden md:flex items-center gap-2 ml-4 ${
                      getColorClasses('ticker').bg.includes('accent') 
                        ? 'text-accent-foreground' 
                        : getColorClasses('ticker').bg.includes('primary')
                        ? 'text-primary-foreground'
                        : 'text-muted-foreground'
                    }`}
                    style={{ fontSize: `${options.tickerFontSize}px` }}
                  >
                    <span>Leaderboard:</span>
                    <span>Game 3</span>
                    <span>Sarah Johnson (192)</span>
                    <span className="animate-pulse">•</span>
                    <span>Mike Chen (189)</span>
                  </div>
                </div>

                {/* Event Navigation */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handlePrevious}
                  disabled={scoreboards.length <= 1}
                  className="h-7 w-7 p-0"
                  title="Previous event"
                >
                  <ChevronLeft style={{ width: `${options.iconSize}px`, height: `${options.iconSize}px` }} />
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleNext}
                  disabled={scoreboards.length <= 1}
                  className="h-7 w-7 p-0"
                  title="Next event"
                >
                  <ChevronRight style={{ width: `${options.iconSize}px`, height: `${options.iconSize}px` }} />
                </Button>
              </div>

              {/* Ticker Handlers Section */}
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowModal(true)}
                  className="h-7 px-2"
                  style={{ fontSize: `${options.tickerFontSize}px` }}
                  title="All Events"
                >
                  <Menu style={{ width: `${options.iconSize}px`, height: `${options.iconSize}px` }} className="mr-1" />
                  All
                </Button>

                <Button
                  variant={isAutoRotating ? "default" : "ghost"}
                  size="sm"
                  onClick={handleToggleAutoRotate}
                  className="h-7 px-2"
                  style={{ fontSize: `${options.tickerFontSize}px` }}
                  title={isAutoRotating ? "Pause auto-rotation" : "Start auto-rotation"}
                >
                  {isAutoRotating ? 
                    <Pause style={{ width: `${options.iconSize}px`, height: `${options.iconSize}px` }} /> : 
                    <Play style={{ width: `${options.iconSize}px`, height: `${options.iconSize}px` }} />
                  }
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowOptionsModal(true)}
                  className="h-7 px-2"
                  style={{ fontSize: `${options.tickerFontSize}px` }}
                  title="Ticker Options"
                >
                  <Settings style={{ width: `${options.iconSize}px`, height: `${options.iconSize}px` }} />
                </Button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Progress bar for auto-rotation */}
        {isAutoRotating && (
          <div className={`mt-1 ${
            isMobile
              ? 'pl-4' // No sidebar space on mobile
              : collapsed
                ? 'pl-12' // Collapsed sidebar width (3rem = 48px)
                : 'pl-64' // Expanded sidebar width (16rem = 256px)
          }`}>
            <div className="container mx-auto px-4">
              <div className="w-full bg-muted/50 rounded-full h-0.5">
                <div 
                  className="bg-primary h-0.5 rounded-full transition-all duration-100"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        )}

      </div>

      {/* All Events Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>All Events</DialogTitle>
          </DialogHeader>
          <div className="grid gap-2 max-h-96 overflow-y-auto">
            {scoreboards.map((event, index) => (
              <div
                key={event.id}
                className={`flex items-center justify-between p-2 border rounded-lg hover:bg-muted/50 cursor-pointer ${
                  index === currentIndex ? 'bg-primary/10 border-primary/30' : ''
                }`}
                onClick={() => handleEventSelect(event.id)}
              >
                <div className="flex items-center gap-2">
                  {getSectionIcon(event.type === 'league' ? 'leagues' : 
                                 event.type === 'tournament' ? 'tournaments' :
                                 event.type === 'practice' ? 'practice' : 'casual')}
                  <div>
                    <h3 className="font-medium text-sm">{event.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {event.currentGame} • {event.leader}: {event.score}
                    </p>
                  </div>
                </div>
                <Badge 
                  variant={event.status === 'live' ? 'default' : 'secondary'}
                  className="text-xs"
                >
                  {event.status === 'live' ? 'LIVE' : 'ENDED'}
                </Badge>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Ticker Options Modal */}
      <Dialog open={showOptionsModal} onOpenChange={setShowOptionsModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Ticker Options</DialogTitle>
          </DialogHeader>
          <TickerOptions showResetButton={true} />
        </DialogContent>
      </Dialog>
    </>
  );
};
