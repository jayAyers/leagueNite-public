import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Calendar, ArrowRight, ArrowLeft, Trophy, DollarSign, Clock, Users } from "lucide-react";
import { RegistrationData } from "../RegistrationWizard";
import { mockEvents, getFriendsInEvent, type User } from "@/data/mockData";

interface EventSelectionStepProps {
  data: RegistrationData;
  updateData: (data: Partial<RegistrationData>) => void;
  onNext: () => void;
  onPrev: () => void;
  currentUser: User;
}

const categoryColors = {
  "Team Events": "bg-blue-100 text-blue-800",
  "Individual Events": "bg-green-100 text-green-800", 
  "Special Events": "bg-purple-100 text-purple-800"
};

const categoryIcons = {
  "Team Events": Users,
  "Individual Events": Trophy,
  "Special Events": Trophy
};

export const EventSelectionStep = ({ data, updateData, onNext, onPrev, currentUser }: EventSelectionStepProps) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const handleEventToggle = (eventId: string, price: number) => {
    const isSelected = data.selectedEvents.includes(eventId);
    let newSelectedEvents;
    let newTotal = data.totalAmount;

    if (isSelected) {
      newSelectedEvents = data.selectedEvents.filter(id => id !== eventId);
      newTotal -= price;
    } else {
      newSelectedEvents = [...data.selectedEvents, eventId];
      newTotal += price;
    }

    updateData({ 
      selectedEvents: newSelectedEvents,
      totalAmount: newTotal
    });
  };

  const filteredEvents = selectedCategory === "all" 
    ? mockEvents 
    : mockEvents.filter(event => event.category === selectedCategory);

  const categories = Array.from(new Set(mockEvents.map(e => e.category)));

  const handleSubmit = () => {
    if (data.selectedEvents.length > 0) {
      onNext();
    }
  };

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-2xl">
          <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center">
            <Calendar className="w-5 h-5 text-primary-foreground" />
          </div>
          Event Selection
        </CardTitle>
        <p className="text-muted-foreground">
          Choose your events for the tournament. You can select multiple events.
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedCategory === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory("all")}
              className="transition-all duration-200"
            >
              All Events
            </Button>
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className="transition-all duration-200 capitalize"
              >
                {category}
              </Button>
            ))}
          </div>

          {/* Events Grid */}
          <div className="grid gap-4">
            {filteredEvents.map((event) => {
              const isSelected = data.selectedEvents.includes(event.id);
              const IconComponent = categoryIcons[event.category];
              const friendsInEvent = getFriendsInEvent(currentUser.id, event.id);
              const totalParticipants = event.participants?.length || 0;
              
              return (
                <div
                  key={event.id}
                  className={`p-4 border rounded-lg transition-all duration-200 cursor-pointer hover:shadow-md ${
                    isSelected 
                      ? 'border-primary bg-accent shadow-glow' 
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => handleEventToggle(event.id, event.price)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <Checkbox
                        checked={isSelected}
                        onChange={() => {}} // Handled by parent onClick
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <IconComponent className="w-5 h-5 text-primary" />
                          <h3 className="font-semibold text-lg">{event.name}</h3>
                          <Badge className={categoryColors[event.category]}>
                            {event.category}
                          </Badge>
                        </div>
                        
                        <p className="text-muted-foreground mb-2">Competitive bowling event</p>
                        
                        {/* Friends participating */}
                        {friendsInEvent.length > 0 && (
                          <Dialog>
                            <DialogTrigger asChild>
                              <div className="flex items-center gap-2 mb-2 cursor-pointer hover:bg-muted/20 rounded-md p-1 transition-colors">
                                <div className="flex -space-x-2">
                                  {friendsInEvent.slice(0, 3).map(friend => (
                                    <Avatar key={friend.id} className="w-6 h-6 border-2 border-background">
                                      <AvatarFallback className="text-xs bg-primary/20 text-primary">
                                        {friend.avatar || friend.firstName[0]}
                                      </AvatarFallback>
                                    </Avatar>
                                  ))}
                                  {friendsInEvent.length > 3 && (
                                    <div className="w-6 h-6 rounded-full bg-primary/20 border-2 border-background flex items-center justify-center">
                                      <span className="text-xs font-medium text-primary">+{friendsInEvent.length - 3}</span>
                                    </div>
                                  )}
                                </div>
                                <span className="text-xs text-primary font-medium">
                                  {friendsInEvent.length} friend{friendsInEvent.length !== 1 ? 's' : ''} registered
                                </span>
                              </div>
                            </DialogTrigger>
                            <DialogContent className="max-w-md">
                              <DialogHeader>
                                <DialogTitle>Friends in {event.name}</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-3">
                                {friendsInEvent.map(friend => (
                                  <div key={friend.id} className="flex items-center gap-3 p-3 rounded-lg border bg-card">
                                    <Avatar className="w-10 h-10">
                                      <AvatarFallback className="bg-primary/20 text-primary">
                                        {friend.avatar || friend.firstName[0]}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                      <h4 className="font-medium">{friend.firstName} {friend.lastName}</h4>
                                      <p className="text-sm text-muted-foreground">{friend.email}</p>
                                      <div className="flex items-center gap-2 mt-1">
                                        <Badge variant="secondary" className="text-xs">
                                          {friend.city}, {friend.state}
                                        </Badge>
                                        <Badge variant="outline" className="text-xs">
                                          USBC: {friend.usbcCard}
                                        </Badge>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                        
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Users className="w-4 h-4" />
                          <span>{totalParticipants} registered</span>
                          {event.maxParticipants && (
                            <span>/ {event.maxParticipants} max</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-lg font-bold text-primary">
                        <DollarSign className="w-5 h-5" />
                        {event.price}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Total Cost */}
          <div className="bg-gradient-gold p-4 rounded-lg border">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-lg">Total Cost</h3>
                <p className="text-sm text-muted-foreground">
                  {data.selectedEvents.length} event(s) selected
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-primary">
                  ${data.totalAmount}
                </div>
                <p className="text-sm text-muted-foreground">
                  Entry fees are prepaid
                </p>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-900 mb-2">Special Instructions:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Check your paid choices below - entry fees shown are prepaid</li>
              <li>• Add $10 each starting July 1st for late entries</li>
              <li>• Mixed Doubles partners must be listed on separate sheet</li>
              <li>• $20 Handicap Sidepots available for selected events</li>
            </ul>
          </div>

          <div className="flex justify-between pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={onPrev}
              className="hover:scale-105 transition-transform duration-200"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={data.selectedEvents.length === 0}
              className="bg-gradient-primary hover:scale-105 transition-transform duration-200 shadow-glow disabled:opacity-50"
            >
              Continue to Payment
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};