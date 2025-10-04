import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SessionModal } from "@/components/SessionModal";
import { Play, MapPin, Eye, DollarSign, Calendar, Users } from "lucide-react";

export const Home = () => {
  const [sessionModalOpen, setSessionModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Featured Tournament */}
      <Card className="bg-gradient-to-r from-primary/10 to-secondary/10 border-2">
        <CardHeader>
          <div className="flex items-center gap-2 mb-2">
            <Badge className="bg-destructive text-destructive-foreground">LIVE</Badge>
            <span className="text-sm text-muted-foreground">Championship Finals</span>
          </div>
          <CardTitle className="text-3xl font-bold">
            Epic Showdown: Team Alpha Dominates in Championship Finals
          </CardTitle>
          <p className="text-muted-foreground mt-2">
            In a thrilling best-of-five series, Team Alpha showcases exceptional strategy
            and skill to take a commanding 2-1 lead against defending champions Team
            Beta. The tournament features a $100,000 prize pool and the most
            competitive gameplay of the season.
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground mb-4">
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              Arlington Gaming Arena
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              Live Now
            </div>
            <div className="flex items-center gap-1">
              <DollarSign className="w-4 h-4" />
              $100,000 Prize Pool
            </div>
            <div className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              45,000 viewers
            </div>
          </div>
          
          <div className="flex gap-3">
            <Button className="bg-gradient-primary hover:scale-105 transition-transform duration-200 shadow-glow">
              <Play className="w-4 h-4 mr-2" />
              Watch Live
            </Button>
            <Button variant="outline">
              View Stats
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tournament Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Active Tournaments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                A
              </div>
              Spring Championship
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              March 15 - April 30 • 32 Teams • $50K Prize Pool
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Registration</span>
                <Badge variant="secondary">Open</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span>Format</span>
                <span>Double Elimination</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Entry Fee</span>
                <span>$150 per team</span>
              </div>
              <Button className="w-full mt-4">
                Register Team
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Featured Match */}
        <Card>
          <CardHeader>
            <CardTitle>Featured Match</CardTitle>
            <p className="text-sm text-muted-foreground">
              Semi-Final • Best of 5 • Advancing to Finals
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-green-500 text-white flex items-center justify-center font-bold">
                    P
                  </div>
                  <div>
                    <div className="font-medium">Phoenix Gaming</div>
                    <div className="text-sm text-muted-foreground">ShadowKnight, BlazeFury, IceCold</div>
                  </div>
                </div>
                <div className="text-2xl font-bold text-green-500">3</div>
              </div>
              
              <div className="text-center text-muted-foreground">vs</div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-blue-500 text-white flex items-center justify-center font-bold">
                    S
                  </div>
                  <div>
                    <div className="font-medium">Storm Riders</div>
                    <div className="text-sm text-muted-foreground">QuantumSniper, StormBringer, WindWalker</div>
                  </div>
                </div>
                <div className="text-2xl font-bold text-red-500">0</div>
              </div>
              
              <div className="pt-3 border-t text-sm text-muted-foreground">
                <p>Best of 5 Series • MVP: ShadowKnight • Advance to Finals</p>
              </div>
              
              <Badge className="w-full justify-center bg-green-500 text-white">
                COMPLETED
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Button variant="outline" className="h-20 flex-col gap-2">
          <Users className="w-6 h-6" />
          <span className="text-sm">Join League</span>
        </Button>
        <Button variant="outline" className="h-20 flex-col gap-2">
          <Calendar className="w-6 h-6" />
          <span className="text-sm">Book Lane</span>
        </Button>
        <Button 
          variant="outline" 
          className="h-20 flex-col gap-2"
          onClick={() => setSessionModalOpen(true)}
        >
          <Play className="w-6 h-6" />
          <span className="text-sm">Start Session</span>
        </Button>
        <Button variant="outline" className="h-20 flex-col gap-2" onClick={() => window.location.href = '/shop'}>
          <DollarSign className="w-6 h-6" />
          <span className="text-sm">Shop</span>
        </Button>
      </div>

      <SessionModal 
        open={sessionModalOpen} 
        onOpenChange={setSessionModalOpen} 
      />
    </div>
  );
};