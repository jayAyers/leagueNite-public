import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Clock, Search, TrendingUp, Users, Trophy, Target, Rss, ExternalLink, RefreshCw, Star, Bookmark, ShoppingBag, Plus, Trash2, Power, Settings } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface NewsItem {
  id: number;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  featured: boolean;
  author: string;
  source: string;
  url: string;
  image?: string;
}

interface RSSFeed {
  id: string;
  url: string;
  label: string;
  category: string;
  enabled: boolean;
}

const News = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedTimeFrame, setSelectedTimeFrame] = useState("month");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [bookmarkedArticles, setBookmarkedArticles] = useState<number[]>([]);
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSidebar, setShowSidebar] = useState(true);
  const [addFeedDialogOpen, setAddFeedDialogOpen] = useState(false);
  const [newFeedUrl, setNewFeedUrl] = useState("");
  const [newFeedLabel, setNewFeedLabel] = useState("");
  const [newFeedCategory, setNewFeedCategory] = useState("General");

  const defaultFeeds: RSSFeed[] = [
    { id: "1", url: "https://bowl.com/news/rss", label: "Bowl.com (USBC)", category: "Professional Bowling", enabled: true },
    { id: "2", url: "https://www.pba.com/rss.xml", label: "PBA News", category: "Professional Bowling", enabled: true },
    { id: "3", url: "https://above180.com/feed/", label: "Above180.com", category: "Equipment", enabled: true },
    { id: "4", url: "https://talktenpin.net/feed/", label: "TalkTenPin (UK)", category: "International", enabled: true },
    { id: "5", url: "https://www.bowlingboards.com/forums/external.php?type=RSS2", label: "BowlingBoards.com", category: "Community", enabled: true },
    { id: "6", url: "https://tenthboard.net/feed/", label: "The Tenth Board", category: "General", enabled: true },
    { id: "7", url: "https://strikingcorner.com/feed/", label: "Striking Corner (Podcast)", category: "Media", enabled: true },
    { id: "8", url: "https://www.bowlingthismonth.com/feed/", label: "Bowling This Month", category: "Instruction", enabled: true },
    { id: "9", url: "https://coachtb.wordpress.com/feed/", label: "Coach T.B. (training tips)", category: "Instruction", enabled: true }
  ];

  const [rssFeeds, setRssFeeds] = useState<RSSFeed[]>(() => {
    const saved = localStorage.getItem('newsRssFeeds');
    return saved ? JSON.parse(saved) : defaultFeeds;
  });

  useEffect(() => {
    localStorage.setItem('newsRssFeeds', JSON.stringify(rssFeeds));
  }, [rssFeeds]);

  const mockNews = [
    {
      id: 1,
      title: "PBA Tour: Jason Belmonte Wins 15th Major Championship",
      excerpt: "Australian two-hander Jason Belmonte captured his 15th major title at the US Open, defeating EJ Tackett in a thrilling final match. Belmonte's 300-279 victory marks another milestone in his legendary career.",
      category: "Professional Bowling",
      date: "2025-01-15",
      readTime: "4 min read",
      featured: true,
      author: "PBA News",
      source: "PBA.com",
      url: "https://pba.com/news/belmonte-wins-15th-major"
    }
  ];

  const API_BASE = "/api";

  const getCategoryFallbackImage = (category: string): string => {
    const fallbacks: { [key: string]: string } = {
      "Professional Bowling": "https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?w=800&auto=format&fit=crop",
      "Equipment": "https://images.unsplash.com/photo-1574606670106-f3a9eff97f03?w=800&auto=format&fit=crop",
      "Instruction": "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=800&auto=format&fit=crop",
      "Community": "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800&auto=format&fit=crop",
      "International": "https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?w=800&auto=format&fit=crop",
      "Media": "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=800&auto=format&fit=crop",
      "General": "https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?w=800&auto=format&fit=crop"
    };
    return fallbacks[category] || fallbacks["General"];
  };

  const fetchRSSFeeds = async () => {
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/news/latest`);
      const data = await response.json();

      if (data.success && data.articles) {
        const transformedArticles = data.articles.map((article: any) => ({
          id: article.id,
          title: article.title,
          excerpt: article.description || 'No description available',
          category: article.feed?.category || 'General',
          date: new Date(article.publishDate).toISOString().split('T')[0],
          readTime: `${Math.ceil((article.description?.length || 200) / 250)} min read`,
          featured: new Date() - new Date(article.publishDate) < 7 * 24 * 60 * 60 * 1000,
          author: article.author || article.feed?.name || 'Unknown',
          source: article.feed?.name || 'RSS Feed',
          url: article.link,
          image: article.imageUrl || article.thumbnailUrl || getCategoryFallbackImage(article.feed?.category || 'General')
        }));

        setNewsItems(transformedArticles);
      } else {
        console.log('No articles from API, using mock data');
        const now = new Date();
        const updatedMockNews = mockNews.map((article, index) => ({
          ...article,
          date: new Date(now.getTime() - (index * 2 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0]
        }));
        setNewsItems(updatedMockNews);
      }
    } catch (error) {
      console.error('Error fetching news from API:', error);
      console.log('Falling back to mock data');
      const now = new Date();
      const updatedMockNews = mockNews.map((article, index) => ({
        ...article,
        date: new Date(now.getTime() - (index * 2 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0]
      }));
      setNewsItems(updatedMockNews);
    }

    setLoading(false);
  };

  const loadDefaultFeeds = async () => {
    try {
      // Check if feeds have already been loaded
      const hasLoadedFeeds = localStorage.getItem('defaultFeedsLoaded');
      if (hasLoadedFeeds) {
        return;
      }

      console.log('Loading default feeds into API...');
      for (const feed of defaultFeeds) {
        try {
          await fetch(`${API_BASE}/feeds/submit`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              rssUrl: feed.url,
              name: feed.label,
              category: feed.category,
              description: `Default bowling feed: ${feed.label}`
            })
          });
          console.log(`Successfully submitted: ${feed.label}`);
        } catch (error) {
          console.error(`Failed to submit feed ${feed.label}:`, error);
        }
      }

      // Mark as loaded
      localStorage.setItem('defaultFeedsLoaded', 'true');
      console.log('Default feeds loading completed');
    } catch (error) {
      console.error('Error loading default feeds:', error);
    }
  };

  useEffect(() => {
    loadDefaultFeeds().then(() => {
      // Wait a moment for feeds to be processed, then fetch articles
      setTimeout(() => fetchRSSFeeds(), 2000);
    });
  }, []);

  useEffect(() => {
    if (rssFeeds.length > 0) {
      fetchRSSFeeds();
    }
  }, [rssFeeds]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchRSSFeeds();
    setIsRefreshing(false);
  };

  const toggleFeedEnabled = (feedId: string) => {
    setRssFeeds(prev => prev.map(feed =>
      feed.id === feedId ? { ...feed, enabled: !feed.enabled } : feed
    ));
  };

  const deleteFeed = (feedId: string) => {
    setRssFeeds(prev => prev.filter(feed => feed.id !== feedId));
  };

  const addFeed = async () => {
    if (newFeedUrl && newFeedLabel) {
      try {
        const response = await fetch(`${API_BASE}/feeds/submit`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            rssUrl: newFeedUrl,
            name: newFeedLabel,
            category: newFeedCategory,
            description: `User submitted feed: ${newFeedLabel}`
          })
        });

        if (response.ok) {
          const data = await response.json();
          console.log('Feed submitted successfully:', data);

          // Also add to local state for immediate UI update
          const newFeed: RSSFeed = {
            id: Date.now().toString(),
            url: newFeedUrl,
            label: newFeedLabel,
            category: newFeedCategory,
            enabled: true
          };
          setRssFeeds(prev => [...prev, newFeed]);

          setNewFeedUrl("");
          setNewFeedLabel("");
          setNewFeedCategory("General");
          setAddFeedDialogOpen(false);

          // Refresh news after adding feed
          setTimeout(() => fetchRSSFeeds(), 1000);
        } else {
          console.error('Failed to submit feed:', await response.text());
          // Still add to local storage as fallback
          const newFeed: RSSFeed = {
            id: Date.now().toString(),
            url: newFeedUrl,
            label: newFeedLabel,
            category: newFeedCategory,
            enabled: true
          };
          setRssFeeds(prev => [...prev, newFeed]);
          setNewFeedUrl("");
          setNewFeedLabel("");
          setNewFeedCategory("General");
          setAddFeedDialogOpen(false);
        }
      } catch (error) {
        console.error('Error submitting feed:', error);
        // Fallback to local storage
        const newFeed: RSSFeed = {
          id: Date.now().toString(),
          url: newFeedUrl,
          label: newFeedLabel,
          category: newFeedCategory,
          enabled: true
        };
        setRssFeeds(prev => [...prev, newFeed]);
        setNewFeedUrl("");
        setNewFeedLabel("");
        setNewFeedCategory("General");
        setAddFeedDialogOpen(false);
      }
    }
  };

  const displayNews = newsItems.length > 0 ? newsItems : mockNews.map((article, index) => ({
    ...article,
    date: new Date(Date.now() - (index * 2 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0]
  }));

  const filteredNews = displayNews.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.excerpt.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || article.category === selectedCategory;

    let matchesTimeFrame = true;
    if (selectedTimeFrame !== "all") {
      const articleDate = new Date(article.date);
      const now = new Date();
      const daysDiff = Math.floor((now.getTime() - articleDate.getTime()) / (1000 * 60 * 60 * 24));

      if (selectedTimeFrame === "week") {
        matchesTimeFrame = daysDiff <= 7;
      } else if (selectedTimeFrame === "month") {
        matchesTimeFrame = daysDiff <= 30;
      }
    }

    return matchesSearch && matchesCategory && matchesTimeFrame;
  });

  const categories = ["all", ...Array.from(new Set(displayNews.map(article => article.category)))];

  const toggleBookmark = (articleId: number) => {
    setBookmarkedArticles(prev =>
      prev.includes(articleId)
        ? prev.filter(id => id !== articleId)
        : [...prev, articleId]
    );
  };

  const openExternalLink = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Professional Bowling":
        return <Trophy className="h-4 w-4" />;
      case "Local Leagues":
        return <Users className="h-4 w-4" />;
      case "Tournaments":
        return <Target className="h-4 w-4" />;
      case "Equipment":
        return <TrendingUp className="h-4 w-4" />;
      case "Youth Bowling":
        return <Star className="h-4 w-4" />;
      case "Instruction":
        return <Target className="h-4 w-4" />;
      case "Lane Conditions":
        return <Calendar className="h-4 w-4" />;
      case "Senior Bowling":
        return <Users className="h-4 w-4" />;
      default:
        return <Rss className="h-4 w-4" />;
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="flex gap-6">
        {/* Sidebar */}
        {showSidebar && (
          <div className="w-80 flex-shrink-0 space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    RSS Feed Sources
                  </CardTitle>
                </div>
                <CardDescription>
                  Manage your news sources
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Dialog open={addFeedDialogOpen} onOpenChange={setAddFeedDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full" size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Feed
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add RSS Feed</DialogTitle>
                      <DialogDescription>
                        Add a new RSS feed to your news sources
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="feed-url">Feed URL</Label>
                        <Input
                          id="feed-url"
                          placeholder="https://example.com/feed.xml"
                          value={newFeedUrl}
                          onChange={(e) => setNewFeedUrl(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="feed-label">Label</Label>
                        <Input
                          id="feed-label"
                          placeholder="Example Feed"
                          value={newFeedLabel}
                          onChange={(e) => setNewFeedLabel(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="feed-category">Category</Label>
                        <Select value={newFeedCategory} onValueChange={setNewFeedCategory}>
                          <SelectTrigger id="feed-category">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Professional Bowling">Professional Bowling</SelectItem>
                            <SelectItem value="Equipment">Equipment</SelectItem>
                            <SelectItem value="Instruction">Instruction</SelectItem>
                            <SelectItem value="Community">Community</SelectItem>
                            <SelectItem value="International">International</SelectItem>
                            <SelectItem value="Media">Media</SelectItem>
                            <SelectItem value="General">General</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={addFeed}>Add Feed</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <div className="space-y-2 max-h-[calc(100vh-300px)] overflow-y-auto pr-2">
                  {rssFeeds.map((feed) => (
                    <Card key={feed.id} className={`transition-opacity ${!feed.enabled ? 'opacity-50' : ''}`}>
                      <CardContent className="p-3">
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm truncate">{feed.label}</div>
                              <Badge variant="outline" className="text-xs mt-1">
                                {feed.category}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-1">
                              <Switch
                                checked={feed.enabled}
                                onCheckedChange={() => toggleFeedEnabled(feed.id)}
                                className="scale-75"
                              />
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="text-xs text-muted-foreground truncate flex-1">
                              {feed.url}
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteFeed(feed.id)}
                              className="h-6 w-6 p-0 ml-2"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div className="pt-2 border-t">
                  <div className="text-xs text-muted-foreground space-y-1">
                    <div className="flex justify-between">
                      <span>Total Feeds:</span>
                      <span className="font-medium">{rssFeeds.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Active Feeds:</span>
                      <span className="font-medium text-green-600">{rssFeeds.filter(f => f.enabled).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Articles:</span>
                      <span className="font-medium">{newsItems.length}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <Rss className="h-8 w-8 text-primary" />
                Bowling News Feed
              </h1>
              <p className="text-muted-foreground">Stay up to date with the latest bowling news, tournaments, and league updates</p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowSidebar(!showSidebar)}
                className="flex items-center gap-2"
              >
                <Settings className="h-4 w-4" />
                {showSidebar ? 'Hide' : 'Show'} Feeds
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="flex items-center gap-2"
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                {isRefreshing ? 'Refreshing...' : 'Refresh'}
              </Button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search bowling news..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={selectedTimeFrame} onValueChange={setSelectedTimeFrame}>
              <SelectTrigger className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">Past Week</SelectItem>
                <SelectItem value="month">Past Month</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category === "all" ? "All Categories" : category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Loading State */}
          {loading && (
            <Card>
              <CardContent className="p-8 text-center">
                <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
                <h3 className="text-lg font-semibold mb-2">Loading Latest News...</h3>
                <p className="text-muted-foreground">
                  Fetching the latest bowling news from {rssFeeds.filter(f => f.enabled).length} active sources.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Featured Articles */}
          {!loading && filteredNews.filter(article => article.featured).length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              Featured Stories from the Past Week
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredNews.filter(article => article.featured).map((article) => (
                <Card key={article.id} className="hover:shadow-md transition-shadow border-l-4 border-l-primary overflow-hidden">
                  <div className="w-full h-48 bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden">
                    <img
                      src={article.image}
                      alt={article.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.src = getCategoryFallbackImage(article.category);
                      }}
                    />
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent h-16"></div>
                  </div>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className="flex items-center gap-1">
                        {getCategoryIcon(article.category)}
                        {article.category}
                      </Badge>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleBookmark(article.id)}
                          className="p-1 h-8 w-8"
                        >
                          <Bookmark className={`h-4 w-4 ${bookmarkedArticles.includes(article.id) ? 'fill-current text-primary' : ''}`} />
                        </Button>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          {article.readTime}
                        </div>
                      </div>
                    </div>
                    <CardTitle className="line-clamp-2">{article.title}</CardTitle>
                    <CardDescription className="line-clamp-3">
                      {article.excerpt}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        {new Date(article.date).toLocaleDateString()}
                        <span>•</span>
                        <span>By {article.author}</span>
                        <span>•</span>
                        <span className="text-xs bg-muted px-2 py-1 rounded">{article.source}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openExternalLink(article.url)}
                          className="flex items-center gap-1"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Read More
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
          )}

          {/* Shop Advertisement */}
          <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-primary/20 rounded-lg flex items-center justify-center">
                    <ShoppingBag className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-primary">Upgrade Your Bowling Game</h3>
                    <p className="text-muted-foreground">
                      Discover the latest bowling equipment, accessories, and gear in our shop.
                      From professional-grade balls to stylish team uniforms.
                    </p>
                  </div>
                </div>
                <Button
                  size="lg"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                  onClick={() => window.location.href = '/shop'}
                >
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  Visit Shop
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* All Articles */}
          {!loading && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Rss className="h-5 w-5 text-primary" />
              Recent Articles from the Past Month
            </h2>
            <div className="space-y-4">
              {filteredNews.filter(article => !article.featured).map((article) => (
                <Card key={article.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-40 h-28 flex-shrink-0 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg overflow-hidden relative">
                        <img
                          src={article.image}
                          alt={article.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                          onError={(e) => {
                            e.currentTarget.src = getCategoryFallbackImage(article.category);
                          }}
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className="flex items-center gap-1">
                            {getCategoryIcon(article.category)}
                            {article.category}
                          </Badge>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock className="h-4 w-4" />
                            {article.readTime}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleBookmark(article.id)}
                            className="p-1 h-6 w-6 ml-auto"
                          >
                            <Bookmark className={`h-3 w-3 ${bookmarkedArticles.includes(article.id) ? 'fill-current text-primary' : ''}`} />
                          </Button>
                        </div>

                        <h3 className="text-lg font-semibold mb-2 line-clamp-1">
                          {article.title}
                        </h3>

                        <p className="text-muted-foreground line-clamp-2 mb-3">
                          {article.excerpt}
                        </p>

                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          {new Date(article.date).toLocaleDateString()}
                          <span>•</span>
                          <span>By {article.author}</span>
                          <span>•</span>
                          <span className="text-xs bg-muted px-2 py-1 rounded">{article.source}</span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openExternalLink(article.url)}
                          className="flex items-center gap-1"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Read More
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
          )}

          {!loading && filteredNews.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <h3 className="text-lg font-semibold mb-2">No articles found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search terms or category filter, or enable more RSS feeds.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default News;