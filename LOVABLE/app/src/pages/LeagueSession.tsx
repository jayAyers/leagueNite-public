import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ArrowLeft, 
  Save, 
  Users, 
  Trophy,
  AlertTriangle,
  CheckCircle
} from "lucide-react";
import { 
  getLeagueById, 
  getWeeklySession, 
  getTeamById,
  getMissingScores 
} from "@/data/leagueData";

interface ScoreEntry {
  teamAScores: number[];
  teamBScores: number[];
  teamAWins: number;
  teamBWins: number;
  notes: string;
}

export const LeagueSession = () => {
  const { leagueId, matchupId } = useParams();
  const navigate = useNavigate();
  
  const league = getLeagueById(leagueId!);
  const weeklySession = getWeeklySession(leagueId!, league?.currentWeek || 1);
  const missingScores = getMissingScores(leagueId!, league?.currentWeek || 1);
  
  const [selectedMatchup, setSelectedMatchup] = useState(matchupId || "");
  const [scoreEntry, setScoreEntry] = useState<ScoreEntry>({
    teamAScores: [0, 0, 0],
    teamBScores: [0, 0, 0],
    teamAWins: 0,
    teamBWins: 0,
    notes: ""
  });
  const [submittedBy, setSubmittedBy] = useState("player"); // player, team-leader, secretary

  if (!league) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium mb-2">League not found</h3>
        <Button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </Button>
      </div>
    );
  }

  const currentMatchup = weeklySession?.matchups.find(m => m.id === selectedMatchup);
  const teamA = currentMatchup ? getTeamById(currentMatchup.teamA) : null;
  const teamB = currentMatchup ? getTeamById(currentMatchup.teamB) : null;

  const updateScore = (team: 'A' | 'B', gameIndex: number, score: number) => {
    const newScores = team === 'A' 
      ? [...scoreEntry.teamAScores]
      : [...scoreEntry.teamBScores];
    
    newScores[gameIndex] = Math.max(0, Math.min(300, score));
    
    setScoreEntry(prev => ({
      ...prev,
      [team === 'A' ? 'teamAScores' : 'teamBScores']: newScores
    }));
  };

  const calculateWins = () => {
    let teamAWins = 0;
    let teamBWins = 0;
    
    for (let i = 0; i < 3; i++) {
      if (scoreEntry.teamAScores[i] > scoreEntry.teamBScores[i]) {
        teamAWins++;
      } else if (scoreEntry.teamBScores[i] > scoreEntry.teamAScores[i]) {
        teamBWins++;
      }
    }
    
    setScoreEntry(prev => ({
      ...prev,
      teamAWins,
      teamBWins
    }));
  };

  const validateScores = () => {
    const hasTeamAScores = scoreEntry.teamAScores.some(score => score > 0);
    const hasTeamBScores = scoreEntry.teamBScores.some(score => score > 0);
    
    if (!hasTeamAScores && !hasTeamBScores) {
      return "Please enter at least one team's scores";
    }
    
    for (let i = 0; i < 3; i++) {
      if (scoreEntry.teamAScores[i] > 0 && scoreEntry.teamBScores[i] > 0) {
        if (scoreEntry.teamAScores[i] === scoreEntry.teamBScores[i]) {
          return "Ties are not allowed in bowling. Please adjust scores.";
        }
      }
    }
    
    return null;
  };

  const handleSubmit = () => {
    const validationError = validateScores();
    if (validationError) {
      alert(validationError);
      return;
    }

    calculateWins();
    
    // Here you would save to your backend/state management
    console.log("Submitting scores:", {
      matchupId: selectedMatchup,
      scores: scoreEntry,
      submittedBy,
      submittedAt: new Date().toISOString()
    });

    // Navigate back to league scoreboard
    navigate(`/league/${leagueId}/scoreboard`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => navigate(`/league/${leagueId}/scoreboard`)}
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">Enter Scores</h1>
          <p className="text-muted-foreground">
            {league.name} • Week {league.currentWeek}
          </p>
        </div>
      </div>

      {/* Matchup Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Matchup</CardTitle>
          <p className="text-sm text-muted-foreground">
            Choose which teams played this week
          </p>
        </CardHeader>
        <CardContent>
          <Select value={selectedMatchup} onValueChange={setSelectedMatchup}>
            <SelectTrigger>
              <SelectValue placeholder="Select a matchup" />
            </SelectTrigger>
            <SelectContent>
              {weeklySession?.matchups.map((matchup) => {
                const teamA = getTeamById(matchup.teamA);
                const teamB = getTeamById(matchup.teamB);
                const hasScores = matchup.teamAScores.some(score => score > 0) || 
                                 matchup.teamBScores.some(score => score > 0);
                
                return (
                  <SelectItem key={matchup.id} value={matchup.id}>
                    <div className="flex items-center gap-2">
                      <span>{teamA?.name} vs {teamB?.name}</span>
                      {hasScores && <CheckCircle className="w-4 h-4 text-green-600" />}
                    </div>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Score Entry */}
      {currentMatchup && teamA && teamB && (
        <Card>
          <CardHeader>
            <CardTitle>Score Entry</CardTitle>
            <p className="text-sm text-muted-foreground">
              Enter the 3-game scores for each team
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Teams Display */}
            <div className="grid grid-cols-2 gap-6">
              <div className="text-center">
                <h3 className="font-semibold text-lg mb-2">{teamA.name}</h3>
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Users className="w-4 h-4" />
                  <span>{teamA.players.length} players</span>
                </div>
              </div>
              <div className="text-center">
                <h3 className="font-semibold text-lg mb-2">{teamB.name}</h3>
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Users className="w-4 h-4" />
                  <span>{teamB.players.length} players</span>
                </div>
              </div>
            </div>

            {/* Score Inputs */}
            <div className="space-y-4">
              {[0, 1, 2].map((gameIndex) => (
                <div key={gameIndex} className="grid grid-cols-3 gap-4 items-center">
                  <div className="text-center">
                    <Label htmlFor={`teamA-game${gameIndex}`} className="text-sm font-medium">
                      Game {gameIndex + 1}
                    </Label>
                    <Input
                      id={`teamA-game${gameIndex}`}
                      type="number"
                      min="0"
                      max="300"
                      value={scoreEntry.teamAScores[gameIndex]}
                      onChange={(e) => updateScore('A', gameIndex, parseInt(e.target.value) || 0)}
                      className="text-center font-bold text-lg"
                    />
                  </div>
                  <div className="text-center">
                    <span className="text-2xl font-bold text-muted-foreground">VS</span>
                  </div>
                  <div className="text-center">
                    <Label htmlFor={`teamB-game${gameIndex}`} className="text-sm font-medium">
                      Game {gameIndex + 1}
                    </Label>
                    <Input
                      id={`teamB-game${gameIndex}`}
                      type="number"
                      min="0"
                      max="300"
                      value={scoreEntry.teamBScores[gameIndex]}
                      onChange={(e) => updateScore('B', gameIndex, parseInt(e.target.value) || 0)}
                      className="text-center font-bold text-lg"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Win/Loss Summary */}
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{scoreEntry.teamAWins}</div>
                <div className="text-sm text-muted-foreground">{teamA.name} Wins</div>
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-muted-foreground">
                  {scoreEntry.teamAWins + scoreEntry.teamBWins}
                </div>
                <div className="text-sm text-muted-foreground">Total Games</div>
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-red-600">{scoreEntry.teamBWins}</div>
                <div className="text-sm text-muted-foreground">{teamB.name} Wins</div>
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Any additional notes about the match..."
                value={scoreEntry.notes}
                onChange={(e) => setScoreEntry(prev => ({ ...prev, notes: e.target.value }))}
                rows={3}
              />
            </div>

            {/* Submission Type */}
            <div className="space-y-2">
              <Label>Submitted by</Label>
              <Select value={submittedBy} onValueChange={setSubmittedBy}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="player">Player</SelectItem>
                  <SelectItem value="team-leader">Team Leader</SelectItem>
                  <SelectItem value="secretary">League Secretary</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Validation Warning */}
            {validateScores() && (
              <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-yellow-600" />
                <span className="text-sm text-yellow-800">{validateScores()}</span>
              </div>
            )}

            {/* Submit Button */}
            <Button 
              onClick={handleSubmit}
              className="w-full"
              disabled={!!validateScores()}
            >
              <Save className="w-4 h-4 mr-2" />
              Submit Scores
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Missing Scores Alert */}
      {missingScores.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              Missing Scores
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              The following matchups still need scores entered:
            </p>
            <div className="space-y-2">
              {missingScores.map((matchup) => {
                const teamA = getTeamById(matchup.teamA);
                const teamB = getTeamById(matchup.teamB);
                
                return (
                  <div key={matchup.id} className="flex items-center justify-between p-2 bg-muted rounded">
                    <span className="text-sm">
                      {teamA?.name} vs {teamB?.name}
                    </span>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setSelectedMatchup(matchup.id)}
                    >
                      Enter Scores
                    </Button>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
