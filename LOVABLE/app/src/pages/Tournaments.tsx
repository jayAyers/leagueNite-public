import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trophy, Calendar, Users, DollarSign, MapPin, Plus, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { TournamentCard } from "@/components/TournamentCard";
import { FlipTournamentCard } from "@/components/FlipTournamentCard";
import { useState } from "react";

export const Tournaments = () => {
  const navigate = useNavigate();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [newTournament, setNewTournament] = useState({
    name: '',
    startDate: '',
    endDate: '',
    teams: 16,
    prizePool: '',
    entryFee: '',
    location: '',
    format: 'Single Elimination',
    description: ''
  });

  const tournaments = [
    {
      id: 1,
      name: "Summer Championship",
      status: "open",
      startDate: "June 15",
      endDate: "July 30",
      teams: 64,
      prizePool: "$75,000",
      entryFee: "$200",
      location: "Championship Arena",
      format: "ABT Format",
      description: "American Bowling Tour style tournament with 6-game qualifier and 5-man stepladder",
      tournamentFormat: "abt",
      rules: {
        rounds: [
          { name: "Qualifier", games: 6, type: "qualifier", cutLine: "top-5" },
          { name: "Stepladder", games: 1, type: "stepladder", participants: 5 }
        ],
        features: ["lane-rotation", "brackets", "entry-fees", "prize-pool"],
        maxPlayers: "Unlimited",
        laneRotation: true
      }
    },
    {
      id: 2,
      name: "Holiday Tournament",
      status: "upcoming",
      startDate: "Dec 1",
      endDate: "Dec 15",
      teams: 16,
      prizePool: "$30,000",
      entryFee: "$150",
      location: "Holiday Lanes",
      format: "Steve's Format",
      description: "Progressive elimination tournament with lane changes and head-to-head matches",
      tournamentFormat: "steves",
      rules: {
        rounds: [
          { name: "Qualifier", games: 8, type: "qualifier", cutLine: "top-16", laneRotation: true },
          { name: "Head-to-Head", games: 1, type: "bracket", participants: 16 },
          { name: "Position Round", games: 1, type: "bracket", participants: 8 },
          { name: "Stepladder", games: 1, type: "stepladder", participants: 5 }
        ],
        features: ["lane-rotation", "progressive-elimination", "brackets", "entry-fees"],
        maxPlayers: "16",
        laneRotation: true
      }
    },
    {
      id: 3,
      name: "Spring Classic",
      status: "completed",
      startDate: "March 1",
      endDate: "March 15",
      teams: 32,
      prizePool: "$40,000",
      entryFee: "$125",
      location: "Spring Arena",
      format: "Dutchman Format",
      description: "Multi-event series with daily and overall winners",
      tournamentFormat: "dutchman",
      rules: {
        rounds: [
          { name: "Singles", games: 3, type: "qualifier" },
          { name: "Doubles", games: 3, type: "qualifier" },
          { name: "Teams", games: 3, type: "qualifier" }
        ],
        features: ["multi-event", "daily-winners", "overall-standings", "flexible-registration"],
        maxPlayers: "32",
        laneRotation: false
      }
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return <Badge className="bg-green-500">Registration Open</Badge>;
      case "upcoming":
        return <Badge variant="secondary">Upcoming</Badge>;
      case "completed":
        return <Badge variant="outline">Completed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const validateTournament = () => {
    const errors: string[] = [];
    
    if (!newTournament.name.trim()) {
      errors.push('Tournament name is required');
    }
    if (!newTournament.startDate) {
      errors.push('Start date is required');
    }
    if (!newTournament.endDate) {
      errors.push('End date is required');
    }
    if (newTournament.startDate && newTournament.endDate) {
      if (new Date(newTournament.startDate) > new Date(newTournament.endDate)) {
        errors.push('End date must be after start date');
      }
    }
    if (!newTournament.location.trim()) {
      errors.push('Location is required');
    }
    if (newTournament.teams < 2) {
      errors.push('Minimum 2 teams required');
    }
    if (newTournament.teams > 128) {
      errors.push('Maximum 128 teams allowed');
    }
    
    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleCreateTournament = () => {
    if (!validateTournament()) return;
    
    // Here you would save to the backend
    console.log('Creating tournament:', newTournament);
    
    // Reset form
    setNewTournament({
      name: '',
      startDate: '',
      endDate: '',
      teams: 16,
      prizePool: '',
      entryFee: '',
      location: '',
      format: 'Single Elimination',
      description: ''
    });
    setValidationErrors([]);
    setShowCreateModal(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold font-space-grotesk text-gradient mb-2">
            Tournaments
          </h1>
          <p className="text-muted-foreground text-lg">
            Compete in professional bowling tournaments and leagues
          </p>
        </div>
        <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
          <DialogTrigger asChild>
            <Button variant="gradient" size="lg" className="font-semibold">
              <Plus className="w-5 h-5 mr-2" />
              Create Tournament
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Tournament</DialogTitle>
              <DialogDescription>
                Set up a new bowling tournament with all the details.
              </DialogDescription>
            </DialogHeader>
            
            {/* Validation Errors */}
            {validationErrors.length > 0 && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-red-600 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-red-800">Please fix the following issues:</p>
                    <ul className="text-sm text-red-700 space-y-1">
                      {validationErrors.map((error, index) => (
                        <li key={index}>• {error}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tournament-name">Tournament Name *</Label>
                  <Input
                    id="tournament-name"
                    placeholder="Spring Championship"
                    value={newTournament.name}
                    onChange={(e) => setNewTournament({ ...newTournament, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tournament-location">Location *</Label>
                  <Input
                    id="tournament-location"
                    placeholder="Main Arena"
                    value={newTournament.location}
                    onChange={(e) => setNewTournament({ ...newTournament, location: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="start-date">Start Date *</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={newTournament.startDate}
                    onChange={(e) => setNewTournament({ ...newTournament, startDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-date">End Date *</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={newTournament.endDate}
                    onChange={(e) => setNewTournament({ ...newTournament, endDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="teams">Number of Teams *</Label>
                  <Input
                    id="teams"
                    type="number"
                    min="2"
                    max="128"
                    value={newTournament.teams}
                    onChange={(e) => setNewTournament({ ...newTournament, teams: parseInt(e.target.value) || 16 })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="format">Tournament Format *</Label>
                  <Select 
                    value={newTournament.format} 
                    onValueChange={(value) => setNewTournament({ ...newTournament, format: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Single Elimination">Single Elimination</SelectItem>
                      <SelectItem value="Double Elimination">Double Elimination</SelectItem>
                      <SelectItem value="Swiss + Playoffs">Swiss + Playoffs</SelectItem>
                      <SelectItem value="Round Robin">Round Robin</SelectItem>
                      <SelectItem value="Group Stage + Knockout">Group Stage + Knockout</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="prize-pool">Prize Pool</Label>
                  <Input
                    id="prize-pool"
                    placeholder="$50,000"
                    value={newTournament.prizePool}
                    onChange={(e) => setNewTournament({ ...newTournament, prizePool: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="entry-fee">Entry Fee</Label>
                  <Input
                    id="entry-fee"
                    placeholder="$150"
                    value={newTournament.entryFee}
                    onChange={(e) => setNewTournament({ ...newTournament, entryFee: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Input
                  id="description"
                  placeholder="Brief description of the tournament"
                  value={newTournament.description}
                  onChange={(e) => setNewTournament({ ...newTournament, description: e.target.value })}
                />
              </div>
            </div>
            
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowCreateModal(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateTournament}>
                Create Tournament
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Tournaments</TabsTrigger>
          <TabsTrigger value="open">Open Registration</TabsTrigger>
          <TabsTrigger value="live">Live</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          <div className="grid gap-6">
            {tournaments.map((tournament, index) => (
              <div key={tournament.id} style={{ animationDelay: `${index * 100}ms` }}>
                <FlipTournamentCard tournament={tournament} />
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="open" className="space-y-6">
          <div className="grid gap-6">
            {tournaments.filter(t => t.status === "open").map((tournament, index) => (
              <div key={tournament.id} style={{ animationDelay: `${index * 100}ms` }}>
                <FlipTournamentCard tournament={tournament} />
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="live" className="space-y-6">
          <div className="text-center py-16 animate-fade-in">
            <div className="w-24 h-24 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-6 shadow-glow">
              <Trophy className="w-12 h-12 text-white" />
            </div>
            <h3 className="text-2xl font-semibold font-space-grotesk mb-3">No Live Tournaments</h3>
            <p className="text-muted-foreground text-lg max-w-md mx-auto">
              Check back later for live tournament action! Get notified when tournaments go live.
            </p>
            <Button variant="outline" className="mt-6 hover-scale">
              Set Notifications
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="completed" className="space-y-6">
          <div className="grid gap-6">
            {tournaments.filter(t => t.status === "completed").map((tournament, index) => (
              <div key={tournament.id} style={{ animationDelay: `${index * 100}ms` }}>
                <FlipTournamentCard tournament={tournament} />
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};