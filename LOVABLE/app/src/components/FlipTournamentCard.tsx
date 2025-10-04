import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Users, DollarSign, MapPin, Trophy, Clock, Target } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Tournament {
  id: number;
  name: string;
  status: string;
  startDate: string;
  endDate: string;
  teams: number;
  prizePool: string;
  entryFee: string;
  location: string;
  format: string;
  description: string;
  tournamentFormat?: string;
  rules?: {
    rounds: Array<{
      name: string;
      games: number;
      type: string;
      cutLine?: string;
      participants?: number;
      laneRotation?: boolean;
    }>;
    features: string[];
    maxPlayers: string;
    laneRotation: boolean;
  };
}

interface FlipTournamentCardProps {
  tournament: Tournament;
  showActions?: boolean;
}

export const FlipTournamentCard = ({ tournament, showActions = true }: FlipTournamentCardProps) => {
  const navigate = useNavigate();
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardWidth, setCardWidth] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Add CSS for 3D flip effect
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .transform-style-preserve-3d {
        transform-style: preserve-3d;
      }
      .backface-hidden {
        backface-visibility: hidden;
      }
      .rotate-y-180 {
        transform: rotateY(180deg);
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  // Calculate card width based on container
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        setCardWidth(containerWidth);
      }
    };
    
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return <Badge className="bg-green-500 text-white animate-bounce-in">Registration Open</Badge>;
      case "upcoming":
        return <Badge className="bg-blue-500 text-white">Upcoming</Badge>;
      case "live":
        return <Badge className="bg-orange-500 text-white animate-pulse">Live</Badge>;
      case "completed":
        return <Badge variant="outline">Completed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getFormatIcon = (format: string) => {
    switch (format) {
      case "ABT Format":
        return "🏆";
      case "Steve's Format":
        return "⚡";
      case "Dutchman Format":
        return "🇳🇱";
      default:
        return "🎳";
    }
  };

  const getActionButtons = () => {
    if (!showActions) return null;

    if (tournament.status === "completed") {
      return (
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => navigate(`/tournament/${tournament.id}`)}
            className="hover-scale"
          >
            View Results
          </Button>
          <Button variant="outline" className="hover-scale">
            Replay
          </Button>
        </div>
      );
    }

    return (
      <div className="flex gap-2">
        <Button 
          variant="outline" 
          onClick={() => navigate(`/tournament/${tournament.id}`)}
          className="hover-scale"
        >
          View Details
        </Button>
        {tournament.status === "open" && (
          <Button 
            variant="gradient" 
            onClick={() => navigate("/register")}
            className="font-semibold"
          >
            Register Now
          </Button>
        )}
      </div>
    );
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-[400px] cursor-pointer"
      onMouseEnter={() => setIsFlipped(true)}
      onMouseLeave={() => setIsFlipped(false)}
    >
      {/* Card Container with 3D Flip Effect */}
      <div className={`relative w-full h-full transition-transform duration-700 transform-style-preserve-3d ${
        isFlipped ? 'rotate-y-180' : ''
      }`}>
        
        {/* Front Side - Tournament Overview */}
        <Card className="absolute inset-0 w-full h-full backface-hidden card-hover shadow-card bg-gradient-card animate-fade-in">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{getFormatIcon(tournament.format)}</span>
                  <CardTitle className="text-xl font-space-grotesk text-gradient">
                    {tournament.name}
                  </CardTitle>
                </div>
                <p className="text-muted-foreground text-sm">{tournament.description}</p>
              </div>
              <div className="ml-4">
                {getStatusBadge(tournament.status)}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="flex items-center gap-2 p-2 rounded-lg bg-league-dark/30">
                <Calendar className="w-4 h-4 text-league-red" />
                <div>
                  <p className="font-medium text-xs">{tournament.startDate}</p>
                  <p className="text-xs text-muted-foreground">Start Date</p>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-league-dark/30">
                <Users className="w-4 h-4 text-blue-500" />
                <div>
                  <p className="font-medium text-xs">{tournament.teams} Teams</p>
                  <p className="text-xs text-muted-foreground">Participants</p>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-league-dark/30">
                <DollarSign className="w-4 h-4 text-green-500" />
                <div>
                  <p className="font-medium text-xs">{tournament.prizePool}</p>
                  <p className="text-xs text-muted-foreground">Prize Pool</p>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-league-dark/30">
                <MapPin className="w-4 h-4 text-orange-500" />
                <div>
                  <p className="font-medium text-xs">{tournament.location}</p>
                  <p className="text-xs text-muted-foreground">Venue</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-2 mb-4">
              <div className="text-sm text-muted-foreground">
                <span className="text-foreground font-medium">Format:</span> {tournament.format}
              </div>
              <div className="text-sm text-muted-foreground">
                <span className="text-foreground font-medium">Entry Fee:</span> {tournament.entryFee}
              </div>
            </div>
            
            <div className="text-xs text-center text-muted-foreground pt-2 border-t">
              Hover to see tournament rules
            </div>
          </CardContent>
        </Card>
        
        {/* Back Side - Rules of Engagement */}
        <Card className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 card-hover shadow-card bg-gradient-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{getFormatIcon(tournament.format)}</span>
                <CardTitle className="text-lg font-space-grotesk text-gradient">
                  Rules of Engagement
                </CardTitle>
              </div>
              <Badge variant="secondary" className="text-xs">
                {tournament.format}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {tournament.rules ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Tournament Structure</div>
                  <div className="space-y-2">
                    {tournament.rules.rounds.map((round, index) => (
                      <div key={index} className="text-xs">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{round.name}</span>
                          <span className="text-muted-foreground">{round.games} games</span>
                        </div>
                        {round.cutLine && (
                          <div className="text-xs text-muted-foreground ml-2">
                            Cut: {round.cutLine}
                          </div>
                        )}
                        {round.laneRotation && (
                          <div className="text-xs text-blue-600 ml-2">
                            Lane rotation enabled
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Key Features</div>
                  <div className="flex flex-wrap gap-1">
                    {tournament.rules.features.map((feature, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {feature.replace('-', ' ')}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <Users className="w-3 h-3" />
                    <span>Max: {tournament.rules.maxPlayers}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="w-3 h-3" />
                    <span>Lanes: {tournament.rules.laneRotation ? 'Rotating' : 'Fixed'}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center text-muted-foreground">
                <Trophy className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No detailed rules available</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
