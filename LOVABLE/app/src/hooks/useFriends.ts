import { useState, useEffect, useCallback } from 'react';
import FriendsService, { Friend, FriendRequest, UserSearch } from '@/services/friendsService';

export const useFriends = () => {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const friendsService = FriendsService.getInstance();

  // Load friends list
  const loadFriends = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      console.log('🔧 useFriends: Loading friends list');
      const friendsList = await friendsService.getFriends();
      setFriends(friendsList);
      console.log('🔧 useFriends: Loaded friends:', friendsList.length);
    } catch (err) {
      console.error('🔧 useFriends: Error loading friends:', err);
      setError(err instanceof Error ? err.message : 'Failed to load friends');
    } finally {
      setLoading(false);
    }
  }, [friendsService]);

  // Load friend requests
  const loadFriendRequests = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      console.log('🔧 useFriends: Loading friend requests');
      const requests = await friendsService.getFriendRequests();
      setFriendRequests(requests);
      console.log('🔧 useFriends: Loaded friend requests:', requests.length);
    } catch (err) {
      console.error('🔧 useFriends: Error loading friend requests:', err);
      setError(err instanceof Error ? err.message : 'Failed to load friend requests');
    } finally {
      setLoading(false);
    }
  }, [friendsService]);

  // Send friend request
  const sendFriendRequest = useCallback(async (addresseeId: string, message?: string) => {
    setError(null);

    try {
      console.log('🔧 useFriends: Sending friend request to:', addresseeId);
      await friendsService.sendFriendRequest({ addresseeId, message });
      console.log('🔧 useFriends: Friend request sent successfully');
      
      // Reload friend requests to show the sent request
      await loadFriendRequests();
      
      return true;
    } catch (err) {
      console.error('🔧 useFriends: Error sending friend request:', err);
      setError(err instanceof Error ? err.message : 'Failed to send friend request');
      return false;
    }
  }, [friendsService, loadFriendRequests]);

  // Accept friend request
  const acceptFriendRequest = useCallback(async (requestId: string) => {
    setError(null);

    try {
      console.log('🔧 useFriends: Accepting friend request:', requestId);
      await friendsService.acceptFriendRequest(requestId);
      console.log('🔧 useFriends: Friend request accepted successfully');
      
      // Reload both friends and requests
      await Promise.all([loadFriends(), loadFriendRequests()]);
      
      return true;
    } catch (err) {
      console.error('🔧 useFriends: Error accepting friend request:', err);
      setError(err instanceof Error ? err.message : 'Failed to accept friend request');
      return false;
    }
  }, [friendsService, loadFriends, loadFriendRequests]);

  // Decline friend request
  const declineFriendRequest = useCallback(async (requestId: string) => {
    setError(null);

    try {
      console.log('🔧 useFriends: Declining friend request:', requestId);
      await friendsService.declineFriendRequest(requestId);
      console.log('🔧 useFriends: Friend request declined successfully');
      
      // Reload friend requests
      await loadFriendRequests();
      
      return true;
    } catch (err) {
      console.error('🔧 useFriends: Error declining friend request:', err);
      setError(err instanceof Error ? err.message : 'Failed to decline friend request');
      return false;
    }
  }, [friendsService, loadFriendRequests]);

  // Remove friend
  const removeFriend = useCallback(async (friendId: string) => {
    setError(null);

    try {
      console.log('🔧 useFriends: Removing friend:', friendId);
      await friendsService.removeFriend(friendId);
      console.log('🔧 useFriends: Friend removed successfully');
      
      // Reload friends list
      await loadFriends();
      
      return true;
    } catch (err) {
      console.error('🔧 useFriends: Error removing friend:', err);
      setError(err instanceof Error ? err.message : 'Failed to remove friend');
      return false;
    }
  }, [friendsService, loadFriends]);

  // Search users
  const searchUsers = useCallback(async (query: string): Promise<UserSearch[]> => {
    if (!query || query.length < 2) {
      return [];
    }

    try {
      console.log('🔧 useFriends: Searching users with query:', query);
      const users = await friendsService.searchUsers(query);
      console.log('🔧 useFriends: Found users:', users.length);
      return users;
    } catch (err) {
      console.error('🔧 useFriends: Error searching users:', err);
      setError(err instanceof Error ? err.message : 'Failed to search users');
      return [];
    }
  }, [friendsService]);

  // Check if user is a friend
  const isFriend = useCallback((userId: string): boolean => {
    return friends.some(friend => friend.id === userId);
  }, [friends]);

  // Get friend by ID
  const getFriendById = useCallback((friendId: string): Friend | undefined => {
    return friends.find(friend => friend.id === friendId);
  }, [friends]);

  // Test authentication
  const testAuth = useCallback(async () => {
    try {
      console.log('🔧 useFriends: Testing authentication');
      const result = await friendsService.testAuth();
      console.log('🔧 useFriends: Auth test result:', result);
      return result;
    } catch (err) {
      console.error('🔧 useFriends: Auth test failed:', err);
      setError(err instanceof Error ? err.message : 'Authentication test failed');
      return null;
    }
  }, [friendsService]);

  // Load initial data
  useEffect(() => {
    // Test auth first, then load data
    testAuth().then(() => {
      loadFriends();
      loadFriendRequests();
    });
  }, [testAuth, loadFriends, loadFriendRequests]);

  return {
    // State
    friends,
    friendRequests,
    loading,
    error,
    
    // Actions
    loadFriends,
    loadFriendRequests,
    sendFriendRequest,
    acceptFriendRequest,
    declineFriendRequest,
    removeFriend,
    searchUsers,
    
    // Utilities
    isFriend,
    getFriendById,
    
    // Computed
    friendsCount: friends.length,
    pendingRequestsCount: friendRequests.length
  };
};
