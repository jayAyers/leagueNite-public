import React, { useState } from 'react';
import { useFriends } from '@/hooks/useFriends';
import { UserSearch } from '@/services/friendsService';
import FriendsService from '@/services/friendsService';
import { useAuth } from '@/contexts/AuthContext';
import {
  Users,
  UserPlus,
  UserMinus,
  Check,
  X,
  Search,
  Mail,
  Calendar,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { AccessDenied } from '@/components/auth/AccessDenied';

const Friends: React.FC = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const {
    friends,
    friendRequests,
    loading,
    error,
    sendFriendRequest,
    acceptFriendRequest,
    declineFriendRequest,
    removeFriend,
    searchUsers,
    friendsCount,
    pendingRequestsCount
  } = useFriends();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserSearch[]>([]);
  const [searching, setSearching] = useState(false);
  const [activeTab, setActiveTab] = useState<'friends' | 'requests' | 'search'>('friends');
  const [message, setMessage] = useState('');
  const [debugUsers, setDebugUsers] = useState<any[]>([]);
  const [debugLoading, setDebugLoading] = useState(false);

  // Handle user search
  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    setSearching(true);
    try {
      const results = await searchUsers(query);
      setSearchResults(results);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setSearching(false);
    }
  };

  // Debug function to check all users
  const handleDebugUsers = async () => {
    setDebugLoading(true);
    try {
      const friendsService = FriendsService.getInstance();
      const debugData = await friendsService.debugUsers();
      setDebugUsers(debugData.users || []);
      console.log('Debug users:', debugData);
    } catch (error) {
      console.error('Debug error:', error);
      setDebugUsers([]);
    } finally {
      setDebugLoading(false);
    }
  };

  // Handle sending friend request
  const handleSendFriendRequest = async (userId: string, userName: string) => {
    const success = await sendFriendRequest(userId, message.trim() || undefined);
    if (success) {
      setMessage('');
      setSearchQuery('');
      setSearchResults([]);
      alert(`Friend request sent to ${userName}!`);
    }
  };

  // Handle accepting friend request
  const handleAcceptRequest = async (requestId: string, requesterName: string) => {
    const success = await acceptFriendRequest(requestId);
    if (success) {
      alert(`You are now friends with ${requesterName}!`);
    }
  };

  // Handle declining friend request
  const handleDeclineRequest = async (requestId: string, requesterName: string) => {
    const success = await declineFriendRequest(requestId);
    if (success) {
      alert(`Friend request from ${requesterName} declined.`);
    }
  };

  // Handle removing friend
  const handleRemoveFriend = async (friendId: string, friendName: string) => {
    if (confirm(`Are you sure you want to remove ${friendName} from your friends list?`)) {
      const success = await removeFriend(friendId);
      if (success) {
        alert(`${friendName} has been removed from your friends list.`);
      }
    }
  };

  // Show loading state while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Show sign-in overlay if not authenticated
  if (!isAuthenticated) {
    return (
      <AccessDenied
        title="Friends Access Required"
        message="Please log in to connect with other players and manage your friends list."
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Friends
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Connect with other players and share your bowling experiences
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Friends</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{friendsCount}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
            <div className="flex items-center">
              <Mail className="h-8 w-8 text-orange-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending Requests</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{pendingRequestsCount}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
            <div className="flex items-center">
              <Search className="h-8 w-8 text-green-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Search Results</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{searchResults.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <p className="text-red-700 dark:text-red-400">{error}</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('friends')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'friends'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Friends ({friendsCount})
              </button>
              <button
                onClick={() => setActiveTab('requests')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'requests'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Requests ({pendingRequestsCount})
              </button>
              <button
                onClick={() => setActiveTab('search')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'search'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Add Friends
              </button>
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm">
          {loading && (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
              <span className="ml-2 text-gray-600 dark:text-gray-400">Loading...</span>
            </div>
          )}

          {/* Friends Tab */}
          {activeTab === 'friends' && !loading && (
            <div className="p-6">
              {friends.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    No friends yet
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Start by searching for friends to add!
                  </p>
                  <button
                    onClick={() => setActiveTab('search')}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                  >
                    <UserPlus className="h-4 w-4 mr-2" />
                    Add Friends
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {friends.map((friend) => (
                    <div key={friend.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-center">
                        <div className="h-10 w-10 bg-blue-500 rounded-full flex items-center justify-center">
                          <span className="text-white font-medium">
                            {friend.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="ml-4">
                          <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                            {friend.name}
                          </h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {friend.email}
                          </p>
                          {friend.acceptedAt && (
                            <p className="text-xs text-gray-400 dark:text-gray-500">
                              Friends since {new Date(friend.acceptedAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveFriend(friend.id, friend.name)}
                        className="inline-flex items-center px-3 py-2 border border-red-300 dark:border-red-600 text-sm font-medium rounded-md text-red-700 dark:text-red-400 bg-white dark:bg-gray-800 hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        <UserMinus className="h-4 w-4 mr-1" />
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Friend Requests Tab */}
          {activeTab === 'requests' && !loading && (
            <div className="p-6">
              {friendRequests.length === 0 ? (
                <div className="text-center py-12">
                  <Mail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    No pending requests
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    You don't have any pending friend requests.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {friendRequests.map((request) => (
                    <div key={request.id} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="h-10 w-10 bg-orange-500 rounded-full flex items-center justify-center">
                            <span className="text-white font-medium">
                              {request.requesterName.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="ml-4">
                            <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                              {request.requesterName}
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {request.requesterEmail}
                            </p>
                            <p className="text-xs text-gray-400 dark:text-gray-500">
                              {new Date(request.createdAt).toLocaleDateString()}
                            </p>
                            {request.message && (
                              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                                "{request.message}"
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleAcceptRequest(request.id, request.requesterName)}
                            className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Accept
                          </button>
                          <button
                            onClick={() => handleDeclineRequest(request.id, request.requesterName)}
                            className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700"
                          >
                            <X className="h-4 w-4 mr-1" />
                            Decline
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Search Tab */}
          {activeTab === 'search' && !loading && (
            <div className="p-6">
              <div className="mb-6">
                <label htmlFor="search" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Search for friends
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    id="search"
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    placeholder="Search by name or email..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {searching && (
                    <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 animate-spin text-gray-400" />
                  )}
                </div>
                
                {/* Debug Button */}
                <div className="mt-4">
                  <button
                    onClick={handleDebugUsers}
                    disabled={debugLoading}
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 text-sm"
                  >
                    {debugLoading ? 'Loading...' : 'Debug: Show All Users'}
                  </button>
                </div>
                
                {/* Debug Results */}
                {debugUsers.length > 0 && (
                  <div className="mt-4 p-4 bg-gray-100 dark:bg-gray-800 rounded-md">
                    <h4 className="font-medium text-sm mb-2">Debug: All Users in Database ({debugUsers.length})</h4>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {debugUsers.map((user, index) => (
                        <div key={index} className="text-xs p-2 bg-white dark:bg-gray-700 rounded">
                          <div><strong>Email:</strong> {user.email}</div>
                          <div><strong>Name:</strong> {user.firstName} {user.lastName}</div>
                          <div><strong>ID:</strong> {user.id}</div>
                          <div><strong>Active:</strong> {user.isActive ? 'Yes' : 'No'}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {searchQuery.length > 0 && searchQuery.length < 2 && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Enter at least 2 characters to search
                </p>
              )}

              {searchResults.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                    Search Results
                  </h3>
                  {searchResults.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-center">
                        <div className="h-10 w-10 bg-green-500 rounded-full flex items-center justify-center">
                          <span className="text-white font-medium">
                            {user.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="ml-4">
                          <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                            {user.name}
                          </h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleSendFriendRequest(user.id, user.name)}
                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                      >
                        <UserPlus className="h-4 w-4 mr-1" />
                        Add Friend
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {searchQuery.length >= 2 && searchResults.length === 0 && !searching && (
                <div className="text-center py-8">
                  <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    No users found
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Try searching with a different name or email address.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Friends;