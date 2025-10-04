import { ReactNode, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Bell, User, Search, Trophy, UserCircle } from "lucide-react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { AuthModal } from "@/components/auth/AuthModal";
import { GlobalEventFooter } from "@/components/GlobalEventFooter";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeToggle } from "@/components/ThemeToggle";

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const { layoutColors, colorOptions } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();
  
  const getColorClasses = (component: 'navbar' | 'sidebar') => {
    const colorOptionClasses: Record<string, { bg: string; text: string; border: string }> = {
      default: {
        bg: 'bg-card',
        text: 'text-card-foreground',
        border: 'border-border'
      },
      accent: {
        bg: 'bg-accent',
        text: 'text-accent-foreground', 
        border: 'border-accent'
      },
      muted: {
        bg: 'bg-muted',
        text: 'text-muted-foreground',
        border: 'border-muted'
      },
      primary: {
        bg: 'bg-primary',
        text: 'text-primary-foreground',
        border: 'border-primary'
      }
    };
    return colorOptionClasses[layoutColors[component]];
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex flex-col w-full">
        {/* Top Header with League Nite - HIDDEN */}
        {/* <header className={`h-16 border-b flex items-center justify-between px-6 relative z-50 ${getColorClasses('navbar').bg} ${getColorClasses('navbar').text} ${getColorClasses('navbar').border}`}>
          <div className="flex items-center gap-4">
            <SidebarTrigger />
            
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
                <Trophy className="w-4 h-4 text-primary-foreground" />
              </div>
              <div className="flex items-baseline gap-1">
                <div className="font-bold text-primary text-lg">LEAGUE</div>
                <div className="font-bold text-primary text-lg">NITE</div>
              </div>
            </Link>
            
            <div className="hidden md:flex items-center gap-2 ml-4">
              <Search className="w-4 h-4 text-muted-foreground" />
              <Link to="/search">
                <input
                  type="search"
                  placeholder="Search tournaments, teams..."
                  className="px-3 py-1 bg-muted rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary w-64 cursor-pointer"
                  onClick={(e) => e.preventDefault()}
                />
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Button variant="outline" size="sm">
              <Bell className="w-4 h-4" />
            </Button>
            
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <UserCircle className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm font-medium">
                    {user?.firstName} {user?.lastName}
                  </span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={logout}
                >
                  <User className="w-4 h-4" />
                  <span className="ml-2">Logout</span>
                </Button>
              </div>
            ) : (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setIsAuthModalOpen(true)}
              >
                <User className="w-4 h-4" />
                <span className="ml-2">Login</span>
              </Button>
            )}
          </div>
        </header> */}

        {/* Main Content Area with Sidebar */}
        <div className="flex flex-1">
          <AppSidebar />
          <main className="flex-1 p-6 bg-background pb-32">
            {children}
          </main>
        </div>
        
        {/* Global Event Footer */}
        <GlobalEventFooter />
        
        <AuthModal 
          isOpen={isAuthModalOpen} 
          onClose={() => setIsAuthModalOpen(false)} 
        />
      </div>
    </SidebarProvider>
  );
};