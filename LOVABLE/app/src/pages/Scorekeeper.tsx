import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Save, Plus, Minus } from "lucide-react";

type ScoringMode = "winloss" | "simple" | "advanced";

const mockSessionData = {
  id: "1",
  name: "Friday Night Strike",
  players: [
    { name: "John", wins: 2, losses: 1, simpleScore: 156 },
    { name: "Sarah", wins: 3, losses: 0, simpleScore: 189 },
    { name: "Mike", wins: 1, losses: 2, simpleScore: 142 }
  ],
  currentFrame: 7,
  frames: 10
};

export default function Scorekeeper() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(mockSessionData);
  const [scoringMode, setScoringMode] = useState<ScoringMode>("simple");

  const updateWinLoss = (playerIndex: number, type: "wins" | "losses", increment: boolean) => {
    setSession(prev => ({
      ...prev,
      players: prev.players.map((player, index) => 
        index === playerIndex 
          ? { 
              ...player, 
              [type]: increment 
                ? player[type] + 1 
                : Math.max(0, player[type] - 1)
            }
          : player
      )
    }));
  };

  const updateSimpleScore = (playerIndex: number, score: number) => {
    setSession(prev => ({
      ...prev,
      players: prev.players.map((player, index) => 
        index === playerIndex 
          ? { ...player, simpleScore: score }
          : player
      )
    }));
  };

  const saveScores = () => {
    // Here you would save to your backend/state management
    console.log("Saving scores:", session);
    navigate(`/session/${id}`);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => navigate(`/session/${id}`)}
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">Scorekeeper</h1>
          <p className="text-muted-foreground">{session.name} - Frame {session.currentFrame}</p>
        </div>
        <Button onClick={saveScores} className="flex items-center gap-2">
          <Save className="w-4 h-4" />
          Save Scores
        </Button>
      </div>

      {/* Scoring Mode Tabs */}
      <Tabs value={scoringMode} onValueChange={(value) => setScoringMode(value as ScoringMode)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="winloss">Win/Loss Count</TabsTrigger>
          <TabsTrigger value="simple">Simple Score</TabsTrigger>
          <TabsTrigger value="advanced">
            Advanced Scores
            <Badge variant="secondary" className="ml-2 text-xs">Coming Soon</Badge>
          </TabsTrigger>
        </TabsList>

        {/* Win/Loss Mode */}
        <TabsContent value="winloss" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Win/Loss Tracking</CardTitle>
              <p className="text-sm text-muted-foreground">
                Track wins and losses when you can't enter actual scores
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {session.players.map((player, index) => (
                  <div key={player.name} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="font-semibold text-lg">{player.name}</div>
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">Wins:</span>
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => updateWinLoss(index, "wins", false)}
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <span className="w-8 text-center font-bold text-green-600">
                          {player.wins}
                        </span>
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => updateWinLoss(index, "wins", true)}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">Losses:</span>
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => updateWinLoss(index, "losses", false)}
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <span className="w-8 text-center font-bold text-red-600">
                          {player.losses}
                        </span>
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => updateWinLoss(index, "losses", true)}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Simple Score Mode */}
        <TabsContent value="simple" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Simple Score Entry</CardTitle>
              <p className="text-sm text-muted-foreground">
                Enter final scores for each player
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {session.players.map((player, index) => (
                  <div key={player.name} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="font-semibold text-lg">{player.name}</div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-medium">Score:</span>
                      <Input
                        type="number"
                        value={player.simpleScore}
                        onChange={(e) => updateSimpleScore(index, parseInt(e.target.value) || 0)}
                        className="w-24 text-center font-bold text-lg"
                        min="0"
                        max="300"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Advanced Mode (Coming Soon) */}
        <TabsContent value="advanced" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Advanced Score Entry</CardTitle>
              <p className="text-sm text-muted-foreground">
                Frame-by-frame scoring with pins and strikes/spares
              </p>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🚧</div>
                <h3 className="text-lg font-medium mb-2">Coming Soon</h3>
                <p className="text-muted-foreground">
                  Advanced frame-by-frame scoring will be available in a future update
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Current Frame Info */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-medium">Current Frame:</span>
              <span className="ml-2 text-lg font-bold">{session.currentFrame}</span>
            </div>
            <div>
              <span className="font-medium">Total Frames:</span>
              <span className="ml-2 text-lg font-bold">{session.frames}</span>
            </div>
            <Button variant="outline">
              Next Frame
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}