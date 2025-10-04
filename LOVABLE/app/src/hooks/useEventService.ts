import { useState, useEffect, useCallback } from 'react';
import EventService, { 
  EventSeries, 
  Event, 
  Participant, 
  EventGame, 
  EventRegistration,
  EventSeriesRegistration 
} from '../services/eventService';

// Generic hook for API calls with loading and error states
export function useApiCall<T>(
  apiCall: () => Promise<T>,
  dependencies: any[] = []
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiCall();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, dependencies);

  useEffect(() => {
    execute();
  }, [execute]);

  return { data, loading, error, refetch: execute };
}

// Event Series Hooks
export function useEventSeries() {
  return useApiCall(() => EventService.getEventSeries());
}

export function useEventSeriesById(id: string) {
  return useApiCall(() => EventService.getEventSeriesById(id), [id]);
}

// Event Hooks
export function useEvents() {
  return useApiCall(() => EventService.getEvents());
}

export function useEventById(id: string) {
  return useApiCall(() => EventService.getEventById(id), [id]);
}

// Participant Hooks
export function useParticipants() {
  return useApiCall(() => EventService.getParticipants());
}

export function useParticipantById(id: string) {
  return useApiCall(() => EventService.getParticipantById(id), [id]);
}

// Event Game Hooks
export function useEventGames(params?: {
  eventId?: string;
  roundId?: string;
  userId?: string;
  participantId?: string;
}) {
  return useApiCall(() => EventService.getEventGames(params), [params]);
}

export function useEventGameById(id: string) {
  return useApiCall(() => EventService.getEventGameById(id), [id]);
}

// Mutation Hooks (for create/update/delete operations)
export function useEventMutations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createEvent = useCallback(async (event: Partial<Event>) => {
    try {
      setLoading(true);
      setError(null);
      const result = await EventService.createEvent(event);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create event';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateEvent = useCallback(async (id: string, event: Partial<Event>) => {
    try {
      setLoading(true);
      setError(null);
      const result = await EventService.updateEvent(id, event);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update event';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteEvent = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      await EventService.deleteEvent(id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete event';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    createEvent,
    updateEvent,
    deleteEvent,
  };
}

export function useEventSeriesMutations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createEventSeries = useCallback(async (eventSeries: Partial<EventSeries>) => {
    try {
      setLoading(true);
      setError(null);
      const result = await EventService.createEventSeries(eventSeries);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create event series';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateEventSeries = useCallback(async (id: string, eventSeries: Partial<EventSeries>) => {
    try {
      setLoading(true);
      setError(null);
      const result = await EventService.updateEventSeries(id, eventSeries);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update event series';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteEventSeries = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      await EventService.deleteEventSeries(id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete event series';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    createEventSeries,
    updateEventSeries,
    deleteEventSeries,
  };
}

export function useParticipantMutations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createParticipant = useCallback(async (participant: Partial<Participant>) => {
    try {
      setLoading(true);
      setError(null);
      const result = await EventService.createParticipant(participant);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create participant';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateParticipant = useCallback(async (id: string, participant: Partial<Participant>) => {
    try {
      setLoading(true);
      setError(null);
      const result = await EventService.updateParticipant(id, participant);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update participant';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteParticipant = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      await EventService.deleteParticipant(id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete participant';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    createParticipant,
    updateParticipant,
    deleteParticipant,
  };
}

export function useEventRegistrationMutations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const registerForEvent = useCallback(async (eventId: string, registration: {
    userId?: string;
    participantId?: string;
    registrationType?: number;
    entryFeePaid?: number;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const result = await EventService.registerForEvent(eventId, registration);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to register for event';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const addParticipantToEvent = useCallback(async (eventId: string, participant: {
    name: string;
    email?: string;
    phone?: string;
    participantType?: number;
    participantAssociationType?: number;
    participantAssociationId?: string;
    participantAssociationName?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const result = await EventService.addParticipantToEvent(eventId, participant);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add participant to event';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    registerForEvent,
    addParticipantToEvent,
  };
}

export function useEventGameMutations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createEventGame = useCallback(async (game: Partial<EventGame>) => {
    try {
      setLoading(true);
      setError(null);
      const result = await EventService.createEventGame(game);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create event game';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateEventGame = useCallback(async (id: string, game: Partial<EventGame>) => {
    try {
      setLoading(true);
      setError(null);
      const result = await EventService.updateEventGame(id, game);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update event game';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteEventGame = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      await EventService.deleteEventGame(id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete event game';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    createEventGame,
    updateEventGame,
    deleteEventGame,
  };
}

// Search Hook
export function useParticipantSearch(query: string) {
  const [results, setResults] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const searchResults = await EventService.searchParticipants(searchQuery);
      setResults(searchResults);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      search(query);
    }, 300); // Debounce search

    return () => clearTimeout(timeoutId);
  }, [query, search]);

  return { results, loading, error };
}
