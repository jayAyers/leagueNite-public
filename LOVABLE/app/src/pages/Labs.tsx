import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FlaskConical, 
  UserPlus, 
  Target, 
  Settings, 
  ArrowRight, 
  Users,
  BarChart3,
  Shield,
  Crown
} from 'lucide-react';

const Labs: React.FC = () => {
  const navigate = useNavigate();

  const labProjects = [
    {
      id: 'friends',
      title: 'Friends System',
      description: 'Social networking features for connecting with other bowlers. Send friend requests, manage relationships, and build your bowling community.',
      icon: UserPlus,
      status: 'Beta',
      statusColor: 'bg-yellow-500',
      features: ['Friend Requests', 'User Search', 'Social Connections', 'Cross-browser Sync'],
      route: '/friends',
      category: 'Social'
    },
    {
      id: 'scoresheet',
      title: 'Advanced Scoresheet',
      description: 'Enhanced scoring system with real-time updates, detailed analytics, and tournament management capabilities.',
      icon: Target,
      status: 'Experimental',
      statusColor: 'bg-blue-500',
      features: ['Real-time Scoring', 'Tournament Mode', 'Analytics Dashboard', 'Multi-game Support'],
      route: '/scores',
      category: 'Scoring'
    },
    {
      id: 'admin',
      title: 'Admin Dashboard',
      description: 'Administrative interface for managing beta waves, user analytics, and system configuration. For developers and administrators only.',
      icon: Crown,
      status: 'Internal',
      statusColor: 'bg-purple-500',
      features: ['Wave Management', 'User Analytics', 'System Monitoring', 'Beta Control'],
      route: '/admin',
      category: 'Administration'
    }
  ];

  const upcomingProjects = [
    {
      id: 'voice-control',
      title: 'Voice Control',
      description: 'Hands-free scoring using voice commands for better accessibility and convenience during gameplay.',
      icon: FlaskConical,
      status: 'Coming Soon',
      statusColor: 'bg-gray-500',
      features: ['Voice Commands', 'Accessibility', 'Hands-free Operation', 'Multi-language Support'],
      route: null,
      category: 'Accessibility'
    },
    {
      id: 'tournament-bracket',
      title: 'Tournament Brackets',
      description: 'Advanced tournament management with automated bracket generation, seeding, and progression tracking.',
      icon: BarChart3,
      status: 'Planned',
      statusColor: 'bg-gray-400',
      features: ['Auto Brackets', 'Seeding Logic', 'Progress Tracking', 'Prize Management'],
      route: null,
      category: 'Tournaments'
    },
    {
      id: 'security-audit',
      title: 'Security Audit Tools',
      description: 'Comprehensive security monitoring and audit tools for ensuring user data protection and system integrity.',
      icon: Shield,
      status: 'Research',
      statusColor: 'bg-red-500',
      features: ['Security Monitoring', 'Audit Logs', 'Threat Detection', 'Compliance Tools'],
      route: null,
      category: 'Security'
    }
  ];

  const handleProjectClick = (route: string | null) => {
    if (route) {
      navigate(route);
    }
  };

  return (
    <div className="container mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
            <FlaskConical className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">LeagueNite Labs</h1>
            <p className="text-muted-foreground">
              Experimental features and cutting-edge tools in development
            </p>
          </div>
        </div>
        
        <div className="bg-muted/50 rounded-lg p-4">
          <p className="text-sm text-muted-foreground">
            <strong>Welcome to Labs!</strong> This is where we experiment with new features and gather feedback. 
            These tools are in various stages of development and may change significantly. 
            Your feedback helps us improve and refine these features before they become part of the main application.
          </p>
        </div>
      </div>

      {/* Active Projects */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
          <Users className="w-5 h-5" />
          Active Projects
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {labProjects.map((project) => {
            const Icon = project.icon;
            return (
              <Card key={project.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Icon className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{project.title}</CardTitle>
                        <Badge 
                          variant="secondary" 
                          className={`text-white ${project.statusColor} mt-1`}
                        >
                          {project.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <CardDescription className="mt-3">
                    {project.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-medium text-sm mb-2">Key Features:</h4>
                      <div className="flex flex-wrap gap-1">
                        {project.features.map((feature, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    {project.route && (
                      <Button 
                        onClick={() => handleProjectClick(project.route)}
                        className="w-full"
                        size="sm"
                      >
                        <span>Launch {project.title}</span>
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    )}
                    
                    {!project.route && (
                      <Button 
                        disabled
                        className="w-full"
                        size="sm"
                        variant="outline"
                      >
                        <span>Coming Soon</span>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Upcoming Projects */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
          <FlaskConical className="w-5 h-5" />
          Upcoming Projects
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {upcomingProjects.map((project) => {
            const Icon = project.icon;
            return (
              <Card key={project.id} className="opacity-75">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                        <Icon className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{project.title}</CardTitle>
                        <Badge 
                          variant="secondary" 
                          className={`text-white ${project.statusColor} mt-1`}
                        >
                          {project.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <CardDescription className="mt-3">
                    {project.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-medium text-sm mb-2">Planned Features:</h4>
                      <div className="flex flex-wrap gap-1">
                        {project.features.map((feature, index) => (
                          <Badge key={index} variant="outline" className="text-xs opacity-75">
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <Button 
                      disabled
                      className="w-full"
                      size="sm"
                      variant="outline"
                    >
                      <span>In Development</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Feedback Section */}
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg p-6">
        <div className="text-center">
          <h3 className="text-xl font-semibold mb-2">Help Shape the Future</h3>
          <p className="text-muted-foreground mb-4">
            Your feedback is crucial in helping us improve these experimental features. 
            Try them out and let us know what you think!
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline">
              <Users className="w-4 h-4 mr-2" />
              Join Beta Program
            </Button>
            <Button variant="outline">
              <Settings className="w-4 h-4 mr-2" />
              Provide Feedback
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Labs;
