import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ArrowLeft, 
  Save, 
  Trophy, 
  Users, 
  Award,
  CheckCircle,
  Clock,
  AlertTriangle,
  Plus,
  Calculator,
  FileText
} from "lucide-react";
import { 
  WeeklyScoringSheet as WeeklyScoringSheetType,
  TeamMatchup,
  PlayerGameScore,
  WeeklySuperlative,
  WeeklyScoringReport,
  TeamMatchupScoresDto,
  PlayerGameScoreDto,
  WeeklySuperlativeDto
} from "@/services/weeklyScoringService";
import weeklyScoringService from "@/services/weeklyScoringService";
import authService from "@/services/authService";

export const WeeklyScoringSheetPage = () => {
  const { leagueId, weekNumber } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("matchups");
  
  const [scoringSheet, setScoringSheet] = useState<WeeklyScoringSheetType | null>(null);
  const [weeklyReport, setWeeklyReport] = useState<WeeklyScoringReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMatchup, setSelectedMatchup] = useState<TeamMatchup | null>(null);
  const [editingScores, setEditingScores] = useState<TeamMatchupScoresDto | null>(null);

  useEffect(() => {
    loadWeeklyScoringSheet();
  }, [leagueId, weekNumber]);

  const loadWeeklyScoringSheet = async () => {
    if (!leagueId || !weekNumber) return;
    
    try {
      setLoading(true);
      const [sheet, report] = await Promise.all([
        weeklyScoringService.getWeeklyScoringSheet(parseInt(leagueId), parseInt(weekNumber)),
        weeklyScoringService.getWeeklyReport(parseInt(leagueId), parseInt(weekNumber))
      ]);
      
      setScoringSheet(sheet);
      setWeeklyReport(report);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load scoring sheet");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateMatchupScores = async (matchupId: number, scores: TeamMatchupScoresDto) => {
    try {
      await weeklyScoringService.updateTeamMatchupScores(matchupId, scores);
      await loadWeeklyScoringSheet(); // Reload data
      setSelectedMatchup(null);
      setEditingScores(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update scores");
    }
  };

  const handleUpdatePlayerScores = async (matchupId: number, playerScores: PlayerGameScoreDto[]) => {
    try {
      // Update each player's scores
      await Promise.all(
        playerScores.map(score => 
          weeklyScoringService.updatePlayerGameScores(matchupId, score)
        )
      );
      await loadWeeklyScoringSheet(); // Reload data
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update player scores");
    }
  };

  const handleCalculateSuperlatives = async () => {
    if (!scoringSheet) return;
    
    try {
      await weeklyScoringService.calculateWeeklySuperlatives(scoringSheet.id);
      await loadWeeklyScoringSheet(); // Reload data
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to calculate superlatives");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading weekly scoring sheet...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium mb-2">Error Loading Scoring Sheet</h3>
        <p className="text-muted-foreground mb-4">{error}</p>
        <Button onClick={loadWeeklyScoringSheet}>Try Again</Button>
      </div>
    );
  }

  if (!scoringSheet || !weeklyReport) {
    return (
      <div className="text-center py-12">
        <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-medium mb-2">Scoring Sheet Not Found</h3>
        <p className="text-muted-foreground mb-4">
          No scoring sheet found for Week {weekNumber}
        </p>
        <Button onClick={() => navigate(`/league/${leagueId}/scoreboard`)}>
          Back to League
        </Button>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed": return "bg-green-500";
      case "in progress": return "bg-yellow-500";
      case "pending": return "bg-gray-500";
      default: return "bg-gray-500";
    }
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
          <h1 className="text-3xl font-bold">Week {weekNumber} Scoring Sheet</h1>
          <p className="text-muted-foreground">
            {weeklyReport.leagueName} • {new Date(scoringSheet.weekDate).toLocaleDateString()}
          </p>
        </div>
        <Badge className={`${getStatusColor(scoringSheet.status)} text-white`}>
          {scoringSheet.status}
        </Badge>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{weeklyReport.totalMatchups}</p>
                <p className="text-sm text-muted-foreground">Total Matchups</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{weeklyReport.completedMatchups}</p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-yellow-500" />
              <div>
                <p className="text-2xl font-bold">{weeklyReport.pendingMatchups}</p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <div>
                <p className="text-2xl font-bold">{weeklyReport.superlatives.length}</p>
                <p className="text-sm text-muted-foreground">Superlatives</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="matchups">Team Matchups</TabsTrigger>
          <TabsTrigger value="superlatives">Weekly Superlatives</TabsTrigger>
          <TabsTrigger value="report">Full Report</TabsTrigger>
        </TabsList>

        {/* Team Matchups Tab */}
        <TabsContent value="matchups" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Team Matchups</h2>
            <Button onClick={handleCalculateSuperlatives} disabled={weeklyReport.pendingMatchups > 0}>
              <Calculator className="w-4 h-4 mr-2" />
              Calculate Superlatives
            </Button>
          </div>

          <div className="space-y-4">
            {weeklyReport.matchups.map((matchup) => (
              <Card key={matchup.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      {matchup.teamA.name} vs {matchup.teamB.name}
                    </CardTitle>
                    <Badge variant={matchup.status === "Completed" ? "default" : "secondary"}>
                      {matchup.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-6">
                    {/* Team A */}
                    <div className="space-y-3">
                      <h4 className="font-semibold text-blue-600">{matchup.teamA.name}</h4>
                      <div className="grid grid-cols-3 gap-2 text-sm">
                        <div>Game 1: {matchup.teamA.game1Score || "—"}</div>
                        <div>Game 2: {matchup.teamA.game2Score || "—"}</div>
                        <div>Game 3: {matchup.teamA.game3Score || "—"}</div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="font-bold">Total: {matchup.teamA.totalPins}</span>
                        <span className="text-sm text-muted-foreground">
                          {matchup.teamA.wins} wins
                        </span>
                      </div>
                    </div>

                    {/* Team B */}
                    <div className="space-y-3">
                      <h4 className="font-semibold text-red-600">{matchup.teamB.name}</h4>
                      <div className="grid grid-cols-3 gap-2 text-sm">
                        <div>Game 1: {matchup.teamB.game1Score || "—"}</div>
                        <div>Game 2: {matchup.teamB.game2Score || "—"}</div>
                        <div>Game 3: {matchup.teamB.game3Score || "—"}</div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="font-bold">Total: {matchup.teamB.totalPins}</span>
                        <span className="text-sm text-muted-foreground">
                          {matchup.teamB.wins} wins
                        </span>
                      </div>
                    </div>
                  </div>

                  {matchup.matchNotes && (
                    <div className="mt-4 p-3 bg-muted rounded-lg">
                      <p className="text-sm">
                        <span className="font-medium">Notes:</span> {matchup.matchNotes}
                      </p>
                    </div>
                  )}

                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      {matchup.submittedAt && (
                        <>Submitted {new Date(matchup.submittedAt).toLocaleDateString()}</>
                      )}
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        setSelectedMatchup(matchup as any);
                        setEditingScores({
                          teamAId: matchup.teamA.id,
                          teamBId: matchup.teamB.id,
                          teamAGame1Score: matchup.teamA.game1Score,
                          teamAGame2Score: matchup.teamA.game2Score,
                          teamAGame3Score: matchup.teamA.game3Score,
                          teamBGame1Score: matchup.teamB.game1Score,
                          teamBGame2Score: matchup.teamB.game2Score,
                          teamBGame3Score: matchup.teamB.game3Score,
                          matchNotes: matchup.matchNotes,
                          submittedByUserId: authService.currentUser?.id
                        });
                      }}
                    >
                      Edit Scores
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Superlatives Tab */}
        <TabsContent value="superlatives" className="space-y-4">
          <h2 className="text-xl font-semibold">Weekly Superlatives</h2>
          
          {weeklyReport.superlatives.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Award className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Superlatives Yet</h3>
                <p className="text-muted-foreground mb-4">
                  {weeklyReport.pendingMatchups > 0 
                    ? "Complete all matchups to calculate superlatives automatically"
                    : "Click 'Calculate Superlatives' to generate weekly awards"
                  }
                </p>
                {weeklyReport.pendingMatchups === 0 && (
                  <Button onClick={handleCalculateSuperlatives}>
                    <Calculator className="w-4 h-4 mr-2" />
                    Calculate Superlatives
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {weeklyReport.superlatives.map((superlative) => (
                <Card key={superlative.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-amber-500" />
                      {superlative.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium">Category:</span>
                        <span>{superlative.category}</span>
                      </div>
                      {superlative.winnerName && (
                        <div className="flex justify-between">
                          <span className="font-medium">Winner:</span>
                          <span className="text-green-600 font-semibold">
                            {superlative.winnerName}
                          </span>
                        </div>
                      )}
                      {superlative.winningValue && (
                        <div className="flex justify-between">
                          <span className="font-medium">Score:</span>
                          <span className="font-bold">{superlative.winningValue}</span>
                        </div>
                      )}
                      {superlative.description && (
                        <p className="text-sm text-muted-foreground mt-2">
                          {superlative.description}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Full Report Tab */}
        <TabsContent value="report" className="space-y-4">
          <h2 className="text-xl font-semibold">Complete Weekly Report</h2>
          
          <Card>
            <CardHeader>
              <CardTitle>Week {weekNumber} Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">League:</span> {weeklyReport.leagueName}
                  </div>
                  <div>
                    <span className="font-medium">Date:</span> {new Date(weeklyReport.weekDate).toLocaleDateString()}
                  </div>
                  <div>
                    <span className="font-medium">Status:</span> {weeklyReport.status}
                  </div>
                  <div>
                    <span className="font-medium">Completion:</span> {weeklyReport.completedMatchups}/{weeklyReport.totalMatchups}
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-2">Matchup Results</h4>
                  <div className="space-y-2">
                    {weeklyReport.matchups.map((matchup) => (
                      <div key={matchup.id} className="flex justify-between items-center p-2 bg-muted rounded">
                        <span>{matchup.teamA.name} vs {matchup.teamB.name}</span>
                        <div className="flex items-center gap-4">
                          <span className="text-sm">
                            {matchup.teamA.wins} - {matchup.teamB.wins}
                          </span>
                          <Badge variant={matchup.status === "Completed" ? "default" : "secondary"}>
                            {matchup.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {weeklyReport.superlatives.length > 0 && (
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-2">Weekly Superlatives</h4>
                    <div className="space-y-2">
                      {weeklyReport.superlatives.map((superlative) => (
                        <div key={superlative.id} className="flex justify-between items-center p-2 bg-muted rounded">
                          <span>{superlative.title}</span>
                          <div className="flex items-center gap-2">
                            {superlative.winnerName && (
                              <span className="text-green-600 font-medium">
                                {superlative.winnerName}
                              </span>
                            )}
                            {superlative.winningValue && (
                              <span className="font-bold">{superlative.winningValue}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Score Entry Modal */}
      {selectedMatchup && editingScores && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Edit Matchup Scores</CardTitle>
            </CardHeader>
            <CardContent>
              <ScoreEntryForm
                matchup={selectedMatchup}
                initialScores={editingScores}
                onSubmit={(scores) => handleUpdateMatchupScores(selectedMatchup.id, scores)}
                onCancel={() => {
                  setSelectedMatchup(null);
                  setEditingScores(null);
                }}
              />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

// Score Entry Form Component
interface ScoreEntryFormProps {
  matchup: TeamMatchup;
  initialScores: TeamMatchupScoresDto;
  onSubmit: (scores: TeamMatchupScoresDto) => void;
  onCancel: () => void;
}

const ScoreEntryForm = ({ matchup, initialScores, onSubmit, onCancel }: ScoreEntryFormProps) => {
  const [scores, setScores] = useState<TeamMatchupScoresDto>(initialScores);
  const [notes, setNotes] = useState(matchup.matchNotes || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...scores,
      matchNotes: notes
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        {/* Team A Scores */}
        <div className="space-y-4">
          <h3 className="font-semibold text-blue-600">{matchup.teamA.name}</h3>
          {[1, 2, 3].map((game) => (
            <div key={game} className="space-y-2">
              <Label htmlFor={`teamA-game${game}`}>Game {game}</Label>
              <Input
                id={`teamA-game${game}`}
                type="number"
                min="0"
                max="300"
                value={scores[`teamAGame${game}Score` as keyof TeamMatchupScoresDto] || ""}
                onChange={(e) => setScores(prev => ({
                  ...prev,
                  [`teamAGame${game}Score` as keyof TeamMatchupScoresDto]: 
                    e.target.value ? parseInt(e.target.value) : undefined
                }))}
              />
            </div>
          ))}
        </div>

        {/* Team B Scores */}
        <div className="space-y-4">
          <h3 className="font-semibold text-red-600">{matchup.teamB.name}</h3>
          {[1, 2, 3].map((game) => (
            <div key={game} className="space-y-2">
              <Label htmlFor={`teamB-game${game}`}>Game {game}</Label>
              <Input
                id={`teamB-game${game}`}
                type="number"
                min="0"
                max="300"
                value={scores[`teamBGame${game}Score` as keyof TeamMatchupScoresDto] || ""}
                onChange={(e) => setScores(prev => ({
                  ...prev,
                  [`teamBGame${game}Score` as keyof TeamMatchupScoresDto]: 
                    e.target.value ? parseInt(e.target.value) : undefined
                }))}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Match Notes (Optional)</Label>
        <Textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Any additional notes about the match..."
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          <Save className="w-4 h-4 mr-2" />
          Save Scores
        </Button>
      </div>
    </form>
  );
};
