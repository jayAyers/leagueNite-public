import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft, 
  Trophy, 
  Users, 
  Calendar, 
  MapPin, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Plus,
  FileText
} from "lucide-react";
import { 
  getLeagueById, 
  calculateStandings, 
  getWeeklySession, 
  getMissingScores,
  getTeamById 
} from "@/data/leagueData";

export const LeagueScoreboard = () => {
  const { leagueId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("standings");
  
  const league = getLeagueById(leagueId!);
  const standings = calculateStandings(leagueId!);
  const weeklySession = getWeeklySession(leagueId!, league?.currentWeek || 1);
  const missingScores = getMissingScores(leagueId!, league?.currentWeek || 1);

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

  const getPositionColor = (position: number) => {
    if (position === 1) return "bg-yellow-500";
    if (position === 2) return "bg-gray-400";
    if (position === 3) return "bg-amber-600";
    return "bg-muted";
  };

  const getMatchupStatus = (matchup: any) => {
    const hasScores = matchup.teamAScores.some((score: number) => score > 0) || 
                     matchup.teamBScores.some((score: number) => score > 0);
    
    if (hasScores) {
      return { status: "completed", icon: CheckCircle, color: "text-green-600" };
    }
    return { status: "pending", icon: Clock, color: "text-yellow-600" };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{league.name}</h1>
          <p className="text-muted-foreground">
            {league.season} • {league.alley} • {league.dayOfWeek}s {league.startTime}
          </p>
        </div>
                 <div className="flex gap-2">
           <Button onClick={() => navigate(`/league/${leagueId}/session`)}>
             <Plus className="w-4 h-4 mr-2" />
             Enter Scores
           </Button>
           <Button 
             variant="outline" 
             onClick={() => navigate(`/league/${leagueId}/week/${league?.currentWeek}/scoring-sheet`)}
           >
             <FileText className="w-4 h-4 mr-2" />
             Weekly Sheet
           </Button>
         </div>
      </div>

      {/* League Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{league.teams.length}</p>
                <p className="text-sm text-muted-foreground">Teams</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">Week {league.currentWeek}</p>
                <p className="text-sm text-muted-foreground">of {league.totalWeeks}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{missingScores.length}</p>
                <p className="text-sm text-muted-foreground">Missing Scores</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{Math.round((league.currentWeek / league.totalWeeks) * 100)}%</p>
                <p className="text-sm text-muted-foreground">Complete</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="standings">Standings</TabsTrigger>
          <TabsTrigger value="matchups">This Week's Matchups</TabsTrigger>
        </TabsList>

        {/* Standings Tab */}
        <TabsContent value="standings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Current Standings</CardTitle>
              <p className="text-sm text-muted-foreground">
                Updated after each week's scores are submitted
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {standings.map((standing) => (
                  <div 
                    key={standing.teamId}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-full ${getPositionColor(standing.position)} text-white flex items-center justify-center font-bold text-sm`}>
                        {standing.position}
                      </div>
                      <div>
                        <h3 className="font-semibold">{standing.teamName}</h3>
                        <p className="text-sm text-muted-foreground">
                          {standing.gamesPlayed} games played
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-lg">
                        {standing.wins}-{standing.losses}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {standing.averageScore.toFixed(1)} avg
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Matchups Tab */}
        <TabsContent value="matchups" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Week {league.currentWeek} Matchups</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {missingScores.length > 0 ? (
                      <span className="text-yellow-600">
                        {missingScores.length} matchup{missingScores.length > 1 ? 's' : ''} still need scores
                      </span>
                    ) : (
                      "All scores submitted for this week"
                    )}
                  </p>
                </div>
                <Badge variant={missingScores.length > 0 ? "destructive" : "default"}>
                  {missingScores.length > 0 ? "Incomplete" : "Complete"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {weeklySession ? (
                <div className="space-y-4">
                  {weeklySession.matchups.map((matchup) => {
                    const teamA = getTeamById(matchup.teamA);
                    const teamB = getTeamById(matchup.teamB);
                    const status = getMatchupStatus(matchup);
                    const StatusIcon = status.icon;

                    return (
                      <div 
                        key={matchup.id}
                        className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <StatusIcon className={`w-4 h-4 ${status.color}`} />
                            <span className="text-sm font-medium">
                              {status.status === "completed" ? "Completed" : "Pending"}
                            </span>
                          </div>
                          {matchup.submittedAt && (
                            <span className="text-xs text-muted-foreground">
                              Submitted {new Date(matchup.submittedAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          {/* Team A */}
                          <div className="text-center">
                            <h4 className="font-semibold mb-2">{teamA?.name}</h4>
                            <div className="space-y-1">
                              {matchup.teamAScores.map((score: number, index: number) => (
                                <div key={index} className="text-sm">
                                  Game {index + 1}: {score > 0 ? score : "—"}
                                </div>
                              ))}
                            </div>
                            <div className="mt-2 font-bold text-lg">
                              {matchup.teamAWins} wins
                            </div>
                          </div>

                          {/* VS */}
                          <div className="flex items-center justify-center">
                            <div className="text-center">
                              <div className="text-2xl font-bold text-muted-foreground">VS</div>
                              <div className="text-sm text-muted-foreground mt-1">
                                Total: {matchup.teamAWins + matchup.teamBWins} games
                              </div>
                            </div>
                          </div>

                          {/* Team B */}
                          <div className="text-center">
                            <h4 className="font-semibold mb-2">{teamB?.name}</h4>
                            <div className="space-y-1">
                              {matchup.teamBScores.map((score: number, index: number) => (
                                <div key={index} className="text-sm">
                                  Game {index + 1}: {score > 0 ? score : "—"}
                                </div>
                              ))}
                            </div>
                            <div className="mt-2 font-bold text-lg">
                              {matchup.teamBWins} wins
                            </div>
                          </div>
                        </div>

                        {matchup.notes && (
                          <div className="mt-3 p-2 bg-muted rounded text-sm">
                            <span className="font-medium">Notes:</span> {matchup.notes}
                          </div>
                        )}

                        {status.status === "pending" && (
                          <div className="mt-3">
                            <Button 
                              className="w-full"
                              onClick={() => navigate(`/league/${leagueId}/session/${matchup.id}`)}
                            >
                              Enter Scores
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No matchups scheduled</h3>
                  <p className="text-muted-foreground">
                    Weekly matchups will appear here once scheduled
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
