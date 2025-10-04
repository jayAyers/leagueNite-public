import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Trophy, 
  Users, 
  MapPin, 
  Search, 
  Settings, 
  User, 
  Calendar,
  BarChart3,
  ShoppingBag,
  Clock,
  Target,
  Newspaper
} from "lucide-react";

const Overview = () => {
  const modules = [
    {
      name: "Tournament Management",
      icon: Trophy,
      description: "Complete tournament lifecycle management",
      features: ["Registration", "Brackets", "Scoring", "Results"],
      status: "Core"
    },
    {
      name: "Player Profiles",
      icon: User,
      description: "Player statistics and profile management",
      features: ["Stats Tracking", "Achievements", "History"],
      status: "Core"
    },
    {
      name: "Team Management",
      icon: Users,
      description: "Team creation and member management",
      features: ["Team Formation", "Member Invites", "Team Stats"],
      status: "Core"
    },
    {
      name: "Search & Discovery",
      icon: Search,
      description: "Find players, tournaments, venues, and equipment",
      features: ["Player Search", "Tournament Search", "Venue Search", "Equipment Search"],
      status: "Enhanced"
    },
    {
      name: "Session Management",
      icon: Clock,
      description: "Practice and casual session coordination",
      features: ["Session Creation", "Player Matching", "Scoring"],
      status: "Core"
    },
    {
      name: "Venue & Alley Directory",
      icon: MapPin,
      description: "Bowling center and alley information",
      features: ["Venue Listings", "Ratings", "Amenities"],
      status: "Planned"
    },
    {
      name: "Equipment & Pro Shop",
      icon: ShoppingBag,
      description: "Bowling equipment marketplace and recommendations",
      features: ["Equipment Catalog", "Reviews", "Pro Shop Directory"],
      status: "Planned"
    },
    {
      name: "Standings & Analytics",
      icon: BarChart3,
      description: "League standings and performance analytics",
      features: ["Live Standings", "Performance Metrics", "Trend Analysis"],
      status: "Enhanced"
    },
    {
      name: "News & Updates",
      icon: Newspaper,
      description: "Bowling news and community updates",
      features: ["News Feed", "Announcements", "Community Posts"],
      status: "Basic"
    },
    {
      name: "Scorekeeper Tools",
      icon: Target,
      description: "Digital scoring and match management",
      features: ["Digital Scoring", "Live Updates", "Match History"],
      status: "Core"
    }
  ];

  const userFlow = [
    {
      step: "Discovery",
      description: "Users find tournaments, players, or venues through search"
    },
    {
      step: "Registration",
      description: "Players register for tournaments with team selection"
    },
    {
      step: "Pre-Tournament",
      description: "Tournament brackets are generated and communicated"
    },
    {
      step: "Competition",
      description: "Matches are scored with live updates to standings"
    },
    {
      step: "Results",
      description: "Final results are recorded and statistics updated"
    },
    {
      step: "Analysis",
      description: "Players review performance and plan future participation"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Core": return "bg-primary text-primary-foreground";
      case "Enhanced": return "bg-accent text-accent-foreground";
      case "Basic": return "bg-secondary text-secondary-foreground";
      case "Planned": return "bg-muted text-muted-foreground";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Bowling League Management Platform
          </h1>
          <p className="text-xl text-muted-foreground mt-2">
            Comprehensive platform for tournament management, player tracking, and community building
          </p>
        </div>

        {/* App Vision */}
        <Card>
          <CardHeader>
            <CardTitle>Vision & Mission</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg leading-relaxed">
              To create the ultimate digital ecosystem for bowling leagues, tournaments, and casual play. 
              Our platform connects players, organizers, venues, and pro shops in a seamless experience 
              that enhances competition, builds community, and grows the sport.
            </p>
          </CardContent>
        </Card>

        {/* Core Modules */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Modules</CardTitle>
            <CardDescription>
              Core components and their current development status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {modules.map((module, index) => {
                const IconComponent = module.icon;
                return (
                  <div key={index} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <IconComponent className="h-6 w-6 text-primary" />
                        <h3 className="font-semibold">{module.name}</h3>
                      </div>
                      <Badge className={getStatusColor(module.status)}>
                        {module.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {module.description}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {module.features.map((feature, featureIndex) => (
                        <Badge key={featureIndex} variant="outline" className="text-xs">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* User Flow */}
        <Card>
          <CardHeader>
            <CardTitle>Tournament User Flow</CardTitle>
            <CardDescription>
              Primary user journey from discovery to post-tournament analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {userFlow.map((flow, index) => (
                <div key={index} className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-semibold">
                    {index + 1}
                  </div>
                  <div>
                    <h4 className="font-semibold">{flow.step}</h4>
                    <p className="text-sm text-muted-foreground">{flow.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Technical Architecture */}
        <Card>
          <CardHeader>
            <CardTitle>Technical Stack</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h4 className="font-semibold mb-2 text-primary">Frontend</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>React 18 + TypeScript</li>
                  <li>Tailwind CSS + Design System</li>
                  <li>React Router for Navigation</li>
                  <li>Radix UI Components</li>
                  <li>React Query for State Management</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2 text-primary">Backend</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>Supabase Integration</li>
                  <li>Real-time Subscriptions</li>
                  <li>Authentication & Authorization</li>
                  <li>PostgreSQL Database</li>
                  <li>Storage for Media Assets</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2 text-primary">Features</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>Responsive Design</li>
                  <li>Dark/Light Mode</li>
                  <li>Customizable Color Schemes</li>
                  <li>Progressive Web App</li>
                  <li>Offline Capabilities</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Future Expansion */}
        <Card>
          <CardHeader>
            <CardTitle>Multi-Sport Expansion</CardTitle>
            <CardDescription>
              Framework designed for easy adaptation to other sports
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="mb-4">
              The platform's modular architecture allows for straightforward expansion to other sports:
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {["Pool/Billiards", "Darts", "Cornhole", "Shuffleboard"].map((sport, index) => (
                <div key={index} className="text-center p-3 border rounded-lg">
                  <div className="text-sm font-medium">{sport}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Overview;