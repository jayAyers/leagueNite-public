import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Trophy, 
  Calendar, 
  MapPin, 
  Users, 
  AlertTriangle, 
  ArrowRight,
  Plus,
  Clock
} from "lucide-react";
import { mockLeagues, getWeeklySession, getMissingScores, calculateStandings } from "@/data/leagueData";
import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { useAuth } from "@/contexts/AuthContext";
import { AccessDenied } from "@/components/auth/AccessDenied";

export const Dashboard = () => {
  const navigate = useNavigate();
  const [leagues] = useState(mockLeagues);
  const { user } = useAuth();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-500";
      case "completed": return "bg-blue-500";
      case "upcoming": return "bg-yellow-500";
      default: return "bg-gray-500";
    }
  };

  const getMissingScoresCount = (leagueId: string, weekNumber: number) => {
    const missingScores = getMissingScores(leagueId, weekNumber);
    return missingScores.length;
  };

  const getNextGameDate = (dayOfWeek: string) => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const today = new Date();
    const currentDay = today.getDay();
    const targetDay = days.indexOf(dayOfWeek);
    
    let daysUntilNext = targetDay - currentDay;
    if (daysUntilNext <= 0) daysUntilNext += 7;
    
    const nextGame = new Date();
    nextGame.setDate(today.getDate() + daysUntilNext);
    return nextGame;
  };

  // Show loading while checking auth
  const { isLoading } = useAuth();
  
  // Wait for auth to load
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }
  
  // Show access denied if not authenticated
  if (!user) {
    return (
      <AccessDenied 
        title="Dashboard Access Required"
        message="Please log in to view your personalized dashboard and manage your leagues."
      />
    );
  }

  return (
    <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">League Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back, {user?.firstName}! Manage all your bowling leagues in one place
            </p>
          </div>
          <PermissionGuard permission="create_events">
            <Button onClick={() => navigate("/league/new")}>
              <Plus className="w-4 h-4 mr-2" />
              Add League
            </Button>
          </PermissionGuard>
        </div>

      {/* League Cards Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {leagues.map((league) => {
          const standings = calculateStandings(league.id);
          const missingScores = getMissingScoresCount(league.id, league.currentWeek);
          const nextGame = getNextGameDate(league.dayOfWeek);
          const progress = (league.currentWeek / league.totalWeeks) * 100;

          return (
            <Card key={league.id} className="hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => navigate(`/league/${league.id}`)}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded bg-primary text-primary-foreground flex items-center justify-center">
                      <Trophy className="w-5 h-5" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">{league.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{league.season}</p>
                    </div>
                  </div>
                  <Badge className={`${getStatusColor(league.status)} text-white`}>
                    {league.status}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* League Info */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span>{league.alley}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span>{league.dayOfWeek}s {league.startTime}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span>{league.teams.length} teams</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span>Week {league.currentWeek}/{league.totalWeeks}</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Season Progress</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>

                {/* Current Standings Preview */}
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Current Standings</h4>
                  <div className="space-y-1">
                    {standings.slice(0, 3).map((standing, index) => (
                      <div key={standing.teamId} className="flex justify-between text-sm">
                        <span className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded bg-muted flex items-center justify-center text-xs font-bold">
                            {standing.position}
                          </span>
                          <span>{standing.teamName}</span>
                        </span>
                        <span className="text-muted-foreground">
                          {standing.wins}-{standing.losses}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Alerts */}
                {missingScores > 0 && (
                  <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <AlertTriangle className="w-4 h-4 text-yellow-600" />
                    <span className="text-sm text-yellow-800">
                      {missingScores} matchup{missingScores > 1 ? 's' : ''} missing scores
                    </span>
                  </div>
                )}

                {/* Next Game */}
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="text-sm font-medium">Next Game</p>
                    <p className="text-sm text-muted-foreground">
                      {nextGame.toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm">
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>

                {/* Quick Actions */}
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/league/${league.id}/standings`);
                    }}
                  >
                    Standings
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/league/${league.id}/session`);
                    }}
                  >
                    Enter Scores
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

        {/* Empty State */}
        {leagues.length === 0 && (
          <div className="text-center py-12">
            <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No leagues yet</h3>
            <p className="text-muted-foreground mb-4">
              Get started by adding your first bowling league
            </p>
            <PermissionGuard permission="create_events">
              <Button onClick={() => navigate("/league/new")}>
                <Plus className="w-4 h-4 mr-2" />
                Add Your First League
              </Button>
            </PermissionGuard>
          </div>
        )}
      </div>
  );
};
