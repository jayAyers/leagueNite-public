import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Play, 
  Clock, 
  Users, 
  Trophy, 
  MessageSquare, 
  Calendar,
  MapPin,
  Timer,
  CheckCircle,
  XCircle,
  AlertCircle
} from "lucide-react";
import { useNavigate } from "react-router-dom";

// Mock data for different tabs
const mockActiveSessions = [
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
  }
];

const mockPreviousSessions = [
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
    location: "Downtown Bowl",
    endTime: "2024-01-05 16:45"
  },
  {
    id: "3",
    name: "League Championship",
    mode: "Traditional 10-Pin",
    type: "tournament",
    status: "completed",
    players: ["John", "Sarah", "Mike", "Lisa"],
    scores: [185, 201, 167, 193],
    frames: 10,
    currentFrame: 10,
    startTime: "2024-01-04 18:00",
    location: "Strike Zone",
    endTime: "2024-01-04 20:30"
  }
];

const mockSessionRequests = [
  {
    id: "req-1",
    requester: {
      name: "Alex Rodriguez",
      avatar: "/placeholder-avatar-1.jpg",
      rating: 1650
    },
    sessionType: "Practice Match",
    mode: "Traditional 10-Pin",
    proposedTime: "2024-01-08 19:00",
    location: "Sunset Lanes",
    message: "Looking for a practice partner to work on my spare shots. Let's have a friendly 3-game series!",
    timeLimit: "24 hours",
    terms: ["Best of 3 games", "Practice focused", "Split lane fees"],
    status: "pending",
    urgency: "medium",
    expiresAt: "2024-01-07 12:00"
  },
  {
    id: "req-2",
    requester: {
      name: "Sarah Chen",
      avatar: "/placeholder-avatar-2.jpg",
      rating: 1820
    },
    sessionType: "Competitive Match",
    mode: "9-Pin No Tap",
    proposedTime: "2024-01-09 20:30",
    location: "Downtown Bowl",
    message: "Challenge match! Winner takes $20. Looking for someone in the 1600+ range.",
    timeLimit: "6 hours",
    terms: ["Winner takes $20", "9-Pin No Tap format", "Single game sudden death"],
    status: "urgent",
    urgency: "high",
    expiresAt: "2024-01-06 18:00"
  },
  {
    id: "req-3",
    requester: {
      name: "Mike Thompson",
      avatar: "/placeholder-avatar-3.jpg",
      rating: 1480
    },
    sessionType: "Casual Session",
    mode: "Traditional 10-Pin",
    proposedTime: "2024-01-10 15:00",
    location: "Strike Zone",
    message: "Afternoon bowling session. Just looking to have fun and maybe grab some food after.",
    timeLimit: "3 days",
    terms: ["Casual play", "Food after", "Lane fees split"],
    status: "pending",
    urgency: "low",
    expiresAt: "2024-01-09 15:00"
  }
];

export default function SessionSetup() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("game");

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-500";
      case "completed": return "bg-blue-500";
      case "paused": return "bg-yellow-500";
      default: return "bg-gray-500";
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "high": return "destructive";
      case "medium": return "secondary";
      case "low": return "outline";
      default: return "outline";
    }
  };

  const formatTime = (timeString: string) => {
    return new Date(timeString).toLocaleString();
  };

  const handleStartNewSession = () => {
    // This will open the existing SessionModal
    navigate("/sessions");
  };

  const handleAcceptRequest = (requestId: string) => {
    console.log("Accepting request:", requestId);
    // Handle request acceptance
  };

  const handleDeclineRequest = (requestId: string) => {
    console.log("Declining request:", requestId);
    // Handle request decline
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Session Setup</h1>
        <p className="text-muted-foreground">Manage your bowling sessions and requests</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="game" className="flex items-center gap-2">
            <Play className="w-4 h-4" />
            Game
          </TabsTrigger>
          <TabsTrigger value="previous" className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Previous Sessions
          </TabsTrigger>
          <TabsTrigger value="requests" className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            Session Requests
            {mockSessionRequests.length > 0 && (
              <Badge variant="destructive" className="ml-1 h-5 w-5 p-0 text-xs">
                {mockSessionRequests.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Game */}
        <TabsContent value="game" className="space-y-4">
          <div className="grid gap-4">
            {/* Active Sessions */}
            {mockActiveSessions.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold">Active Sessions</h2>
                {mockActiveSessions.map((session) => (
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
                        <Button 
                          onClick={() => navigate(`/session/${session.id}`)}
                          className="flex items-center gap-2"
                        >
                          <Play className="w-4 h-4" />
                          Continue
                        </Button>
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
            )}

            {/* Start New Session */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Play className="w-5 h-5" />
                  Start New Session
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-muted-foreground">
                    Ready to bowl? Start a new session with friends or practice solo.
                  </p>
                  <Button onClick={handleStartNewSession} className="w-full" size="lg">
                    <Play className="w-4 h-4 mr-2" />
                    Create New Session
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab 2: Previous Sessions */}
        <TabsContent value="previous" className="space-y-4">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Session History</h2>
            {mockPreviousSessions.map((session) => (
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
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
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
                      <Calendar className="w-4 h-4" />
                      {formatTime(session.startTime)}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <span className="font-medium">Final Scores:</span>
                      <div className="flex flex-wrap gap-2">
                        {session.players.map((player, index) => (
                          <div key={player} className="flex items-center gap-2 bg-muted p-2 rounded">
                            <span className="font-medium">{player}:</span>
                            <span className="text-lg font-bold">{session.scores[index]}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Location:</span>
                        <div className="font-medium">{session.location}</div>
                      </div>
                      {session.endTime && (
                        <div>
                          <span className="text-muted-foreground">Duration:</span>
                          <div className="font-medium">
                            {Math.round((new Date(session.endTime).getTime() - new Date(session.startTime).getTime()) / (1000 * 60))} minutes
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Tab 3: Session Requests */}
        <TabsContent value="requests" className="space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Incoming Session Requests</h2>
              <Badge variant="outline">{mockSessionRequests.length} pending</Badge>
            </div>
            
            {mockSessionRequests.map((request) => (
              <Card key={request.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={request.requester.avatar} />
                        <AvatarFallback>{request.requester.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-lg">{request.requester.name}</CardTitle>
                          <Badge variant="outline" className="text-xs">
                            {request.requester.rating} rating
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {request.sessionType} • {request.mode}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getUrgencyColor(request.urgency)}>
                        {request.urgency === "high" && <AlertCircle className="w-3 h-3 mr-1" />}
                        {request.urgency === "medium" && <Clock className="w-3 h-3 mr-1" />}
                        {request.timeLimit}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="bg-muted p-3 rounded-lg">
                      <p className="text-sm">{request.message}</p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span>{formatTime(request.proposedTime)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-muted-foreground" />
                          <span>{request.location}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Timer className="w-4 h-4 text-muted-foreground" />
                          <span>Expires: {formatTime(request.expiresAt)}</span>
                        </div>
                      </div>
                      
                      <div>
                        <span className="font-medium text-sm">Session Terms:</span>
                        <ul className="text-sm text-muted-foreground space-y-1 mt-1">
                          {request.terms.map((term, index) => (
                            <li key={index} className="flex items-start gap-1">
                              <span className="text-primary">•</span>
                              {term}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <Button 
                        onClick={() => handleAcceptRequest(request.id)}
                        className="flex-1 bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Accept Request
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => handleDeclineRequest(request.id)}
                        className="flex-1"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Decline
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {mockSessionRequests.length === 0 && (
              <div className="text-center py-12">
                <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No session requests</h3>
                <p className="text-muted-foreground">When someone sends you a session request, it will appear here.</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}