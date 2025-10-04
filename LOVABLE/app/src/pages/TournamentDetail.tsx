import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  CalendarDays, 
  Users, 
  DollarSign, 
  MapPin, 
  ArrowLeft,
  Trophy,
  Play,
  Eye,
  UserCheck,
  Clock,
  Target,
  Medal,
  MessageSquare
} from "lucide-react";

const TournamentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Mock tournament data - in real app, this would be fetched based on ID
  const tournament = {
    id: 1,
    name: "Summer Showdown",
    status: "open",
    startDate: "2024-06-01",
    endDate: "2024-07-15",
    teams: 16,
    prizePool: "$25,000",
    entryFee: "$100",
    location: "North Venue",
    format: "Single Elimination",
    description: "Fast-paced summer competition",
    rules: "Standard tournament rules apply. Best of 5 games per round.",
    personnel: ["Tournament Director: John Smith", "Head Judge: Sarah Johnson"],
    messages: ["Tournament starts June 1st", "Practice sessions available May 25-31"],
    progress: 45, // Tournament completion percentage
    registeredTeams: 12,
    maxTeams: 16,
    currentRound: "Quarter Finals",
    nextMatchDate: "2024-06-15 14:00"
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return <Badge className="bg-success text-white animate-bounce-in">Registration Open</Badge>;
      case "upcoming":
        return <Badge className="bg-info text-white">Upcoming</Badge>;
      case "live":
        return <Badge className="bg-warning text-white animate-pulse">Live</Badge>;
      case "completed":
        return <Badge variant="outline">Completed</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const handleRegister = () => {
    navigate("/register");
  };

  return (
    <div className="container mx-auto px-4 py-6 animate-fade-in">
      {/* Back Button */}
      <Button 
        variant="ghost" 
        onClick={() => navigate("/tournaments")}
        className="mb-6 hover-scale"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Tournaments
      </Button>

      {/* Tournament Banner */}
      <Card className="mb-8 shadow-card bg-gradient-card">
        <CardHeader className="pb-4">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <CardTitle className="text-4xl font-bold font-space-grotesk text-gradient mb-3">
                {tournament.name}
              </CardTitle>
              <p className="text-muted-foreground text-lg mb-4">{tournament.description}</p>
              <div className="flex items-center gap-4">
                {getStatusBadge(tournament.status)}
                {tournament.status === "open" && (
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-info" />
                    <span>{tournament.registeredTeams}/{tournament.maxTeams} teams registered</span>
                  </div>
                )}
              </div>
            </div>
            <Button variant="gradient" size="lg" onClick={handleRegister} className="font-semibold">
              Register Now
            </Button>
          </div>
          
          {/* Progress Bar for Active Tournaments */}
          {tournament.status !== "completed" && (
            <div className="mt-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Tournament Progress</span>
                <span className="text-sm text-muted-foreground">{tournament.progress}% Complete</span>
              </div>
              <Progress value={tournament.progress} className="h-2" />
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8">
            <div className="flex items-center gap-3 p-4 rounded-lg bg-league-dark/30">
              <CalendarDays className="h-6 w-6 text-league-red" />
              <div>
                <p className="font-semibold text-lg">{tournament.startDate} - {tournament.endDate}</p>
                <p className="text-sm text-muted-foreground">Duration</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 rounded-lg bg-league-dark/30">
              <Users className="h-6 w-6 text-info" />
              <div>
                <p className="font-semibold text-lg">{tournament.teams} Teams</p>
                <p className="text-sm text-muted-foreground">Participants</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 rounded-lg bg-league-dark/30">
              <DollarSign className="h-6 w-6 text-success" />
              <div>
                <p className="font-semibold text-lg">{tournament.prizePool}</p>
                <p className="text-sm text-muted-foreground">Prize Pool</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 rounded-lg bg-league-dark/30">
              <MapPin className="h-6 w-6 text-warning" />
              <div>
                <p className="font-semibold text-lg">{tournament.location}</p>
                <p className="text-sm text-muted-foreground">Venue</p>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Tabbed Content */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" className="font-medium">
            <Target className="h-4 w-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="myinfo" className="font-medium">
            <UserCheck className="h-4 w-4 mr-2" />
            My Info
          </TabsTrigger>
          <TabsTrigger value="watch" className="font-medium">
            <Eye className="h-4 w-4 mr-2" />
            Watch
          </TabsTrigger>
          <TabsTrigger value="scores" className="font-medium">
            <Trophy className="h-4 w-4 mr-2" />
            Scores
          </TabsTrigger>
          <TabsTrigger value="standings" className="font-medium">
            <Medal className="h-4 w-4 mr-2" />
            Standings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-info" />
                  Tournament Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="font-medium text-foreground">Format</p>
                  <p className="text-muted-foreground">{tournament.format}</p>
                </div>
                <div>
                  <p className="font-medium text-foreground">Entry Fee</p>
                  <p className="text-muted-foreground">{tournament.entryFee}</p>
                </div>
                <div>
                  <p className="font-medium text-foreground">Current Round</p>
                  <p className="text-muted-foreground">{tournament.currentRound}</p>
                </div>
                <div>
                  <p className="font-medium text-foreground">Next Match</p>
                  <p className="text-muted-foreground flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    {tournament.nextMatchDate}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-success" />
                  Tournament Staff
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {tournament.personnel.map((person, index) => (
                    <li key={index} className="flex items-center gap-2 text-muted-foreground">
                      <div className="w-2 h-2 bg-success rounded-full"></div>
                      {person}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-warning" />
                  Rules & Regulations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{tournament.rules}</p>
                <Button variant="outline" size="sm" className="mt-4 hover-scale">
                  View Full Rulebook
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-info" />
                Messages & Updates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {tournament.messages.map((message, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-league-dark/30 rounded-lg">
                    <div className="w-2 h-2 bg-info rounded-full mt-2"></div>
                    <p className="text-muted-foreground">{message}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="myinfo" className="space-y-6">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-success" />
                My Tournament Registration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <UserCheck className="h-8 w-8 text-white" />
                </div>
                <p className="text-muted-foreground mb-6">Register to view your tournament information and manage your sessions.</p>
                <Button variant="gradient" onClick={handleRegister} className="font-semibold">
                  Complete Registration
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="watch" className="space-y-6">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-info" />
                Recorded Sessions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-6 shadow-glow">
                  <Play className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-xl font-semibold font-space-grotesk mb-3">No Recordings Yet</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Sessions will appear here once players start recording their games. 
                  Get ready to watch some amazing bowling action!
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scores" className="space-y-6">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-warning" />
                Tournament Scores
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-6 shadow-glow">
                  <Trophy className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-xl font-semibold font-space-grotesk mb-3">Scores Coming Soon</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Score tables will be available once the tournament begins. 
                  Check back after June 1st to see live scoring updates.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="standings" className="space-y-6">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Medal className="h-5 w-5 text-success" />
                Current Standings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-6 shadow-glow">
                  <Medal className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-xl font-semibold font-space-grotesk mb-3">Standings Coming Soon</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Standings will be updated throughout the tournament. 
                  Check back after matches begin to see who's leading the competition.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TournamentDetail;