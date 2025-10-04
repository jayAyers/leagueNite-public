import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEvents } from '@/hooks/useEventService';
import { useQuickEvents } from '@/hooks/useQuickEvents';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Users, Trophy, ArrowRight, Plus } from 'lucide-react';
import { getEventTypeInfo, getEventTypeName, getEventTypeIcon, getEventTypeColor } from '@/utils/eventTypes';

const EventList: React.FC = () => {
  const navigate = useNavigate();
  const { data: events, loading, error } = useEvents();
  const { quickEvents, loading: quickEventsLoading, error: quickEventsError } = useQuickEvents();

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading events...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center text-red-500">Error loading events: {error}</div>
      </div>
    );
  }

  // Event type functions now imported from utils

  const getStatusColor = (status: number) => {
    switch (status) {
      case 1: return 'bg-green-500'; // Scheduled
      case 2: return 'bg-red-500'; // Live
      case 3: return 'bg-gray-500'; // Completed
      case 4: return 'bg-yellow-500'; // Cancelled
      default: return 'bg-gray-500';
    }
  };

  const getStatusName = (status: number) => {
    switch (status) {
      case 1: return 'Scheduled';
      case 2: return 'Live';
      case 3: return 'Completed';
      case 4: return 'Cancelled';
      default: return 'Unknown';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Events</h1>
            <p className="text-muted-foreground">Browse and manage all events</p>
          </div>
          <Button onClick={() => navigate('/events/create')} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Create Event
          </Button>
        </div>
      </div>

      {/* Quick Events Section */}
      {quickEvents.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Quick Games</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {quickEvents.map((quickEvent) => (
              <Card key={quickEvent.id} className="hover:shadow-lg transition-shadow cursor-pointer border-blue-200">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-2">{quickEvent.name}</CardTitle>
                      <CardDescription className="text-sm">
                        {quickEvent.description}
                      </CardDescription>
                    </div>
                    <div className="flex flex-col gap-2 ml-4">
                      <Badge className="bg-blue-500 text-white">
                        <Trophy className="w-3 h-3 mr-1" />
                        Quick Game
                      </Badge>
                      <Badge className={`${quickEvent.status === 'active' ? 'bg-green-500' : 'bg-gray-500'} text-white`}>
                        {quickEvent.status === 'active' ? 'Live' : 'Completed'}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {new Date(quickEvent.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span>{quickEvent.players.length} players</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Trophy className="h-4 w-4" />
                      <span>Game {quickEvent.currentGame} of {quickEvent.maxGames}</span>
                    </div>
                  </div>
                  
                  <Button 
                    className="w-full mt-4" 
                    onClick={() => navigate(`/event/${quickEvent.id}?tab=scores`)}
                  >
                    <ArrowRight className="h-4 w-4 mr-2" />
                    Continue Game
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Regular Events Section */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {events?.map((event) => (
          <Card key={event.id} className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg mb-2">{event.name}</CardTitle>
                  <CardDescription className="text-sm">
                    {event.description}
                  </CardDescription>
                </div>
                <div className="flex flex-col gap-2 ml-4">
                  <Badge className={`${getEventTypeColor(event.eventType)} text-white`}>
                    <span className="mr-1">{getEventTypeIcon(event.eventType)}</span>
                    {getEventTypeName(event.eventType)}
                  </Badge>
                  <Badge className={`${getStatusColor(event.status)} text-white`}>
                    {getStatusName(event.status)}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>
                    {new Date(event.startDate).toLocaleDateString()} - {new Date(event.endDate).toLocaleDateString()}
                  </span>
                </div>
                
                {event.location && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{event.location}</span>
                  </div>
                )}
                
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span>Max {event.maxPlayers} players</span>
                </div>
                
                {event.entryFee > 0 && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Trophy className="h-4 w-4" />
                    <span>Entry: ${event.entryFee}</span>
                  </div>
                )}
              </div>
              
              <div className="mt-4 pt-4 border-t">
                <Button 
                  onClick={() => navigate(`/event/${event.id}`)}
                  className="w-full"
                >
                  View Event
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {events?.length === 0 && (
        <div className="text-center py-12">
          <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No events found</h3>
          <p className="text-muted-foreground">Check back later for new events!</p>
        </div>
      )}
    </div>
  );
};

export default EventList;
