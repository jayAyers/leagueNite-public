import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Users, DollarSign, MapPin } from "lucide-react";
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
}

interface TournamentCardProps {
  tournament: Tournament;
  showActions?: boolean;
}

export const TournamentCard = ({ tournament, showActions = true }: TournamentCardProps) => {
  const navigate = useNavigate();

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
        return <Badge variant="secondary">{status}</Badge>;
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
    <Card className="card-hover shadow-card bg-gradient-card animate-fade-in">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-xl font-space-grotesk mb-2 text-gradient">
              {tournament.name}
            </CardTitle>
            <p className="text-muted-foreground">{tournament.description}</p>
          </div>
          <div className="ml-4">
            {getStatusBadge(tournament.status)}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-league-dark/30">
            <Calendar className="w-5 h-5 text-league-red" />
            <div>
              <p className="font-medium text-sm">{tournament.startDate} - {tournament.endDate}</p>
              <p className="text-xs text-muted-foreground">Duration</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-league-dark/30">
            <Users className="w-5 h-5 text-info" />
            <div>
              <p className="font-medium text-sm">{tournament.teams} Teams</p>
              <p className="text-xs text-muted-foreground">Participants</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-league-dark/30">
            <DollarSign className="w-5 h-5 text-success" />
            <div>
              <p className="font-medium text-sm">{tournament.prizePool}</p>
              <p className="text-xs text-muted-foreground">Prize Pool</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-league-dark/30">
            <MapPin className="w-5 h-5 text-warning" />
            <div>
              <p className="font-medium text-sm">{tournament.location}</p>
              <p className="text-xs text-muted-foreground">Venue</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">
              <span className="text-foreground font-medium">Format:</span> {tournament.format}
            </div>
            <div className="text-sm text-muted-foreground">
              <span className="text-foreground font-medium">Entry Fee:</span> {tournament.entryFee}
            </div>
          </div>
          {getActionButtons()}
        </div>
      </CardContent>
    </Card>
  );
};