import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Edit3, Trophy, Clock, MapPin } from "lucide-react";

// Mock session data
const mockSessionData = {
  id: "1",
  name: "Friday Night Strike",
  mode: "Traditional 10-Pin",
  type: "local",
  status: "active",
  players: [
    { name: "John", scores: [10, 8, 9, 7, 10, 6, 8, 0, 0], total: 156, position: 2 },
    { name: "Sarah", scores: [9, 10, 8, 9, 7, 10, 9, 0, 0], total: 189, position: 1 },
    { name: "Mike", scores: [7, 6, 8, 7, 9, 6, 7, 0, 0], total: 142, position: 3 }
  ],
  frames: 10,
  currentFrame: 7,
  startTime: "2024-01-05 19:30",
  location: "Sunset Lanes",
  timeElapsed: "45 minutes"
};

export default function Session() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session] = useState(mockSessionData);

  const progress = (session.currentFrame / session.frames) * 100;
  const leadingPlayer = session.players.find(p => p.position === 1);
  const sortedPlayers = [...session.players].sort((a, b) => a.position - b.position);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => navigate("/sessions")}
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{session.name}</h1>
          <div className="flex items-center gap-4 text-muted-foreground">
            <span className="flex items-center gap-1">
              <Trophy className="w-4 h-4" />
              {session.mode}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {session.timeElapsed}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              {session.location}
            </span>
          </div>
        </div>
        <Button 
          onClick={() => navigate(`/scorekeeper/${id}`)}
          className="flex items-center gap-2"
        >
          <Edit3 className="w-4 h-4" />
          Update Scores
        </Button>
      </div>

      {/* Session Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Game Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Frame {session.currentFrame} of {session.frames}</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Leading Player</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="font-medium">{leadingPlayer?.name}</span>
              <div className="text-right">
                <div className="text-2xl font-bold">{leadingPlayer?.total}</div>
                <div className="text-sm text-muted-foreground">points</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Players</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{session.players.length}</div>
            <div className="text-sm text-muted-foreground">competing</div>
          </CardContent>
        </Card>
      </div>

      {/* Scoreboard */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Current Standings</span>
            <Badge variant="secondary">Live</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sortedPlayers.map((player, index) => (
              <div key={player.name} className="flex items-center justify-between p-4 rounded-lg border">
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold">
                    {player.position}
                  </div>
                  <div>
                    <div className="font-semibold text-lg">{player.name}</div>
                    <div className="text-sm text-muted-foreground">
                      Frames completed: {session.currentFrame - 1}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">{player.total}</div>
                  <div className="text-sm text-muted-foreground">points</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="flex gap-4">
        <Button 
          variant="outline" 
          onClick={() => navigate(`/scorekeeper/${id}`)}
          className="flex-1"
        >
          <Edit3 className="w-4 h-4 mr-2" />
          Enter Scores
        </Button>
        <Button variant="outline" className="flex-1">
          Pause Game
        </Button>
        <Button variant="outline" className="flex-1">
          End Session
        </Button>
      </div>
    </div>
  );
}