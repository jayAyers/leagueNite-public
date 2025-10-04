import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Search, User as UserIcon, UserPlus, ArrowRight } from "lucide-react";
import { mockUsers, getCurrentUser, checkExistingRegistration, type User } from "@/data/mockData";

interface UserSelectorProps {
  onUserSelected: (user: User) => void;
}

export const UserSelector = ({ onUserSelected }: UserSelectorProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const currentUser = getCurrentUser();

  const filteredUsers = mockUsers.filter(user =>
    `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUserSelect = (user: User) => {
    setSelectedUser(user);
    const existingRegistration = checkExistingRegistration(user.id);
    
    if (existingRegistration) {
      // Show existing registration warning
      return;
    }
  };

  const handleContinue = () => {
    if (selectedUser) {
      onUserSelected(selectedUser);
    }
  };

  const handleQuickStart = () => {
    if (currentUser) {
      const existingRegistration = checkExistingRegistration(currentUser.id);
      if (existingRegistration) {
        // Could show existing registration warning
        return;
      }
      onUserSelected(currentUser);
    }
  };

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-2xl">
          <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center">
            <UserIcon className="w-5 h-5 text-primary-foreground" />
          </div>
          Who's Registering?
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Quick Start for Current User */}
        {currentUser && (
          <div className="p-4 bg-gradient-primary/10 rounded-lg border border-primary/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="w-12 h-12">
                  <AvatarFallback className="bg-gradient-primary text-primary-foreground text-lg">
                    {currentUser.avatar || currentUser.firstName[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold">{currentUser.firstName} {currentUser.lastName}</h3>
                  <p className="text-sm text-muted-foreground">{currentUser.email}</p>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-primary/20 text-primary mt-1">
                    <UserIcon className="w-3 h-3 mr-1" />
                    Your Account
                  </span>
                </div>
              </div>
              <Button 
                onClick={handleQuickStart}
                className="bg-gradient-primary hover:scale-105 transition-transform duration-200"
              >
                Quick Start
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Search and Select */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" size="icon">
              <UserPlus className="w-4 h-4" />
            </Button>
          </div>

          {/* User List */}
          <div className="max-h-64 overflow-y-auto space-y-2">
            {filteredUsers.map((user) => {
              const existingReg = checkExistingRegistration(user.id);
              const isSelected = selectedUser?.id === user.id;
              
              return (
                <div
                  key={user.id}
                  className={`p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? 'bg-primary/10 border-primary shadow-md'
                      : 'bg-muted/20 border-muted hover:bg-muted/40'
                  } ${existingReg ? 'opacity-60' : ''}`}
                  onClick={() => !existingReg && handleUserSelect(user)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-10 h-10">
                        <AvatarFallback className={`${isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                          {user.avatar || user.firstName[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{user.firstName} {user.lastName}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {user.isCurrentUser && (
                        <span className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded-full">
                          You
                        </span>
                      )}
                      {existingReg && (
                        <span className="text-xs px-2 py-1 bg-orange-100 text-orange-600 rounded-full">
                          Already Registered
                        </span>
                      )}
                      {isSelected && !existingReg && (
                        <span className="text-xs px-2 py-1 bg-primary/20 text-primary rounded-full">
                          Selected
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Continue Button */}
        {selectedUser && (
          <div className="flex justify-end pt-4 border-t">
            <Button
              onClick={handleContinue}
              className="bg-gradient-primary hover:scale-105 transition-transform duration-200 shadow-glow"
            >
              Continue with {selectedUser.firstName}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};