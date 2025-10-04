import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users, Search, Trophy, Star, Calendar, MapPin } from "lucide-react";

const Teams = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDivision, setSelectedDivision] = useState("all");

  const mockTeams = [
    {
      id: 1,
      name: "Lightning Bolts",
      division: "Premier",
      players: 12,
      captain: "Alex Johnson",
      founded: "2022",
      location: "North District",
      wins: 15,
      losses: 3,
      draws: 2,
      points: 47,
      description: "Competitive team focused on strategic gameplay and team development.",
      avatar: "/placeholder.svg",
      status: "active",
      achievements: ["Winter Champions 2023", "Best Defense Award"]
    },
    {
      id: 2,
      name: "Fire Dragons",
      division: "Premier",
      players: 11,
      captain: "Sarah Chen",
      founded: "2021",
      location: "Central Zone",
      wins: 12,
      losses: 5,
      draws: 3,
      points: 39,
      description: "Dynamic attacking team known for fast-paced gameplay.",
      avatar: "/placeholder.svg",
      status: "active",
      achievements: ["Top Scorer 2023", "Fair Play Award"]
    },
    {
      id: 3,
      name: "Thunder Hawks",
      division: "Division 1",
      players: 10,
      captain: "Mike Rodriguez",
      founded: "2023",
      location: "East Side",
      wins: 8,
      losses: 7,
      draws: 5,
      points: 29,
      description: "Ambitious new team with a focus on youth development.",
      avatar: "/placeholder.svg",
      status: "active",
      achievements: ["Rising Stars Award"]
    },
    {
      id: 4,
      name: "Storm Eagles",
      division: "Division 1",
      players: 13,
      captain: "Emma Wilson",
      founded: "2020",
      location: "West Hills",
      wins: 10,
      losses: 6,
      draws: 4,
      points: 34,
      description: "Experienced team with a strong defensive record.",
      avatar: "/placeholder.svg",
      status: "active",
      achievements: ["Best Goalkeeper 2022"]
    },
    {
      id: 5,
      name: "Ice Wolves",
      division: "Division 2",
      players: 9,
      captain: "Tom Anderson",
      founded: "2022",
      location: "North Valley",
      wins: 6,
      losses: 8,
      draws: 6,
      points: 24,
      description: "Hardworking team building towards promotion.",
      avatar: "/placeholder.svg",
      status: "recruiting",
      achievements: ["Most Improved Team 2023"]
    },
    {
      id: 6,
      name: "Wind Runners",
      division: "Division 2",
      players: 8,
      captain: "Lisa Park",
      founded: "2023",
      location: "South Beach",
      wins: 4,
      losses: 10,
      draws: 6,
      points: 18,
      description: "New team focused on learning and improvement.",
      avatar: "/placeholder.svg",
      status: "recruiting",
      achievements: ["Spirit Award 2023"]
    }
  ];

  const filteredTeams = mockTeams.filter(team => {
    const matchesSearch = team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         team.captain.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         team.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDivision = selectedDivision === "all" || team.division === selectedDivision;
    return matchesSearch && matchesDivision;
  });

  const divisions = ["all", ...Array.from(new Set(mockTeams.map(team => team.division)))];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500";
      case "recruiting":
        return "bg-blue-500";
      default:
        return "bg-gray-500";
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Users className="h-8 w-8" />
            Teams
          </h1>
          <p className="text-muted-foreground">Browse all registered teams, view their stats, and find teams to join</p>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search teams, captains, or locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={selectedDivision} onValueChange={setSelectedDivision}>
            <SelectTrigger className="w-[200px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {divisions.map((division) => (
                <SelectItem key={division} value={division}>
                  {division === "all" ? "All Divisions" : division}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button>Create Team</Button>
        </div>

        {/* Teams Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTeams.map((team) => (
            <Card key={team.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={team.avatar} alt={team.name} />
                      <AvatarFallback>
                        {team.name.split(' ').map(word => word[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-lg">{team.name}</CardTitle>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{team.division}</Badge>
                        <div className="flex items-center gap-1">
                          <div className={`w-2 h-2 rounded-full ${getStatusColor(team.status)}`}></div>
                          <span className="text-xs text-muted-foreground capitalize">{team.status}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <CardDescription className="line-clamp-2">
                  {team.description}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Team Stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{team.points}</div>
                    <div className="text-xs text-muted-foreground">Points</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{team.players}</div>
                    <div className="text-xs text-muted-foreground">Players</div>
                  </div>
                </div>

                {/* Record */}
                <div className="flex justify-center gap-4 text-sm">
                  <span className="text-green-600">W: {team.wins}</span>
                  <span className="text-gray-600">D: {team.draws}</span>
                  <span className="text-red-600">L: {team.losses}</span>
                </div>

                {/* Team Info */}
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-muted-foreground" />
                    <span>Captain: {team.captain}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{team.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>Founded: {team.founded}</span>
                  </div>
                </div>

                {/* Achievements */}
                {team.achievements.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-sm font-semibold flex items-center gap-1">
                      <Trophy className="h-4 w-4" />
                      Achievements
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {team.achievements.map((achievement, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {achievement}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    View Details
                  </Button>
                  {team.status === "recruiting" && (
                    <Button size="sm" className="flex-1">
                      Join Team
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredTeams.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No teams found</h3>
              <p className="text-muted-foreground mb-4">
                Try adjusting your search terms or division filter.
              </p>
              <Button>Create Your Team</Button>
            </CardContent>
          </Card>
        )}

        {/* Team Stats Summary */}
        <Card>
          <CardHeader>
            <CardTitle>League Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-primary">{mockTeams.length}</div>
                <div className="text-sm text-muted-foreground">Total Teams</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary">
                  {mockTeams.reduce((sum, team) => sum + team.players, 0)}
                </div>
                <div className="text-sm text-muted-foreground">Total Players</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary">3</div>
                <div className="text-sm text-muted-foreground">Divisions</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary">
                  {mockTeams.filter(team => team.status === "recruiting").length}
                </div>
                <div className="text-sm text-muted-foreground">Recruiting</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Teams;