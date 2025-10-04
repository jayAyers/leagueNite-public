import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Play, Clock, Users, Trophy } from "lucide-react";
import { useNavigate } from "react-router-dom";

// Mock session data
const mockSessions = [
  {
    id: "1",
    name: "Friday Night Strike",
    mode: "Traditional 10-Pin",
    type: "local",
    status: "active",
    players: ["John", "Sarah", "Mike"],
    scores: [156, 189, 142],
    frames: 10,
    currentFrame: 7,
    startTime: "2024-01-05 19:30",
    location: "Sunset Lanes"
  },
  {
    id: "2", 
    name: "Team Practice",
    mode: "9-Pin No Tap",
    type: "local",
    status: "completed",
    players: ["Alex", "Emma"],
    scores: [198, 201],
    frames: 10,
    currentFrame: 10,
    startTime: "2024-01-05 15:00",
    location: "Downtown Bowl"
  }
];

export default function Sessions() {
  const navigate = useNavigate();
  const [sessions] = useState(mockSessions);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-500";
      case "completed": return "bg-blue-500";
      case "paused": return "bg-yellow-500";
      default: return "bg-gray-500";
    }
  };

  const formatTime = (timeString: string) => {
    return new Date(timeString).toLocaleString();
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Sessions</h1>
          <p className="text-muted-foreground">Manage your current and past bowling sessions</p>
        </div>
      </div>

      <div className="grid gap-4">
        {sessions.map((session) => (
          <Card key={session.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CardTitle className="text-xl">{session.name}</CardTitle>
                  <Badge 
                    variant="secondary" 
                    className={`${getStatusColor(session.status)} text-white`}
                  >
                    {session.status}
                  </Badge>
                </div>
                {session.status === "active" && (
                  <Button 
                    onClick={() => navigate(`/session/${session.id}`)}
                    className="flex items-center gap-2"
                  >
                    <Play className="w-4 h-4" />
                    Continue
                  </Button>
                )}
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Trophy className="w-4 h-4" />
                  {session.mode}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {session.players.length} players
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {formatTime(session.startTime)}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Progress:</span>
                  <span className="text-sm text-muted-foreground">
                    Frame {session.currentFrame} of {session.frames}
                  </span>
                </div>
                
                <div className="space-y-2">
                  <span className="font-medium">Current Scores:</span>
                  <div className="flex flex-wrap gap-2">
                    {session.players.map((player, index) => (
                      <div key={player} className="flex items-center gap-2 bg-muted p-2 rounded">
                        <span className="font-medium">{player}:</span>
                        <span className="text-lg font-bold">{session.scores[index]}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="text-sm text-muted-foreground">
                  Location: {session.location}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {sessions.length === 0 && (
        <div className="text-center py-12">
          <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No sessions yet</h3>
          <p className="text-muted-foreground">Start your first bowling session to get started!</p>
        </div>
      )}
    </div>
  );
}