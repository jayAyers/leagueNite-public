import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Trophy, 
  Target, 
  Calendar, 
  Award, 
  Settings, 
  BarChart3, 
  TrendingUp, 
  Clock,
  MapPin,
  Phone,
  Mail,
  Edit,
  Plus,
  Star,
  Zap
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { AccessDenied } from "@/components/auth/AccessDenied";

// Mock user data
const mockUser = {
  id: "1",
  firstName: "John",
  lastName: "Rodriguez",
  email: "john.rodriguez@email.com",
  phone: "(555) 123-4567",
  avatar: "JR",
  memberSince: "2023",
  currentAverage: 185,
  highGame: 279,
  totalGames: 156,
  location: "Las Vegas, NV",
  usbcNumber: "12345678",
  preferredHand: "Right",
  league: "Tuesday Night Mixed"
};

const mockStats = {
  gamesThisWeek: 9,
  improvementTrend: "+12",
  weeklyGoal: 12,
  monthlyAverage: 182,
  bestStreak: 7,
  totalPins: 28860
};

const mockEquipment = [
  { 
    id: 1, 
    name: "Storm Phaze II", 
    type: "Hook Ball", 
    weight: "15 lbs", 
    condition: "Excellent",
    gamesPlayed: 45,
    averageScore: 192
  },
  { 
    id: 2, 
    name: "Brunswick Quantum", 
    type: "Strike Ball", 
    weight: "15 lbs", 
    condition: "Good",
    gamesPlayed: 38,
    averageScore: 178
  },
  { 
    id: 3, 
    name: "Spare Ball", 
    type: "Plastic", 
    weight: "14 lbs", 
    condition: "Fair",
    gamesPlayed: 23,
    averageScore: 165
  }
];

const mockRecentGames = [
  { date: "2025-01-03", scores: [189, 201, 195], total: 585, average: 195 },
  { date: "2025-01-01", scores: [175, 188, 192], total: 555, average: 185 },
  { date: "2024-12-29", scores: [201, 179, 188], total: 568, average: 189 },
  { date: "2024-12-27", scores: [165, 195, 203], total: 563, average: 188 },
];

const mockGoals = [
  { id: 1, title: "Reach 200 Average", current: 185, target: 200, deadline: "End of Season" },
  { id: 2, title: "Bowl 300 Game", current: 279, target: 300, deadline: "This Year" },
  { id: 3, title: "Win League Championship", current: 60, target: 100, deadline: "Season End" },
];

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const { user, isAuthenticated, isLoading } = useAuth();

  // Show loading while checking auth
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
  if (!isAuthenticated || !user) {
    return (
      <AccessDenied 
        title="Profile Access Required"
        message="Please log in to view your profile and manage your bowling statistics."
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Player Dashboard
            </h1>
            <p className="text-muted-foreground mt-2">
              Track your progress, manage equipment, and achieve your goals
            </p>
          </div>
          <Button variant="outline" onClick={() => setIsEditing(!isEditing)}>
            <Edit className="w-4 h-4 mr-2" />
            Edit Profile
          </Button>
        </div>

        {/* Profile Summary */}
        <Card className="shadow-elegant">
          <CardContent className="p-6">
            <div className="flex items-center gap-6">
              <Avatar className="w-24 h-24">
                <AvatarFallback className="bg-gradient-primary text-primary-foreground text-2xl">
                  {mockUser.avatar}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-2xl font-bold">{mockUser.firstName} {mockUser.lastName}</h2>
                  <Badge className="bg-gradient-gold">
                    <Star className="w-3 h-3 mr-1" />
                    Pro Member
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span>{mockUser.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>{mockUser.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span>{mockUser.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span>Member since {mockUser.memberSince}</span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-3xl font-bold text-primary">{mockUser.currentAverage}</div>
                <div className="text-sm text-muted-foreground">Current Average</div>
                <div className="text-lg font-semibold mt-2">High: {mockUser.highGame}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="shadow-elegant">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                  <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{mockStats.gamesThisWeek}</div>
                  <div className="text-sm text-muted-foreground">Games This Week</div>
                </div>
              </div>
              <Progress value={(mockStats.gamesThisWeek / mockStats.weeklyGoal) * 100} className="mt-3" />
              <div className="text-xs text-muted-foreground mt-1">
                {mockStats.gamesThisWeek} / {mockStats.weeklyGoal} weekly goal
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-elegant">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">{mockStats.improvementTrend}</div>
                  <div className="text-sm text-muted-foreground">This Month</div>
                </div>
              </div>
              <div className="text-xs text-muted-foreground mt-2">
                Average improvement trend
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-elegant">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{mockStats.bestStreak}</div>
                  <div className="text-sm text-muted-foreground">Best Streak</div>
                </div>
              </div>
              <div className="text-xs text-muted-foreground mt-2">
                Consecutive games above average
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-elegant">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{mockStats.totalPins.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">Total Pins</div>
                </div>
              </div>
              <div className="text-xs text-muted-foreground mt-2">
                Career pins knocked down
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="equipment">Equipment</TabsTrigger>
            <TabsTrigger value="goals">Goals</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Games */}
              <Card className="shadow-elegant">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Recent Games
                  </CardTitle>
                  <CardDescription>Your last 4 bowling sessions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {mockRecentGames.map((game, index) => (
                      <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                        <div>
                          <div className="font-medium">{game.date}</div>
                          <div className="text-sm text-muted-foreground">
                            Games: {game.scores.join(", ")}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-lg">{game.average}</div>
                          <div className="text-sm text-muted-foreground">Average</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Performance Chart Placeholder */}
              <Card className="shadow-elegant">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Performance Trend
                  </CardTitle>
                  <CardDescription>30-day average progression</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 bg-gradient-subtle rounded-lg flex items-center justify-center border-2 border-dashed border-muted-foreground/30">
                    <div className="text-center">
                      <BarChart3 className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-muted-foreground">Performance Chart</p>
                      <p className="text-sm text-muted-foreground">Visual trend analysis</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="equipment" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-bold">My Equipment</h3>
                <p className="text-muted-foreground">Manage your bowling balls and gear</p>
              </div>
              <Button className="bg-gradient-primary">
                <Plus className="w-4 h-4 mr-2" />
                Add Equipment
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mockEquipment.map((item) => (
                <Card key={item.id} className="shadow-elegant">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>{item.name}</span>
                      <Badge variant="outline">{item.weight}</Badge>
                    </CardTitle>
                    <CardDescription>{item.type}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Condition</span>
                        <Badge variant={item.condition === "Excellent" ? "default" : 
                                      item.condition === "Good" ? "secondary" : "outline"}>
                          {item.condition}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Games Played</span>
                        <span className="font-medium">{item.gamesPlayed}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Average Score</span>
                        <span className="font-bold text-primary">{item.averageScore}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="goals" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-bold">My Goals</h3>
                <p className="text-muted-foreground">Track your bowling objectives and milestones</p>
              </div>
              <Button className="bg-gradient-primary">
                <Plus className="w-4 h-4 mr-2" />
                Add Goal
              </Button>
            </div>

            <div className="space-y-4">
              {mockGoals.map((goal) => (
                <Card key={goal.id} className="shadow-elegant">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold text-lg">{goal.title}</h4>
                      <Badge variant="outline">{goal.deadline}</Badge>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>{goal.current} / {goal.target}</span>
                      </div>
                      <Progress value={(goal.current / goal.target) * 100} className="h-2" />
                      <div className="text-xs text-muted-foreground">
                        {Math.round((goal.current / goal.target) * 100)}% complete
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card className="shadow-elegant">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Profile Settings
                </CardTitle>
                <CardDescription>Manage your account preferences</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Settings className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">Settings Panel</h3>
                  <p className="text-muted-foreground">
                    Profile settings, notifications, privacy controls, and account management options will be available here.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}