import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import SearchBar from '@/components/SearchBar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { searchAll } from '@/data/mockData';
import { 
  Users, 
  Trophy, 
  Shield, 
  Calendar, 
  ShoppingBag, 
  MapPin, 
  Store,
  Star,
  Phone,
  DollarSign
} from 'lucide-react';

const Search = () => {
  const [searchParams] = useSearchParams();
  const [results, setResults] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('all');
  const query = searchParams.get('q') || '';

  useEffect(() => {
    if (query) {
      const searchResults = searchAll(query);
      setResults(searchResults);
    }
  }, [query]);

  const handleSearch = (newQuery: string) => {
    const searchResults = searchAll(newQuery);
    setResults(searchResults);
  };

  const getTotalResults = () => {
    if (!results) return 0;
    return Object.values(results).reduce((sum: number, arr: any[]) => sum + arr.length, 0);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star 
        key={i} 
        className={`h-3 w-3 ${i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
      />
    ));
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Search</h1>
          <p className="text-muted-foreground">Find people, tournaments, teams, equipment, and more</p>
        </div>

        <SearchBar 
          onSearch={handleSearch}
          className="max-w-2xl"
        />

        {query && results && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold">
                Results for "{query}"
              </h2>
              <Badge variant="outline">
                {getTotalResults().toString()} total
              </Badge>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-7">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="users">People</TabsTrigger>
                <TabsTrigger value="tournaments">Tournaments</TabsTrigger>
                <TabsTrigger value="teams">Teams</TabsTrigger>
                <TabsTrigger value="leagues">Leagues</TabsTrigger>
                <TabsTrigger value="equipment">Equipment</TabsTrigger>
                <TabsTrigger value="venues">Venues</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="space-y-6">
                {/* People */}
                {results.users?.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      People ({results.users.length})
                    </h3>
                    <div className="grid gap-3">
                      {results.users.slice(0, 3).map((user: any) => (
                        <Card key={user.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                              <Avatar>
                                <AvatarFallback>{user.avatar || user.firstName[0]}</AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <h4 className="font-semibold">{user.firstName} {user.lastName}</h4>
                                <p className="text-sm text-muted-foreground">{user.email}</p>
                                <p className="text-sm text-muted-foreground">{user.city}, {user.state}</p>
                              </div>
                              <Button variant="outline" size="sm">View Profile</Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tournaments */}
                {results.tournaments?.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                      <Trophy className="h-5 w-5" />
                      Tournaments ({results.tournaments.length})
                    </h3>
                    <div className="grid gap-3">
                      {results.tournaments.slice(0, 3).map((tournament: any) => (
                        <Card key={tournament.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-semibold">{tournament.name}</h4>
                                <p className="text-sm text-muted-foreground">{tournament.category}</p>
                                <p className="text-sm font-medium text-primary">${tournament.price}</p>
                              </div>
                              <div className="text-right">
                                <Badge variant="secondary">
                                  {tournament.participants.length} registered
                                </Badge>
                                <Button variant="outline" size="sm" className="ml-2">View Details</Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* Equipment */}
                {results.equipment?.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                      <ShoppingBag className="h-5 w-5" />
                      Equipment ({results.equipment.length})
                    </h3>
                    <div className="grid gap-3">
                      {results.equipment.slice(0, 3).map((item: any) => (
                        <Card key={item.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-semibold">{item.name}</h4>
                                <p className="text-sm text-muted-foreground">{item.brand} • {item.type}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <div className="flex">{renderStars(item.rating)}</div>
                                  <span className="text-sm text-muted-foreground">({item.rating})</span>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold text-primary text-lg">${item.price}</p>
                                <Button variant="outline" size="sm">View Item</Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="users">
                <div className="grid gap-3">
                  {results.users?.map((user: any) => (
                    <Card key={user.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarFallback>{user.avatar || user.firstName[0]}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <h4 className="font-semibold">{user.firstName} {user.lastName}</h4>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                            <p className="text-sm text-muted-foreground">{user.city}, {user.state}</p>
                          </div>
                          <Button variant="outline" size="sm">View Profile</Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="tournaments">
                <div className="grid gap-3">
                  {results.tournaments?.map((tournament: any) => (
                    <Card key={tournament.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold">{tournament.name}</h4>
                            <p className="text-sm text-muted-foreground">{tournament.category}</p>
                            <p className="text-sm font-medium text-primary">${tournament.price}</p>
                          </div>
                          <div className="text-right">
                            <Badge variant="secondary">
                              {tournament.participants.length} registered
                            </Badge>
                            <Button variant="outline" size="sm" className="ml-2">View Details</Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="equipment">
                <div className="grid gap-3">
                  {results.equipment?.map((item: any) => (
                    <Card key={item.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold">{item.name}</h4>
                            <p className="text-sm text-muted-foreground">{item.brand} • {item.type}</p>
                            <p className="text-sm text-muted-foreground">{item.description}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <div className="flex">{renderStars(item.rating)}</div>
                              <span className="text-sm text-muted-foreground">({item.rating})</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-primary text-lg">${item.price}</p>
                            <Button variant="outline" size="sm">View Item</Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="venues">
                <div className="space-y-6">
                  {/* Alleys */}
                  {results.alleys?.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                        <MapPin className="h-5 w-5" />
                        Bowling Centers
                      </h3>
                      <div className="grid gap-3">
                        {results.alleys.map((alley: any) => (
                          <Card key={alley.id} className="hover:shadow-md transition-shadow">
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className="font-semibold">{alley.name}</h4>
                                  <p className="text-sm text-muted-foreground">{alley.address}, {alley.city}, {alley.state}</p>
                                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                                    <Phone className="h-3 w-3" />
                                    {alley.phone}
                                  </p>
                                  <div className="flex items-center gap-2 mt-1">
                                    <div className="flex">{renderStars(alley.rating)}</div>
                                    <span className="text-sm text-muted-foreground">({alley.rating})</span>
                                    <span className="text-sm text-muted-foreground">• {alley.lanes} lanes</span>
                                  </div>
                                </div>
                                <Button variant="outline" size="sm">View Details</Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Pro Shops */}
                  {results.proShops?.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                        <Store className="h-5 w-5" />
                        Pro Shops
                      </h3>
                      <div className="grid gap-3">
                        {results.proShops.map((shop: any) => (
                          <Card key={shop.id} className="hover:shadow-md transition-shadow">
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className="font-semibold">{shop.name}</h4>
                                  <p className="text-sm text-muted-foreground">{shop.address}, {shop.city}, {shop.state}</p>
                                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                                    <Phone className="h-3 w-3" />
                                    {shop.phone}
                                  </p>
                                  <div className="flex items-center gap-2 mt-1">
                                    <div className="flex">{renderStars(shop.rating)}</div>
                                    <span className="text-sm text-muted-foreground">({shop.rating})</span>
                                  </div>
                                </div>
                                <Button variant="outline" size="sm">View Shop</Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Other tabs would follow similar patterns */}
              <TabsContent value="teams">
                <div className="grid gap-3">
                  {results.teams?.map((team: any) => (
                    <Card key={team.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold flex items-center gap-2">
                              <Shield className="h-4 w-4" />
                              {team.name}
                            </h4>
                            <p className="text-sm text-muted-foreground">Captain: {team.captain}</p>
                            <p className="text-sm text-muted-foreground">{team.members.length} members</p>
                          </div>
                          <Button variant="outline" size="sm">View Team</Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="leagues">
                <div className="grid gap-3">
                  {results.leagues?.map((league: any) => (
                    <Card key={league.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold flex items-center gap-2">
                              <Calendar className="h-4 w-4" />
                              {league.name}
                            </h4>
                            <p className="text-sm text-muted-foreground">{league.season} • {league.division}</p>
                            <p className="text-sm text-muted-foreground">{league.format}</p>
                          </div>
                          <Button variant="outline" size="sm">View League</Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}

        {query && results && getTotalResults() === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <h3 className="text-lg font-semibold mb-2">No results found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search terms or browse our categories.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Search;
