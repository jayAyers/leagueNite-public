import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShoppingCart, Search, Star, Heart, Filter, Grid, List, Truck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Shop = () => {
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("featured");

  const categories = [
    { id: "all", name: "All Products", count: 24 },
    { id: "balls", name: "Bowling Balls", count: 8 },
    { id: "shoes", name: "Bowling Shoes", count: 6 },
    { id: "apparel", name: "Apparel & Jerseys", count: 10 }
  ];

  const mockProducts = [
    {
      id: 1,
      name: "Storm Phaze II Bowling Ball",
      price: 189.99,
      originalPrice: 219.99,
      category: "balls",
      rating: 4.8,
      reviews: 127,
      image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&h=400&fit=crop",
      badge: "Best Seller",
      description: "High-performance reactive resin bowling ball with asymmetric core",
      features: ["15-16 lb weight options", "Reactive resin coverstock", "Professional grade"]
    },
    {
      id: 2,
      name: "Dexter SST 8 Pro Bowling Shoes",
      price: 159.99,
      category: "shoes",
      rating: 4.6,
      reviews: 89,
      image: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=400&h=400&fit=crop",
      badge: "New",
      description: "Professional bowling shoes with interchangeable soles and heels",
      features: ["Interchangeable soles", "Comfort padding", "Professional grade"]
    },
    {
      id: 3,
      name: "Strike Zone Performance Jersey",
      price: 79.99,
      category: "apparel",
      rating: 4.7,
      reviews: 203,
      image: "https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?w=400&h=400&fit=crop",
      badge: "Limited Edition",
      description: "Moisture-wicking performance jersey with custom team graphics",
      features: ["Moisture-wicking fabric", "Custom graphics", "Team colors available"]
    },
    {
      id: 4,
      name: "Hammer Black Widow Bowling Ball",
      price: 199.99,
      category: "balls",
      rating: 4.9,
      reviews: 156,
      image: "https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=400&h=400&fit=crop",
      badge: "Pro Choice",
      description: "Aggressive hook potential with Gas Mask core technology",
      features: ["Gas Mask core", "Aggressive hook", "Tournament approved"]
    },
    {
      id: 5,
      name: "Brunswick Vapor Trail Shoes",
      price: 129.99,
      originalPrice: 149.99,
      category: "shoes",
      rating: 4.5,
      reviews: 74,
      image: "https://images.unsplash.com/photo-1496307653780-42ee777d4833?w=400&h=400&fit=crop",
      description: "Lightweight performance shoes with superior slide control",
      features: ["Lightweight design", "Slide control", "Comfort fit"]
    },
    {
      id: 6,
      name: "Team Pro Sublimated Jersey",
      price: 89.99,
      category: "apparel",
      rating: 4.8,
      reviews: 145,
      image: "https://images.unsplash.com/photo-1497604401993-f2e922e5cb0a?w=400&h=400&fit=crop",
      badge: "Customizable",
      description: "Fully sublimated team jersey with custom name and number options",
      features: ["Full sublimation", "Custom names/numbers", "Team discounts"]
    }
  ];

  const filteredProducts = mockProducts.filter(product => {
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const addToCart = (product: any) => {
    setCartItems([...cartItems, product]);
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    });
  };

  const ProductCard = ({ product }: { product: any }) => (
    <Card className="group hover:shadow-xl transition-all duration-300 overflow-hidden">
      <div className="relative">
        <div className="aspect-square overflow-hidden">
          <img 
            src={product.image} 
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        {product.badge && (
          <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground">
            {product.badge}
          </Badge>
        )}
        <Button 
          size="icon" 
          variant="ghost" 
          className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 hover:bg-white"
        >
          <Heart className="h-4 w-4" />
        </Button>
      </div>
      
      <CardContent className="p-4">
        <div className="space-y-2">
          <h3 className="font-semibold text-lg line-clamp-2">{product.name}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
          
          <div className="flex items-center gap-2">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  className={`h-4 w-4 ${i < Math.floor(product.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">({product.reviews})</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xl font-bold">${product.price}</span>
            {product.originalPrice && (
              <span className="text-sm text-muted-foreground line-through">${product.originalPrice}</span>
            )}
          </div>

          <div className="space-y-1">
            {product.features.map((feature: string, index: number) => (
              <div key={index} className="text-xs text-muted-foreground">• {feature}</div>
            ))}
          </div>
        </div>
      </CardContent>
      
      <div className="p-4 pt-0">
        <Button 
          className="w-full" 
          onClick={() => addToCart(product)}
        >
          Add to Cart
        </Button>
      </div>
    </Card>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-primary/10 to-primary/5 px-6 py-16">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              Strike Zone
              <span className="block text-primary">Pro Shop</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Premium bowling equipment for champions. From professional-grade balls to performance shoes and team apparel.
            </p>
            <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Truck className="h-4 w-4" />
                Free shipping over $150
              </div>
              <div>•</div>
              <div>Professional fitting available</div>
              <div>•</div>
              <div>Team discounts</div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <div className="lg:w-64 space-y-6">
            <div>
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Categories
              </h3>
              <div className="space-y-2">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`w-full text-left px-3 py-2 rounded-md transition-colors ${
                      selectedCategory === category.id 
                        ? 'bg-primary text-primary-foreground' 
                        : 'hover:bg-muted'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span>{category.name}</span>
                      <span className="text-xs opacity-70">({category.count})</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Cart Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4" />
                  Cart ({cartItems.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {cartItems.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Your cart is empty</p>
                ) : (
                  <div className="space-y-2">
                    <div className="text-lg font-semibold">
                      Total: ${cartItems.reduce((sum, item) => sum + item.price, 0).toFixed(2)}
                    </div>
                    <Button className="w-full">Checkout</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Search and Controls */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <div className="flex items-center gap-2">
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="featured">Featured</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                    <SelectItem value="newest">Newest</SelectItem>
                  </SelectContent>
                </Select>

                <div className="flex border rounded-md">
                  <Button
                    variant={viewMode === "grid" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("grid")}
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("list")}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Products Grid */}
            <div className={`grid gap-6 ${
              viewMode === "grid" 
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" 
                : "grid-cols-1"
            }`}>
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <h3 className="text-lg font-semibold mb-2">No products found</h3>
                <p className="text-muted-foreground">Try adjusting your search or filter criteria.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Shop;