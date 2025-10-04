import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Trophy, Users, Shield, Plus, ArrowRight, ArrowLeft } from "lucide-react";
import { getUserTeams, mockTeams, getUserById, type Team, type User } from "@/data/mockData";

interface TeamSelectorProps {
  user: User;
  selectedTeam: Team | null;
  onTeamSelected: (team: Team | null) => void;
  onCreateNew: () => void;
  onNext: () => void;
  onPrev: () => void;
}

export const TeamSelector = ({ user, selectedTeam, onTeamSelected, onCreateNew, onNext, onPrev }: TeamSelectorProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const userTeams = getUserTeams(user.id);
  const allTeams = mockTeams.filter(team => team.members.includes(user.id));

  const handleTeamSelect = (teamId: string) => {
    const team = mockTeams.find(t => t.id === teamId);
    onTeamSelected(team || null);
    setIsExpanded(false);
  };

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-2xl">
          <div className="w-10 h-10 rounded-full bg-gradient-gold flex items-center justify-center">
            <Trophy className="w-5 h-5 text-foreground" />
          </div>
          Team Selection
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Selection */}
        {selectedTeam ? (
          <div className="p-4 bg-gradient-primary/10 rounded-lg border border-primary/20">
            <div className="flex items-center justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Avatar className="w-12 h-12">
                    <AvatarFallback className="bg-gradient-primary text-primary-foreground text-lg">
                      {selectedTeam.name[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold text-lg">{selectedTeam.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      Captain: {selectedTeam.captain}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="text-xs">
                        Squad {selectedTeam.squadNumber}
                      </Badge>
                      {selectedTeam.militaryBackground && (
                        <Badge variant="outline" className="text-xs border-military-green text-military-green">
                          <Shield className="w-3 h-3 mr-1" />
                          Military
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Team Members */}
                <Dialog>
                  <DialogTrigger asChild>
                    <div className="space-y-2 cursor-pointer hover:bg-muted/20 rounded-md p-2 transition-colors">
                      <p className="text-sm font-medium">Team Members:</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedTeam.members.map(memberId => {
                          const member = getUserById(memberId);
                          if (!member) return null;
                          
                          return (
                            <div key={memberId} className="flex items-center gap-1 px-2 py-1 bg-background rounded-full border">
                              <Avatar className="w-5 h-5">
                                <AvatarFallback className="text-xs bg-muted">
                                  {member.avatar || member.firstName[0]}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-xs">{member.firstName} {member.lastName}</span>
                              {member.id === user.id && (
                                <Badge variant="secondary" className="text-xs ml-1">You</Badge>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Team {selectedTeam.name} Members</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-3">
                      {selectedTeam.members.map(memberId => {
                        const member = getUserById(memberId);
                        if (!member) return null;
                        
                        return (
                          <div key={memberId} className="flex items-center gap-3 p-3 rounded-lg border bg-card">
                            <Avatar className="w-10 h-10">
                              <AvatarFallback className="bg-primary/20 text-primary">
                                {member.avatar || member.firstName[0]}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <h4 className="font-medium">{member.firstName} {member.lastName}</h4>
                              <p className="text-sm text-muted-foreground">{member.email}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="secondary" className="text-xs">
                                  {member.city}, {member.state}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  USBC: {member.usbcCard}
                                </Badge>
                                {member.id === user.id && (
                                  <Badge variant="default" className="text-xs">You</Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </DialogContent>
                </Dialog>

                {/* Alternate Squads */}
                {selectedTeam.alternateSquads.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-1">Alternate Squads:</p>
                    <div className="flex gap-1">
                      {selectedTeam.alternateSquads.map(squad => (
                        <Badge key={squad} variant="outline" className="text-xs">
                          {squad}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <Button
                variant="outline"
                onClick={() => setIsExpanded(!isExpanded)}
                className="hover:scale-105 transition-transform duration-200"
              >
                Change Team
              </Button>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-muted/20 rounded-lg border border-dashed border-muted-foreground/30">
            <p className="text-center text-muted-foreground">No team selected</p>
          </div>
        )}

        {/* Team Selection */}
        {(!selectedTeam || isExpanded) && (
          <div className="space-y-4 animate-fade-in">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold">Your Teams</h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onCreateNew}
                  className="hover:scale-105 transition-transform duration-200"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create New
                </Button>
              </div>

              {userTeams.length > 0 ? (
                <div className="space-y-2">
                  {userTeams.map(team => {
                    const isCaptain = team.captainId === user.id;
                    
                    return (
                      <div
                        key={team.id}
                        className="p-3 rounded-lg border cursor-pointer transition-all duration-200 hover:bg-muted/40 hover:shadow-md"
                        onClick={() => handleTeamSelect(team.id)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Avatar className="w-10 h-10">
                              <AvatarFallback className="bg-gradient-gold text-foreground">
                                {team.name[0]}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <h4 className="font-medium">{team.name}</h4>
                              <p className="text-sm text-muted-foreground">
                                Captain: {team.captain}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="secondary" className="text-xs">
                                  Squad {team.squadNumber}
                                </Badge>
                                {team.militaryBackground && (
                                  <Badge variant="outline" className="text-xs border-military-green text-military-green">
                                    <Shield className="w-3 h-3 mr-1" />
                                    Military
                                  </Badge>
                                )}
                                {isCaptain && (
                                  <Badge variant="default" className="text-xs">
                                    Captain
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <div className="flex -space-x-2">
                              {team.members.slice(0, 3).map(memberId => {
                                const member = getUserById(memberId);
                                if (!member) return null;
                                
                                return (
                                  <Avatar key={memberId} className="w-6 h-6 border-2 border-background">
                                    <AvatarFallback className="text-xs bg-muted">
                                      {member.avatar || member.firstName[0]}
                                    </AvatarFallback>
                                  </Avatar>
                                );
                              })}
                              {team.members.length > 3 && (
                                <div className="w-6 h-6 rounded-full bg-muted border-2 border-background flex items-center justify-center">
                                  <span className="text-xs font-medium">+{team.members.length - 3}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-6 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>You're not part of any teams yet</p>
                  <p className="text-sm">Create a new team to get started</p>
                </div>
              )}
            </div>

            {/* Or skip team selection */}
            <div className="pt-4 border-t">
              <Button
                variant="ghost"
                onClick={() => onTeamSelected(null)}
                className="w-full hover:bg-muted/40"
              >
                Continue without a team (Individual Registration)
              </Button>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between pt-6 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={onPrev}
            className="hover:scale-105 transition-transform duration-200"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          {selectedTeam && (
            <Button 
              onClick={onNext} 
              className="bg-gradient-primary hover:scale-105 transition-transform duration-200 shadow-glow"
            >
              Continue with {selectedTeam.name}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};