// Event type utilities for categorizing events by page/functionality

export enum EventType {
  // Core Competition Types
  Tournament = 1,
  League = 2,
  Casual = 3,
  Practice = 4,
  
  // Professional/Exhibition Types
  ProAm = 5,
  Exhibition = 6,
  DemoDay = 7,
  
  // Business/Educational Types
  Conference = 8,
  Workshop = 9,
  Meeting = 10,
  
  // Special Event Types
  SidePot = 11,
  Charity = 12,
  Corporate = 13,
  Birthday = 14,
  Youth = 15,
  
  // Competition Formats
  Stepladder = 16,
  MatchPlay = 17,
  Scratch = 18,
  Handicap = 19
}

export interface EventTypeInfo {
  id: number;
  name: string;
  description: string;
  category: 'play' | 'events' | 'both';
  icon: string;
  color: string;
}

export const EVENT_TYPES: Record<EventType, EventTypeInfo> = {
  [EventType.Tournament]: {
    id: EventType.Tournament,
    name: 'Tournament',
    description: 'Competitive tournaments with brackets/elimination',
    category: 'events',
    icon: '🏆',
    color: 'bg-yellow-500'
  },
  [EventType.League]: {
    id: EventType.League,
    name: 'League',
    description: 'Regular league play with standings',
    category: 'events',
    icon: '🥇',
    color: 'bg-blue-500'
  },
  [EventType.Casual]: {
    id: EventType.Casual,
    name: 'Casual',
    description: 'Informal, fun bowling',
    category: 'play',
    icon: '🎳',
    color: 'bg-green-500'
  },
  [EventType.Practice]: {
    id: EventType.Practice,
    name: 'Practice',
    description: 'Practice sessions, open bowling',
    category: 'play',
    icon: '🎯',
    color: 'bg-purple-500'
  },
  [EventType.ProAm]: {
    id: EventType.ProAm,
    name: 'ProAm',
    description: 'Professional-Amateur events',
    category: 'events',
    icon: '⭐',
    color: 'bg-red-500'
  },
  [EventType.Exhibition]: {
    id: EventType.Exhibition,
    name: 'Exhibition',
    description: 'Exhibition matches, demos',
    category: 'events',
    icon: '🎪',
    color: 'bg-orange-500'
  },
  [EventType.DemoDay]: {
    id: EventType.DemoDay,
    name: 'Demo Day',
    description: 'Product demonstrations, equipment testing',
    category: 'events',
    icon: '🔧',
    color: 'bg-gray-500'
  },
  [EventType.Conference]: {
    id: EventType.Conference,
    name: 'Conference',
    description: 'Industry conferences, seminars',
    category: 'events',
    icon: '🏢',
    color: 'bg-indigo-500'
  },
  [EventType.Workshop]: {
    id: EventType.Workshop,
    name: 'Workshop',
    description: 'Training workshops, clinics',
    category: 'events',
    icon: '📚',
    color: 'bg-teal-500'
  },
  [EventType.Meeting]: {
    id: EventType.Meeting,
    name: 'Meeting',
    description: 'Business meetings, networking',
    category: 'events',
    icon: '🤝',
    color: 'bg-slate-500'
  },
  [EventType.SidePot]: {
    id: EventType.SidePot,
    name: 'Side Pot',
    description: 'Side tournaments, mini-events',
    category: 'events',
    icon: '💰',
    color: 'bg-emerald-500'
  },
  [EventType.Charity]: {
    id: EventType.Charity,
    name: 'Charity',
    description: 'Charity events, fundraisers',
    category: 'events',
    icon: '❤️',
    color: 'bg-pink-500'
  },
  [EventType.Corporate]: {
    id: EventType.Corporate,
    name: 'Corporate',
    description: 'Corporate team building',
    category: 'events',
    icon: '🏢',
    color: 'bg-cyan-500'
  },
  [EventType.Birthday]: {
    id: EventType.Birthday,
    name: 'Birthday',
    description: 'Birthday parties, celebrations',
    category: 'events',
    icon: '🎂',
    color: 'bg-rose-500'
  },
  [EventType.Youth]: {
    id: EventType.Youth,
    name: 'Youth',
    description: 'Youth programs, junior leagues',
    category: 'events',
    icon: '👶',
    color: 'bg-amber-500'
  },
  [EventType.Stepladder]: {
    id: EventType.Stepladder,
    name: 'Stepladder',
    description: 'Stepladder format tournaments',
    category: 'events',
    icon: '🪜',
    color: 'bg-violet-500'
  },
  [EventType.MatchPlay]: {
    id: EventType.MatchPlay,
    name: 'Match Play',
    description: 'Head-to-head match play',
    category: 'events',
    icon: '⚔️',
    color: 'bg-red-600'
  },
  [EventType.Scratch]: {
    id: EventType.Scratch,
    name: 'Scratch',
    description: 'Scratch (no handicap) events',
    category: 'events',
    icon: '🎯',
    color: 'bg-blue-600'
  },
  [EventType.Handicap]: {
    id: EventType.Handicap,
    name: 'Handicap',
    description: 'Handicap events',
    category: 'events',
    icon: '⚖️',
    color: 'bg-green-600'
  }
};

// Helper functions
export const getEventTypesForPage = (page: 'play' | 'events' | 'both'): EventTypeInfo[] => {
  return Object.values(EVENT_TYPES).filter(type => 
    type.category === page || type.category === 'both'
  );
};

export const getEventTypeInfo = (eventType: number): EventTypeInfo | undefined => {
  return EVENT_TYPES[eventType as EventType];
};

export const getEventTypeName = (eventType: number): string => {
  return getEventTypeInfo(eventType)?.name || 'Unknown';
};

export const getEventTypeIcon = (eventType: number): string => {
  return getEventTypeInfo(eventType)?.icon || '❓';
};

export const getEventTypeColor = (eventType: number): string => {
  return getEventTypeInfo(eventType)?.color || 'bg-gray-500';
};
