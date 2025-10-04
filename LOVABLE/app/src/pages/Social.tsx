import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Users, 
  UserPlus, 
  Search, 
  Check, 
  X, 
  Trash2, 
  MessageCircle,
  UserCheck,
  Clock,
  Heart,
  UserX,
  TrendingUp,
  MapPin,
  Filter
} from 'lucide-react';
import { useFriends } from '@/hooks/useFriends';
import { Friend as FriendUser, FriendRequest } from '@/services/friendsService';
import { followService, User as FollowUser, FollowCounts } from '@/services/followService';
import { searchService, User as SearchUser, SearchResults, SearchFilters } from '@/services/searchService';
import { useAuth } from '@/contexts/AuthContext';
import { AccessDenied } from '@/components/auth/AccessDenied';

const Social: React.FC = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('friends');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResults | null>(null);
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({});
  const [loading, setLoading] = useState(false);

  // Friends state using the new hook
  const {
    friends,
    pendingRequests,
    sentRequests,
    searchResults: friendsSearchResults,
    loading: friendsLoading,
    error: friendsError,
    sendFriendRequest,
    acceptFriendRequest,
    declineFriendRequest,
    removeFriend,
    searchUsers: searchFriendsUsers,
    refreshFriends
  } = useFriends();

  // Follow state
  const [followers, setFollowers] = useState<FollowUser[]>([]);
  const [following, setFollowing] = useState<FollowUser[]>([]);
  const [mutualFollows, setMutualFollows] = useState<FollowUser[]>([]);
  const [followCounts, setFollowCounts] = useState<FollowCounts>({ followerCount: 0, followingCount: 0 });
  const [suggestedUsers, setSuggestedUsers] = useState<FollowUser[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load friends data
      const friendsService = FriendsService.getInstance();
      const [friendsData, pendingData, sentData] = await Promise.all([
        friendsService.getFriends(),
        friendsService.getFriendRequests(),
        friendsService.getFriendRequests() // Note: We don't have sent requests in the new API
      ]);
      
      setFriends(friendsData);
      setPendingRequests(pendingData);
      setSentRequests(sentData);

      // Load follow data
      const [followersData, followingData, mutualData, countsData, suggestedData] = await Promise.all([
        followService.getFollowers(),
        followService.getFollowing(),
        followService.getMutualFollows(),
        followService.getCounts(),
        followService.getSuggestedUsers()
      ]);
      
      setFollowers(followersData);
      setFollowing(followingData);
      setMutualFollows(mutualData);
      setFollowCounts(countsData);
      setSuggestedUsers(suggestedData);
    } catch (error) {
      console.error('Error loading social data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim().length < 2) {
      setSearchResults(null);
      return;
    }

    try {
      // Search both regular users and friends
      const [regularResults, friendsResults] = await Promise.all([
        searchService.searchUsers(query, searchFilters),
        searchFriendsUsers(query)
      ]);
      
      // Combine results (friends search results are already filtered)
      setSearchResults(regularResults);
      
      // Note: friendsSearchResults from the hook will contain the friends search results
      // and they're automatically filtered to exclude current friends and pending requests
    } catch (error) {
      console.error('Error searching users:', error);
    }
  };

  const handleFollow = async (userId: string) => {
    try {
      await followService.followUser(userId);
      await loadData(); // Reload to update counts
    } catch (error) {
      console.error('Error following user:', error);
    }
  };

  const handleUnfollow = async (userId: string) => {
    try {
      await followService.unfollowUser(userId);
      await loadData(); // Reload to update counts
    } catch (error) {
      console.error('Error unfollowing user:', error);
    }
  };

  const handleSendFriendRequest = async (userId: string, message?: string) => {
    try {
      await sendFriendRequest(userId, message);
      // The hook automatically refreshes the data
    } catch (error) {
      console.error('Error sending friend request:', error);
    }
  };

  const handleAcceptRequest = async (requestId: string) => {
    try {
      await acceptFriendRequest(requestId);
      // The hook automatically refreshes the data
    } catch (error) {
      console.error('Error accepting friend request:', error);
    }
  };

  const handleDeclineRequest = async (requestId: string) => {
    try {
      await declineFriendRequest(requestId);
      // The hook automatically refreshes the data
    } catch (error) {
      console.error('Error declining friend request:', error);
    }
  };

  const handleRemoveFriend = async (friendId: string) => {
    try {
      await removeFriend(friendId);
      // The hook automatically refreshes the data
    } catch (error) {
      console.error('Error removing friend:', error);
    }
  };

  // Show loading while checking auth
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show access denied if not authenticated
  if (!isAuthenticated || !user) {
    return (
      <AccessDenied 
        title="Social Features Access Required"
        message="Please log in to connect with other bowlers, find friends, and join the community."
      />
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Social</h1>
        <p className="text-muted-foreground">Connect with bowlers, build your network, and find teammates</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="friends">Friends ({friends.length})</TabsTrigger>
          <TabsTrigger value="followers">Followers ({followCounts.followerCount})</TabsTrigger>
          <TabsTrigger value="following">Following ({followCounts.followingCount})</TabsTrigger>
          <TabsTrigger value="search">Search</TabsTrigger>
          <TabsTrigger value="discover">Discover</TabsTrigger>
        </TabsList>

        {/* Friends Tab */}
        <TabsContent value="friends" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Your Friends</h2>
            <Button onClick={() => setActiveTab('search')}>
              <UserPlus className="h-4 w-4 mr-2" />
              Add Friend
            </Button>
          </div>
          
          {friends.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Friends Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start building your bowling network by adding friends
                </p>
                <Button onClick={() => setActiveTab('search')}>
                  Find Friends
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {friends.map((friend) => (
                <Card key={friend.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                          {friend.firstName[0]}{friend.lastName[0]}
                        </div>
                        <div>
                          <CardTitle className="text-lg">{friend.firstName} {friend.lastName}</CardTitle>
                          <CardDescription>{friend.email}</CardDescription>
                        </div>
                      </div>
                      <Badge variant="default">
                        <UserCheck className="h-3 w-3 mr-1" />
                        Friend
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="flex-1">
                        <MessageCircle className="h-4 w-4 mr-2" />
                        Message
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleRemoveFriend(friend.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Followers Tab */}
        <TabsContent value="followers" className="space-y-4">
          <h2 className="text-xl font-semibold">Your Followers</h2>
          
          {followers.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Followers Yet</h3>
                <p className="text-muted-foreground">
                  Start posting scores and engaging with the community to gain followers
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {followers.map((follower) => (
                <Card key={follower.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                          {follower.firstName[0]}{follower.lastName[0]}
                        </div>
                        <div>
                          <CardTitle className="text-lg">{follower.firstName} {follower.lastName}</CardTitle>
                          <CardDescription>{follower.email}</CardDescription>
                        </div>
                      </div>
                      <Badge variant="outline">
                        <Heart className="h-3 w-3 mr-1" />
                        Follower
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="flex-1">
                        <MessageCircle className="h-4 w-4 mr-2" />
                        Message
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleFollow(follower.id)}
                      >
                        <UserPlus className="h-4 w-4 mr-2" />
                        Follow Back
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Following Tab */}
        <TabsContent value="following" className="space-y-4">
          <h2 className="text-xl font-semibold">People You Follow</h2>
          
          {following.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <UserPlus className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Not Following Anyone</h3>
                <p className="text-muted-foreground">
                  Start following bowlers to see their scores and updates
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {following.map((user) => (
                <Card key={user.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                          {user.firstName[0]}{user.lastName[0]}
                        </div>
                        <div>
                          <CardTitle className="text-lg">{user.firstName} {user.lastName}</CardTitle>
                          <CardDescription>{user.email}</CardDescription>
                        </div>
                      </div>
                      <Badge variant="outline">
                        <UserPlus className="h-3 w-3 mr-1" />
                        Following
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="flex-1">
                        <MessageCircle className="h-4 w-4 mr-2" />
                        Message
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleUnfollow(user.id)}
                      >
                        <UserX className="h-4 w-4 mr-2" />
                        Unfollow
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Search Tab */}
        <TabsContent value="search" className="space-y-4">
          <h2 className="text-xl font-semibold">Find People</h2>
          
          {friendsError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800 text-sm">Friends Error: {friendsError}</p>
            </div>
          )}
          
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Search Filters */}
            <div className="flex gap-4 flex-wrap">
              <Select value={searchFilters.city || ''} onValueChange={(value) => setSearchFilters({...searchFilters, city: value || undefined})}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="City" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Cities</SelectItem>
                  <SelectItem value="boston">Boston</SelectItem>
                  <SelectItem value="new york">New York</SelectItem>
                  <SelectItem value="chicago">Chicago</SelectItem>
                </SelectContent>
              </Select>

              <Select value={searchFilters.state || ''} onValueChange={(value) => setSearchFilters({...searchFilters, state: value || undefined})}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="State" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All States</SelectItem>
                  <SelectItem value="ma">Massachusetts</SelectItem>
                  <SelectItem value="ny">New York</SelectItem>
                  <SelectItem value="il">Illinois</SelectItem>
                </SelectContent>
              </Select>

              <Select value={searchFilters.skillLevel?.toString() || ''} onValueChange={(value) => setSearchFilters({...searchFilters, skillLevel: value ? parseInt(value) : undefined})}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Skill Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Levels</SelectItem>
                  <SelectItem value="1">Beginner</SelectItem>
                  <SelectItem value="2">Intermediate</SelectItem>
                  <SelectItem value="3">Advanced</SelectItem>
                  <SelectItem value="4">Professional</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Friends Search Results */}
            {friendsSearchResults && friendsSearchResults.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Friends ({friendsSearchResults.length})</h3>
                  <Badge variant="secondary">
                    <Users className="h-3 w-3 mr-1" />
                    Available to Friend
                  </Badge>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {friendsSearchResults.map((user) => (
                    <Card key={user.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                              {user.name ? user.name.charAt(0) : user.email.charAt(0)}
                            </div>
                            <div>
                              <h3 className="font-semibold">{user.name || user.email}</h3>
                              <p className="text-sm text-muted-foreground">{user.email}</p>
                            </div>
                          </div>
                          <Button 
                            size="sm"
                            onClick={() => handleSendFriendRequest(user.id)}
                          >
                            <UserPlus className="h-4 w-4 mr-1" />
                            Add Friend
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {searchResults && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">All Users ({searchResults.totalCount})</h3>
                  <Badge variant="outline">
                    <Filter className="h-3 w-3 mr-1" />
                    Filtered
                  </Badge>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {searchResults.users.map((user) => (
                    <Card key={user.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                              {user.firstName[0]}{user.lastName[0]}
                            </div>
                            <div>
                              <h3 className="font-semibold">{user.firstName} {user.lastName}</h3>
                              <p className="text-sm text-muted-foreground">{user.email}</p>
                              {user.city && user.state && (
                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />
                                  {user.city}, {user.state}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-1">
                            <Button 
                              size="sm"
                              onClick={() => handleFollow(user.id)}
                            >
                              <UserPlus className="h-4 w-4 mr-1" />
                              Follow
                            </Button>
                            <Button 
                              size="sm"
                              variant="outline"
                              onClick={() => handleSendFriendRequest(user.id)}
                            >
                              <UserCheck className="h-4 w-4 mr-1" />
                              Friend
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {searchQuery.length >= 2 && searchResults && searchResults.users.length === 0 && (
              <Card className="text-center py-8">
                <CardContent>
                  <Search className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">No users found matching "{searchQuery}"</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Discover Tab */}
        <TabsContent value="discover" className="space-y-4">
          <h2 className="text-xl font-semibold">Discover People</h2>
          
          <div className="space-y-6">
            {/* Trending Users */}
            <div>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Trending Bowlers
              </h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {suggestedUsers.map((user) => (
                  <Card key={user.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                            {user.firstName[0]}{user.lastName[0]}
                          </div>
                          <div>
                            <h3 className="font-semibold">{user.firstName} {user.lastName}</h3>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button 
                            size="sm"
                            onClick={() => handleFollow(user.id)}
                          >
                            <UserPlus className="h-4 w-4 mr-1" />
                            Follow
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Mutual Follows */}
            {mutualFollows.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <UserCheck className="h-5 w-5" />
                  Mutual Connections
                </h3>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {mutualFollows.map((user) => (
                    <Card key={user.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                              {user.firstName[0]}{user.lastName[0]}
                            </div>
                            <div>
                              <h3 className="font-semibold">{user.firstName} {user.lastName}</h3>
                              <p className="text-sm text-muted-foreground">{user.email}</p>
                            </div>
                          </div>
                          <Badge variant="default">
                            <UserCheck className="h-3 w-3 mr-1" />
                            Mutual
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Social;

