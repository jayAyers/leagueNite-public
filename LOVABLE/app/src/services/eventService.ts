import { getMainApiUrl, initializeConfig } from '../lib/configManager';
import { getApiUrl } from '../lib/apiConfig';

// Types for our new event system
export interface EventSeries {
  id: string;
  name: string;
  description?: string;
  venue?: string;
  venueAddress?: string;
  startDate: string;
  endDate: string;
  status: string;
  organizerId?: string;
  contactEmail?: string;
  contactPhone?: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  events?: Event[];
  seriesRegistrations?: EventSeriesRegistration[];
  organizers?: EventSeriesOrganizer[];
  messages?: EventSeriesMessage[];
}

export interface Event {
  id: string;
  name: string;
  description?: string;
  eventType: number;
  category: string;
  status: number;
  location?: string;
  venueAddress?: string;
  contactPhone?: string;
  contactEmail?: string;
  startDate: string;
  endDate: string;
  startTime?: string;
  registrationDeadline?: string;
  maxPlayers: number;
  entryFee: number;
  prizePool: number;
  tournamentFormat?: string;
  createdBy?: string;
  eventSeriesId?: string;
  eventSeries?: EventSeries;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  rounds?: EventRound[];
  registrations?: EventRegistration[];
  games?: EventGame[];
  seriesTotals?: SeriesTotal[];
}

export interface EventRound {
  id: string;
  eventId: string;
  event?: Event;
  roundNumber: number;
  name: string;
  roundType: string;
  gamesPerSeries: number;
  status: string;
  cutLine?: string;
  participants: number;
  handicapPercentage: number;
  scheduledStart?: string;
  actualStart?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  games?: EventGame[];
  seriesTotals?: SeriesTotal[];
}

export interface Participant {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  participantAssociationType: number;
  participantAssociationId?: string;
  participantAssociationName?: string;
  participantType: number;
  userId?: string;
  user?: any; // ApplicationUser
  createdAt: string;
  updatedAt: string;
  eventRegistrations?: EventRegistration[];
  games?: EventGame[];
  seriesTotals?: SeriesTotal[];
}

export interface EventRegistration {
  id: string;
  eventId: string;
  event?: Event;
  userId?: string;
  user?: any; // ApplicationUser
  participantId?: string;
  participant?: Participant;
  registrationType: number;
  registrationStatus: number;
  registrationDate: string;
  entryFeePaid: number;
  paymentStatus: number;
  seedPosition?: number;
  qualifyingScore?: number;
  createdAt: string;
  updatedAt: string;
}

export interface EventSeriesRegistration {
  id: string;
  eventSeriesId: string;
  eventSeries?: EventSeries;
  userId?: string;
  user?: any; // ApplicationUser
  participantId?: string;
  participant?: Participant;
  registrationType: number;
  registrationStatus: number;
  registrationDate: string;
  totalEntryFee: number;
  paymentStatus: number;
  notes?: string;
  isVip: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EventSeriesOrganizer {
  id: string;
  eventSeriesId: string;
  eventSeries?: EventSeries;
  userId: string;
  user?: any; // ApplicationUser
  role: string;
  responsibilities?: string;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EventSeriesMessage {
  id: string;
  eventSeriesId: string;
  eventSeries?: EventSeries;
  authorId: string;
  author?: any; // ApplicationUser
  content: string;
  messageType: string;
  location?: string;
  relatedEvent?: string;
  isPinned: boolean;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  replies?: EventSeriesMessageReply[];
}

export interface EventSeriesMessageReply {
  id: string;
  messageId: string;
  message?: EventSeriesMessage;
  authorId: string;
  author?: any; // ApplicationUser
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface EventGame {
  id: string;
  eventId: string;
  event?: Event;
  roundId?: string;
  round?: EventRound;
  userId?: string;
  user?: any; // ApplicationUser
  participantId?: string;
  participant?: Participant;
  gameNumber: number;
  score: number;
  handicapScore: number;
  isCompleted: boolean;
  laneNumber?: number;
  pairNumber?: number;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SeriesTotal {
  id: string;
  eventId: string;
  event?: Event;
  roundId?: string;
  round?: EventRound;
  userId?: string;
  user?: any; // ApplicationUser
  participantId?: string;
  participant?: Participant;
  scratchTotal: number;
  handicapTotal: number;
  gamesBowled: number;
  average: number;
  currentPosition: number;
  positionChange: number;
  createdAt: string;
  updatedAt: string;
}

export interface UsbcProfile {
  id: string;
  userId: string;
  user?: any; // ApplicationUser
  usbcId: string;
  usbcVerified: boolean;
  verificationDate?: string;
  memberSince?: string;
  currentAverage?: number;
  highGame?: number;
  highSeries?: number;
  isActive: boolean;
  createdAt: string;
}

// API Service Functions
export class EventService {
  // Event Series
  static async getEventSeries(): Promise<EventSeries[]> {
    const url = await getApiUrl('/api/eventseries');
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch event series: ${response.statusText}`);
    }
    return response.json();
  }

  static async getEventSeriesById(id: string): Promise<EventSeries> {
    const url = await getApiUrl(`/api/eventseries/${id}`);
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch event series: ${response.statusText}`);
    }
    return response.json();
  }

  static async createEventSeries(eventSeries: Partial<EventSeries>): Promise<EventSeries> {
    const url = await getApiUrl('/api/eventseries');
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventSeries),
    });
    if (!response.ok) {
      throw new Error(`Failed to create event series: ${response.statusText}`);
    }
    return response.json();
  }

  static async updateEventSeries(id: string, eventSeries: Partial<EventSeries>): Promise<EventSeries> {
    const url = await getApiUrl(`/api/eventseries/${id}`);
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventSeries),
    });
    if (!response.ok) {
      throw new Error(`Failed to update event series: ${response.statusText}`);
    }
    return response.json();
  }

  static async deleteEventSeries(id: string): Promise<void> {
    const url = await getApiUrl(`/api/eventseries/${id}`);
    const response = await fetch(url, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error(`Failed to delete event series: ${response.statusText}`);
    }
  }

  // Events
  static async getEvents(): Promise<Event[]> {
    await initializeConfig();
    const baseUrl = getMainApiUrl();
    const url = `${baseUrl}/api/events`;
    
    console.log('🔧 EventService: Fetching events from:', url);
    
    const response = await fetch(url);
    if (!response.ok) {
      console.error('🔧 EventService: Failed to fetch events:', response.status, response.statusText);
      throw new Error(`Failed to fetch events: ${response.statusText}`);
    }
    return response.json();
  }

  static async getEventById(id: string): Promise<Event> {
    await initializeConfig();
    const baseUrl = getMainApiUrl();
    const url = `${baseUrl}/api/events/${id}`;
    
    console.log('🔧 EventService: Fetching event from:', url);
    
    const response = await fetch(url);
    if (!response.ok) {
      console.error('🔧 EventService: Failed to fetch event:', response.status, response.statusText);
      throw new Error(`Failed to fetch event: ${response.statusText}`);
    }
    return response.json();
  }

  static async createEvent(event: Partial<Event>): Promise<Event> {
    const url = await getApiUrl('/api/events');
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(event),
    });
    if (!response.ok) {
      throw new Error(`Failed to create event: ${response.statusText}`);
    }
    return response.json();
  }

  static async updateEvent(id: string, event: Partial<Event>): Promise<Event> {
    const url = await getApiUrl(`/api/events/${id}`);
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(event),
    });
    if (!response.ok) {
      throw new Error(`Failed to update event: ${response.statusText}`);
    }
    return response.json();
  }

  static async deleteEvent(id: string): Promise<void> {
    const url = await getApiUrl(`/api/events/${id}`);
    const response = await fetch(url, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error(`Failed to delete event: ${response.statusText}`);
    }
  }

  // Participants
  static async getParticipants(): Promise<Participant[]> {
    const url = await getApiUrl('/api/participants');
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch participants: ${response.statusText}`);
    }
    return response.json();
  }

  static async getParticipantById(id: string): Promise<Participant> {
    const url = await getApiUrl(`/api/participants/${id}`);
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch participant: ${response.statusText}`);
    }
    return response.json();
  }

  static async createParticipant(participant: Partial<Participant>): Promise<Participant> {
    const url = await getApiUrl('/api/participants');
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(participant),
    });
    if (!response.ok) {
      throw new Error(`Failed to create participant: ${response.statusText}`);
    }
    return response.json();
  }

  static async updateParticipant(id: string, participant: Partial<Participant>): Promise<Participant> {
    const url = await getApiUrl(`/api/participants/${id}`);
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(participant),
    });
    if (!response.ok) {
      throw new Error(`Failed to update participant: ${response.statusText}`);
    }
    return response.json();
  }

  static async deleteParticipant(id: string): Promise<void> {
    const url = await getApiUrl(`/api/participants/${id}`);
    const response = await fetch(url, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error(`Failed to delete participant: ${response.statusText}`);
    }
  }

  // Event Games
  static async getEventGames(params?: {
    eventId?: string;
    roundId?: string;
    userId?: string;
    participantId?: string;
  }): Promise<EventGame[]> {
    const searchParams = new URLSearchParams();
    if (params?.eventId) searchParams.append('eventId', params.eventId);
    if (params?.roundId) searchParams.append('roundId', params.roundId);
    if (params?.userId) searchParams.append('userId', params.userId);
    if (params?.participantId) searchParams.append('participantId', params.participantId);

    const url = await getApiUrl(`/api/eventgames?${searchParams.toString()}`);
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch event games: ${response.statusText}`);
    }
    return response.json();
  }

  static async getEventGameById(id: string): Promise<EventGame> {
    const url = await getApiUrl(`/api/eventgames/${id}`);
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch event game: ${response.statusText}`);
    }
    return response.json();
  }

  static async createEventGame(game: Partial<EventGame>): Promise<EventGame> {
    const url = await getApiUrl('/api/eventgames');
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(game),
    });
    if (!response.ok) {
      throw new Error(`Failed to create event game: ${response.statusText}`);
    }
    return response.json();
  }

  static async updateEventGame(id: string, game: Partial<EventGame>): Promise<EventGame> {
    const url = await getApiUrl(`/api/eventgames/${id}`);
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(game),
    });
    if (!response.ok) {
      throw new Error(`Failed to update event game: ${response.statusText}`);
    }
    return response.json();
  }

  static async deleteEventGame(id: string): Promise<void> {
    const url = await getApiUrl(`/api/eventgames/${id}`);
    const response = await fetch(url, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error(`Failed to delete event game: ${response.statusText}`);
    }
  }

  // Event Registration
  static async registerForEvent(eventId: string, registration: {
    userId?: string;
    participantId?: string;
    registrationType?: number;
    entryFeePaid?: number;
  }): Promise<EventRegistration> {
    const url = await getApiUrl(`/api/events/${eventId}/register`);
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(registration),
    });
    if (!response.ok) {
      throw new Error(`Failed to register for event: ${response.statusText}`);
    }
    return response.json();
  }

  static async addParticipantToEvent(eventId: string, participant: {
    name: string;
    email?: string;
    phone?: string;
    participantType?: number;
    participantAssociationType?: number;
    participantAssociationId?: string;
    participantAssociationName?: string;
  }): Promise<EventRegistration> {
    const url = await getApiUrl(`/api/events/${eventId}/participants`);
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(participant),
    });
    if (!response.ok) {
      throw new Error(`Failed to add participant to event: ${response.statusText}`);
    }
    return response.json();
  }

  // Event Series Registration
  static async registerForEventSeries(eventSeriesId: string, registration: {
    userId?: string;
    participantId?: string;
    registrationType?: number;
    totalEntryFee?: number;
    notes?: string;
    isVip?: boolean;
  }): Promise<EventSeriesRegistration> {
    const url = await getApiUrl(`/api/eventseries/${eventSeriesId}/register`);
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(registration),
    });
    if (!response.ok) {
      throw new Error(`Failed to register for event series: ${response.statusText}`);
    }
    return response.json();
  }

  // Search and Utility Functions
  static async searchParticipants(query: string): Promise<Participant[]> {
    const url = await getApiUrl(`/api/participants/search?q=${encodeURIComponent(query)}`);
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to search participants: ${response.statusText}`);
    }
    return response.json();
  }

  static async linkUserToParticipant(participantId: string, userId: string): Promise<Participant> {
    const url = await getApiUrl(`/api/participants/${participantId}/link`);
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId }),
    });
    if (!response.ok) {
      throw new Error(`Failed to link user to participant: ${response.statusText}`);
    }
    return response.json();
  }

  static async unlinkUserFromParticipant(participantId: string): Promise<Participant> {
    const url = await getApiUrl(`/api/participants/${participantId}/unlink`);
    const response = await fetch(url, {
      method: 'POST',
    });
    if (!response.ok) {
      throw new Error(`Failed to unlink user from participant: ${response.statusText}`);
    }
    return response.json();
  }

  static async checkEventConflicts(eventSeriesId: string, startDate: string, endDate: string): Promise<{
    hasConflicts: boolean;
    conflictingEvents: Event[];
  }> {
    const url = await getApiUrl(`/api/eventseries/${eventSeriesId}/conflicts`);
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ startDate, endDate }),
    });
    if (!response.ok) {
      throw new Error(`Failed to check event conflicts: ${response.statusText}`);
    }
    return response.json();
  }
}

export default EventService;
