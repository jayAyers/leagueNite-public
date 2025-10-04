import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Users, 
  UserPlus, 
  Search, 
  Check, 
  X, 
  Clock,
  TrendingUp,
  Filter,
  Settings,
  Mail,
  UserCheck,
  UserX,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { AccessDenied } from '@/components/auth/AccessDenied';

// Mock data for demonstration
const mockWaveData = [
  {
    id: 'wave-1',
    name: 'Foundation Wave',
    status: 'completed',
    targetUsers: 8,
    actualUsers: 8,
    startDate: '2024-10-01',
    endDate: '2024-10-15',
    focusFeatures: ['Events', 'Quick Games'],
    successMetrics: { dailyUsage: 85, feedbackScore: 4.2 }
  },
  {
    id: 'wave-2',
    name: 'League Secretaries',
    status: 'active',
    targetUsers: 15,
    actualUsers: 12,
    startDate: '2024-10-15',
    endDate: '2024-11-15',
    focusFeatures: ['League Management', 'Tournament Setup'],
    successMetrics: { dailyUsage: 78, feedbackScore: 4.5 }
  },
  {
    id: 'wave-3',
    name: 'Tournament Directors',
    status: 'planned',
    targetUsers: 20,
    actualUsers: 0,
    startDate: '2024-11-15',
    endDate: '2024-12-15',
    focusFeatures: ['Tournament Brackets', 'Entry Management'],
    successMetrics: { dailyUsage: 0, feedbackScore: 0 }
  }
];

const mockWaitingList = [
  {
    id: 'wl-1',
    email: 'league.secretary@example.com',
    name: 'Jane League',
    role: 'League Secretary',
    signupDate: '2024-10-10',
    priority: 'high',
    referralSource: 'Wave 1 User',
    notes: 'Very interested in league management features'
  },
  {
    id: 'wl-2',
    email: 'tournament.director@example.com',
    name: 'Mike Tournament',
    role: 'Tournament Director',
    signupDate: '2024-10-12',
    priority: 'high',
    referralSource: 'Website',
    notes: 'Runs monthly tournaments, 50+ participants'
  },
  {
    id: 'wl-3',
    email: 'bowler.joe@example.com',
    name: 'Joe Bowler',
    role: 'League Bowler',
    signupDate: '2024-10-14',
    priority: 'medium',
    referralSource: 'Social Media',
    notes: 'Active in multiple leagues'
  }
];

const mockUsers = [
  {
    id: 'user-1',
    email: 'john.smith@example.com',
    name: 'John Smith',
    wave: 'Foundation Wave',
    status: 'active',
    lastActive: '2024-10-14',
    featuresUsed: ['Events', 'Quick Games', 'Social'],
    friendRequests: 3,
    eventsCreated: 5
  },
  {
    id: 'user-2',
    email: 'sarah.johnson@example.com',
    name: 'Sarah Johnson',
    wave: 'Foundation Wave',
    status: 'active',
    lastActive: '2024-10-14',
    featuresUsed: ['Events', 'Social'],
    friendRequests: 2,
    eventsCreated: 2
  }
];

const AdminDashboard: React.FC = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWave, setSelectedWave] = useState('');

  // Check if user is admin (you'd implement this properly)
  const isAdmin = user?.email === 'admin@leaguenite.com' || user?.role === 'Admin';

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AccessDenied />;
  }

  if (!isAdmin) {
    return (
      <div className="container mx-auto p-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">Admin Access Required</h2>
              <p className="text-muted-foreground">
                You need administrator privileges to access this dashboard.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">LeagueNite Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage beta waves, users, and invitations</p>
        </div>
        <Badge variant="outline" className="flex items-center gap-1">
          <Settings className="h-3 w-3" />
          Admin Mode
        </Badge>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="waves">Waves</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="waitlist">Waitlist</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">20</div>
                <p className="text-xs text-muted-foreground">+3 from last week</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Waves</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">2</div>
                <p className="text-xs text-muted-foreground">Foundation + League Secretaries</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Waiting List</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">47</div>
                <p className="text-xs text-muted-foreground">+12 this week</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Friend Requests</CardTitle>
                <UserPlus className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">23</div>
                <p className="text-xs text-muted-foreground">Pending approval</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent Wave Activity</CardTitle>
                <CardDescription>Latest updates from active waves</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockWaveData.filter(wave => wave.status === 'active').map(wave => (
                    <div key={wave.id} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{wave.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {wave.actualUsers}/{wave.targetUsers} users
                        </p>
                      </div>
                      <Badge variant="secondary">
                        {Math.round((wave.actualUsers / wave.targetUsers) * 100)}% Complete
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>High Priority Waitlist</CardTitle>
                <CardDescription>Users ready for next wave</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockWaitingList.filter(user => user.priority === 'high').map(user => (
                    <div key={user.id} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{user.name}</p>
                        <p className="text-sm text-muted-foreground">{user.role}</p>
                      </div>
                      <Button size="sm" variant="outline">
                        <UserCheck className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Waves Tab */}
        <TabsContent value="waves" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Wave Management</h2>
            <Button>
              <UserPlus className="h-4 w-4 mr-2" />
              Create New Wave
            </Button>
          </div>

          <div className="grid gap-4">
            {mockWaveData.map(wave => (
              <Card key={wave.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {wave.name}
                        <Badge variant={wave.status === 'active' ? 'default' : wave.status === 'completed' ? 'secondary' : 'outline'}>
                          {wave.status}
                        </Badge>
                      </CardTitle>
                      <CardDescription>
                        {wave.startDate} - {wave.endDate}
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{wave.actualUsers}/{wave.targetUsers}</div>
                      <div className="text-sm text-muted-foreground">Users</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <h4 className="font-medium mb-2">Focus Features</h4>
                      <div className="flex flex-wrap gap-1">
                        {wave.focusFeatures.map(feature => (
                          <Badge key={feature} variant="outline" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Success Metrics</h4>
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>Daily Usage:</span>
                          <span className="font-medium">{wave.successMetrics.dailyUsage}%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Feedback Score:</span>
                          <span className="font-medium">{wave.successMetrics.feedbackScore}/5</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">User Management</h2>
            <div className="flex gap-2">
              <Input
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
              />
              <Select value={selectedWave} onValueChange={setSelectedWave}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by wave" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Waves</SelectItem>
                  <SelectItem value="foundation">Foundation Wave</SelectItem>
                  <SelectItem value="league-secretaries">League Secretaries</SelectItem>
                  <SelectItem value="tournament-directors">Tournament Directors</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4">
            {mockUsers.map(user => (
              <Card key={user.id}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-semibold">{user.name}</h3>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {user.wave}
                          </Badge>
                          <Badge variant={user.status === 'active' ? 'default' : 'secondary'} className="text-xs">
                            {user.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-muted-foreground">Last Active</div>
                      <div className="font-medium">{user.lastActive}</div>
                      <div className="flex gap-4 mt-2 text-sm">
                        <span>{user.eventsCreated} events</span>
                        <span>{user.friendRequests} friends</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Waitlist Tab */}
        <TabsContent value="waitlist" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Waiting List Management</h2>
            <div className="flex gap-2">
              <Input
                placeholder="Search waitlist..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
              />
              <Select value={selectedWave} onValueChange={setSelectedWave}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Priorities</SelectItem>
                  <SelectItem value="high">High Priority</SelectItem>
                  <SelectItem value="medium">Medium Priority</SelectItem>
                  <SelectItem value="low">Low Priority</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4">
            {mockWaitingList.map(user => (
              <Card key={user.id}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-semibold">{user.name}</h3>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {user.role}
                          </Badge>
                          <Badge 
                            variant={user.priority === 'high' ? 'default' : user.priority === 'medium' ? 'secondary' : 'outline'} 
                            className="text-xs"
                          >
                            {user.priority} priority
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Joined: {user.signupDate} • Source: {user.referralSource}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <UserCheck className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button size="sm" variant="outline">
                        <Mail className="h-4 w-4 mr-1" />
                        Contact
                      </Button>
                      <Button size="sm" variant="outline">
                        <UserX className="h-4 w-4 mr-1" />
                        Remove
                      </Button>
                    </div>
                  </div>
                  {user.notes && (
                    <div className="mt-3 p-2 bg-muted rounded text-sm">
                      <strong>Notes:</strong> {user.notes}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <h2 className="text-xl font-semibold">Analytics & Insights</h2>
          
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>User Engagement</CardTitle>
                <CardDescription>Activity metrics across all waves</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Daily Active Users</span>
                    <span className="font-medium">18/20 (90%)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Weekly Active Users</span>
                    <span className="font-medium">20/20 (100%)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Session Duration</span>
                    <span className="font-medium">24 minutes</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Events Created</span>
                    <span className="font-medium">47 total</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Friends System Activity</CardTitle>
                <CardDescription>Social features usage</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Friend Requests Sent</span>
                    <span className="font-medium">23</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Friend Requests Accepted</span>
                    <span className="font-medium">18 (78%)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Active Friendships</span>
                    <span className="font-medium">36</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Social Page Visits</span>
                    <span className="font-medium">156</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminDashboard;
