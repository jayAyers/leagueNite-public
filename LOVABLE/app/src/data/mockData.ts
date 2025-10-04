export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  birthDate: string;
  ssn: string;
  usbcCard: string;
  gender: "M" | "F";
  avatar?: string;
  isCurrentUser?: boolean;
}

export interface Team {
  id: string;
  name: string;
  captain: string;
  captainId: string;
  militaryBackground: boolean;
  squadNumber: number;
  alternateSquads: number[];
  members: string[]; // user IDs
  isUserTeam?: boolean;
}

export interface Event {
  id: string;
  name: string;
  category: string;
  price: number;
  participants: string[]; // user IDs
  maxParticipants?: number;
}

export interface Registration {
  id: string;
  userId: string;
  teamId?: string;
  events: string[];
  status: "pending" | "confirmed" | "paid";
  createdAt: string;
}

export interface Friendship {
  userId: string;
  friendId: string;
}

// Mock Users
export const mockUsers: User[] = [
  {
    id: "user-1",
    firstName: "John",
    lastName: "Rodriguez",
    email: "john.rodriguez@email.com",
    phone: "(555) 123-4567",
    address: "123 Victory Lane",
    city: "Las Vegas",
    state: "NV",
    zip: "89133",
    birthDate: "1985-03-15",
    ssn: "***-**-1234",
    usbcCard: "12345678",
    gender: "M",
    avatar: "🎯",
    isCurrentUser: true
  },
  {
    id: "user-2",
    firstName: "Sarah",
    lastName: "Mitchell",
    email: "sarah.mitchell@email.com",
    phone: "(555) 234-5678",
    address: "456 Strike Street",
    city: "Henderson",
    state: "NV",
    zip: "89052",
    birthDate: "1990-07-22",
    ssn: "***-**-5678",
    usbcCard: "87654321",
    gender: "F",
    avatar: "🏆"
  },
  {
    id: "user-3",
    firstName: "Mike",
    lastName: "Johnson",
    email: "mike.johnson@email.com",
    phone: "(555) 345-6789",
    address: "789 Spare Avenue",
    city: "Las Vegas",
    state: "NV",
    zip: "89101",
    birthDate: "1988-11-08",
    ssn: "***-**-9012",
    usbcCard: "11223344",
    gender: "M",
    avatar: "⚡"
  },
  {
    id: "user-4",
    firstName: "Lisa",
    lastName: "Chen",
    email: "lisa.chen@email.com",
    phone: "(555) 456-7890",
    address: "321 Frame Road",
    city: "Boulder City",
    state: "NV",
    zip: "89005",
    birthDate: "1992-01-30",
    ssn: "***-**-3456",
    usbcCard: "55667788",
    gender: "F",
    avatar: "🎳"
  },
  {
    id: "user-5",
    firstName: "David",
    lastName: "Brown",
    email: "david.brown@email.com",
    phone: "(555) 567-8901",
    address: "654 Pin Street",
    city: "North Las Vegas",
    state: "NV",
    zip: "89030",
    birthDate: "1987-09-12",
    ssn: "***-**-7890",
    usbcCard: "99001122",
    gender: "M",
    avatar: "🚀"
  }
];

// Mock Teams
export const mockTeams: Team[] = [
  {
    id: "team-1",
    name: "Desert Storm",
    captain: "John Rodriguez",
    captainId: "user-1",
    militaryBackground: true,
    squadNumber: 5,
    alternateSquads: [12, 18],
    members: ["user-1", "user-2", "user-3"],
    isUserTeam: true
  },
  {
    id: "team-2", 
    name: "Vegas Thunder",
    captain: "Mike Johnson",
    captainId: "user-3",
    militaryBackground: false,
    squadNumber: 8,
    alternateSquads: [15, 22],
    members: ["user-3", "user-4", "user-5"]
  },
  {
    id: "team-3",
    name: "Strike Force Alpha",
    captain: "Sarah Mitchell", 
    captainId: "user-2",
    militaryBackground: true,
    squadNumber: 12,
    alternateSquads: [7, 19],
    members: ["user-2", "user-4"]
  }
];

// Mock Events
export const mockEvents: Event[] = [
  {
    id: "event-1",
    name: "Team Event (4 person)",
    category: "Team Events",
    price: 200,
    participants: ["user-1", "user-2", "user-3", "user-4"],
    maxParticipants: 100
  },
  {
    id: "event-2",
    name: "Doubles Event",
    category: "Team Events", 
    price: 150,
    participants: ["user-1", "user-2", "user-5"],
    maxParticipants: 80
  },
  {
    id: "event-3",
    name: "Singles Event",
    category: "Individual Events",
    price: 120,
    participants: ["user-1", "user-3", "user-4", "user-5"],
    maxParticipants: 60
  },
  {
    id: "event-4",
    name: "All Events Scratch",
    category: "Individual Events",
    price: 250,
    participants: ["user-2", "user-3"],
    maxParticipants: 40
  },
  {
    id: "event-5",
    name: "Military Appreciation Event",
    category: "Special Events",
    price: 100,
    participants: ["user-1", "user-2"],
    maxParticipants: 30
  }
];

// Mock Registrations
export const mockRegistrations: Registration[] = [
  {
    id: "reg-1",
    userId: "user-2",
    teamId: "team-3",
    events: ["event-1", "event-4", "event-5"],
    status: "confirmed",
    createdAt: "2024-12-15T10:30:00Z"
  },
  {
    id: "reg-2", 
    userId: "user-3",
    teamId: "team-2",
    events: ["event-2", "event-3"],
    status: "pending",
    createdAt: "2024-12-20T14:15:00Z"
  }
];

// Mock Friendships
export const mockFriendships: Friendship[] = [
  { userId: "user-1", friendId: "user-2" },
  { userId: "user-1", friendId: "user-3" },
  { userId: "user-1", friendId: "user-4" },
  { userId: "user-2", friendId: "user-1" },
  { userId: "user-2", friendId: "user-4" },
  { userId: "user-3", friendId: "user-1" },
  { userId: "user-3", friendId: "user-5" },
  { userId: "user-4", friendId: "user-1" },
  { userId: "user-4", friendId: "user-2" },
  { userId: "user-5", friendId: "user-3" }
];

// Helper functions
export const getCurrentUser = (): User | null => {
  return mockUsers.find(user => user.isCurrentUser) || null;
};

export const getUserById = (id: string): User | null => {
  return mockUsers.find(user => user.id === id) || null;
};

export const getTeamById = (id: string): Team | null => {
  return mockTeams.find(team => team.id === id) || null;
};

export const getUserTeams = (userId: string): Team[] => {
  return mockTeams.filter(team => team.members.includes(userId));
};

export const getUserFriends = (userId: string): User[] => {
  const friendIds = mockFriendships
    .filter(friendship => friendship.userId === userId)
    .map(friendship => friendship.friendId);
  
  return mockUsers.filter(user => friendIds.includes(user.id));
};

export const getEventParticipants = (eventId: string): User[] => {
  const event = mockEvents.find(e => e.id === eventId);
  if (!event) return [];
  
  return mockUsers.filter(user => event.participants.includes(user.id));
};

export const getFriendsInEvent = (userId: string, eventId: string): User[] => {
  const friends = getUserFriends(userId);
  const participants = getEventParticipants(eventId);
  
  return friends.filter(friend => participants.some(p => p.id === friend.id));
};

// Equipment data
export interface Equipment {
  id: string;
  name: string;
  brand: string;
  type: "ball" | "shoes" | "bag" | "accessories";
  price: number;
  description: string;
  rating: number;
}

// Alley data
export interface Alley {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  lanes: number;
  amenities: string[];
  rating: number;
}

// Pro Shop data
export interface ProShop {
  id: string;
  name: string;
  alleyId?: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  services: string[];
  rating: number;
}

// League data
export interface League {
  id: string;
  name: string;
  alleyId: string;
  season: string;
  division: string;
  format: string;
  participants: string[];
  startDate: string;
  endDate: string;
}

// Mock Equipment
export const mockEquipment: Equipment[] = [
  {
    id: "eq-1",
    name: "Storm IQ Tour Emerald",
    brand: "Storm",
    type: "ball",
    price: 189.99,
    description: "High-performance bowling ball with R2S Pearl coverstock",
    rating: 4.8
  },
  {
    id: "eq-2", 
    name: "Dexter SST 8 Pro",
    brand: "Dexter",
    type: "shoes",
    price: 149.99,
    description: "Professional bowling shoes with interchangeable soles",
    rating: 4.6
  },
  {
    id: "eq-3",
    name: "Storm Rolling Thunder 4-Ball Roller",
    brand: "Storm",
    type: "bag",
    price: 299.99,
    description: "Premium 4-ball roller bag with smooth-rolling wheels",
    rating: 4.7
  }
];

// Mock Alleys
export const mockAlleys: Alley[] = [
  {
    id: "alley-1",
    name: "Strike Zone Bowling Center",
    address: "1234 Bowling Boulevard",
    city: "Las Vegas",
    state: "NV",
    zip: "89123",
    phone: "(702) 555-0101",
    lanes: 48,
    amenities: ["Pro Shop", "Snack Bar", "Arcade", "Party Rooms"],
    rating: 4.5
  },
  {
    id: "alley-2",
    name: "Desert Lanes",
    address: "5678 Pin Avenue",
    city: "Henderson",
    state: "NV", 
    zip: "89052",
    phone: "(702) 555-0202",
    lanes: 32,
    amenities: ["Pro Shop", "Restaurant", "Bar", "Cosmic Bowling"],
    rating: 4.3
  }
];

// Mock Pro Shops
export const mockProShops: ProShop[] = [
  {
    id: "shop-1",
    name: "Strike Zone Pro Shop",
    alleyId: "alley-1",
    address: "1234 Bowling Boulevard",
    city: "Las Vegas",
    state: "NV",
    zip: "89123",
    phone: "(702) 555-0103",
    services: ["Ball Drilling", "Equipment Sales", "Repairs", "Fitting"],
    rating: 4.6
  },
  {
    id: "shop-2",
    name: "Perfect Strike Pro Shop",
    address: "9876 Strike Street",
    city: "Las Vegas",
    state: "NV",
    zip: "89101",
    phone: "(702) 555-0104",
    services: ["Ball Drilling", "Custom Layouts", "Equipment Sales"],
    rating: 4.8
  }
];

// Mock Leagues
export const mockLeagues: League[] = [
  {
    id: "league-1",
    name: "Tuesday Night Mixed League",
    alleyId: "alley-1",
    season: "Fall 2024",
    division: "Mixed",
    format: "4-person teams",
    participants: ["user-1", "user-2", "user-3", "user-4"],
    startDate: "2024-09-03",
    endDate: "2024-12-17"
  },
  {
    id: "league-2",
    name: "Sunday Scratch League",
    alleyId: "alley-2",
    season: "Fall 2024",
    division: "Scratch",
    format: "Individual",
    participants: ["user-2", "user-3", "user-5"],
    startDate: "2024-09-01",
    endDate: "2024-12-15"
  }
];

// Search function
export const searchAll = (query: string) => {
  const lowerQuery = query.toLowerCase();
  
  const users = mockUsers.filter(user => 
    `${user.firstName} ${user.lastName}`.toLowerCase().includes(lowerQuery) ||
    user.email.toLowerCase().includes(lowerQuery)
  );
  
  const teams = mockTeams.filter(team =>
    team.name.toLowerCase().includes(lowerQuery) ||
    team.captain.toLowerCase().includes(lowerQuery)
  );
  
  const tournaments = mockEvents.filter(event =>
    event.name.toLowerCase().includes(lowerQuery) ||
    event.category.toLowerCase().includes(lowerQuery)
  );
  
  const leagues = mockLeagues.filter(league =>
    league.name.toLowerCase().includes(lowerQuery) ||
    league.division.toLowerCase().includes(lowerQuery) ||
    league.format.toLowerCase().includes(lowerQuery)
  );
  
  const equipment = mockEquipment.filter(item =>
    item.name.toLowerCase().includes(lowerQuery) ||
    item.brand.toLowerCase().includes(lowerQuery) ||
    item.type.toLowerCase().includes(lowerQuery)
  );
  
  const alleys = mockAlleys.filter(alley =>
    alley.name.toLowerCase().includes(lowerQuery) ||
    alley.city.toLowerCase().includes(lowerQuery) ||
    alley.amenities.some(amenity => amenity.toLowerCase().includes(lowerQuery))
  );
  
  const proShops = mockProShops.filter(shop =>
    shop.name.toLowerCase().includes(lowerQuery) ||
    shop.city.toLowerCase().includes(lowerQuery) ||
    shop.services.some(service => service.toLowerCase().includes(lowerQuery))
  );
  
  return {
    users,
    teams,
    tournaments,
    leagues,
    equipment,
    alleys,
    proShops
  };
};

export const checkExistingRegistration = (userId: string): Registration | null => {
  return mockRegistrations.find(reg => reg.userId === userId) || null;
};