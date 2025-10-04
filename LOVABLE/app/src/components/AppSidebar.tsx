
import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { useLayoutColors } from "@/hooks/useLayoutColors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Home, Trophy, Target, BarChart3, Newspaper, Users, Settings, ShoppingBag, Play, User, LogIn, LogOut, Calendar, Award, UserCircle, Monitor, CircleDot, ChevronLeft, ChevronRight, UserPlus, Heart, Rss, FlaskConical, ChevronDown, ChevronUp } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { AuthModal } from "@/components/auth/AuthModal";
import { SessionModal } from "@/components/SessionModal";

const navigationItems = [
  { title: "Play!", url: "/play", icon: Play },
  { title: "Dashboard", url: "/", icon: Home },
  { title: "News", url: "/news", icon: Rss },
  { title: "Scoreboard", url: "/scoreboard", icon: Monitor },
  { title: "Tournaments", url: "/tournaments", icon: Trophy },
  { title: "Standings", url: "/standings", icon: BarChart3 },
  { title: "Social", url: "/social", icon: Heart },
  { title: "Profile", url: "/profile", icon: User },
];

const quickActions = [
  { title: "Events", url: "/events", icon: Calendar },
  { title: "Laneplay", url: "/laneplay", icon: CircleDot },
  { title: "Shop", url: "/shop", icon: ShoppingBag },
];

const labsItems = [
  { title: "Friends", url: "/friends", icon: UserPlus },
  { title: "Scoresheet", url: "/scores", icon: Target },
  { title: "Admin Dashboard", url: "/admin", icon: Settings },
];

export function AppSidebar() {
  const { state, toggleSidebar, isMobile, openMobile, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed";
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [sidebarTop, setSidebarTop] = useState(0); // no navbar, start from top
  const [labsExpanded, setLabsExpanded] = useState(false);
  const { colors, getColorClasses } = useLayoutColors();
  const { currentScheme } = useColorScheme();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const navbarHeight = 0; // no navbar
      
      // Calculate new top position: start at 0, decrease as we scroll
      const newTop = Math.max(0, navbarHeight - scrollY);
      setSidebarTop(newTop);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      {/* Mobile backdrop overlay */}
      {isMobile && openMobile && (
        <div 
          className="fixed inset-0 bg-black/50 z-40"
          onClick={() => setOpenMobile(false)}
        />
      )}
      
      <Sidebar
        key={`sidebar-${colors.sidebar}-${currentScheme}`}
        className={`${collapsed ? "w-12" : "w-64"} fixed overflow-y-auto sidebar-scroll z-50 border-r ${getColorClasses('sidebar').bg} ${getColorClasses('sidebar').text} ${getColorClasses('sidebar').border} ${
          isMobile 
            ? (openMobile ? 'translate-x-0' : '-translate-x-full') 
            : ''
        } transition-transform duration-300`}
        style={{ 
          top: `${sidebarTop}px`, 
          height: `calc(100vh - ${sidebarTop}px)`,
          // Add scrollbar theming based on Color Scheme
          '--scrollbar-thumb': `hsl(var(--primary-foreground) / 0.3)`,
          '--scrollbar-track': `hsl(var(--primary-foreground) / 0.1)`,
          // Force color application with inline styles as fallback
          backgroundColor: `hsl(var(--${colors.sidebar === 'primary' ? 'primary' : colors.sidebar === 'accent' ? 'accent' : colors.sidebar === 'muted' ? 'muted' : 'card'}))`,
          color: `hsl(var(--${colors.sidebar === 'primary' ? 'primary-foreground' : colors.sidebar === 'accent' ? 'accent-foreground' : colors.sidebar === 'muted' ? 'muted-foreground' : 'card-foreground'}))`,
          borderColor: `hsl(var(--${colors.sidebar === 'primary' ? 'primary' : colors.sidebar === 'accent' ? 'accent' : colors.sidebar === 'muted' ? 'muted' : 'border'}))`,
        } as React.CSSProperties}
        collapsible="icon"
      >
      <SidebarContent>
        {/* League Nite Branding Header */}
        <div className={`${collapsed ? 'p-2' : 'p-4'} border-b border-sidebar-border`}>
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'}`}>
            <button
              onClick={isMobile ? () => setOpenMobile(!openMobile) : toggleSidebar}
              className={`w-8 h-8 rounded flex items-center justify-center flex-shrink-0 hover:opacity-80 transition-opacity cursor-pointer ${
                collapsed 
                  ? 'border-2 border-primary bg-transparent hover:bg-primary/10' 
                  : 'bg-primary hover:bg-primary/90'
              }`}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <Trophy className={`w-4 h-4 ${collapsed ? 'text-primary' : 'text-primary-foreground'}`} />
            </button>
            {(!collapsed || (isMobile && openMobile)) && (
              <div className="flex items-baseline gap-1">
                <div className="font-bold text-primary text-lg">LEAGUE</div>
                <div className="font-bold text-primary text-lg">NITE</div>
              </div>
            )}
          </div>
        </div>

        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/70">Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      end
                      className={({ isActive }) =>
                        isActive 
                          ? "bg-primary/20 text-primary border border-primary/30 font-medium" 
                          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      }
                    >
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* League Management */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/70">League Management</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <NavLink 
                    to="/dashboard"
                    className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>My Leagues</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Quick Actions */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/70">Quick Actions</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <SidebarMenuItem key={action.title}>
                    <SidebarMenuButton asChild>
                      <NavLink 
                        to={action.url}
                        className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      >
                      <Icon className="w-4 h-4" />
                      <span>{action.title}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Labs Section */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/70">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-4 h-4" />
                <span>Labs</span>
              </div>
              {!collapsed && (
                <button
                  onClick={() => setLabsExpanded(!labsExpanded)}
                  className="hover:bg-sidebar-accent rounded p-1 transition-colors"
                >
                  {labsExpanded ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              )}
            </div>
          </SidebarGroupLabel>
          {(!collapsed || (isMobile && openMobile)) && labsExpanded && (
            <SidebarGroupContent>
              <SidebarMenu>
                {labsItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild>
                        <NavLink 
                          to={item.url}
                          className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        >
                          <Icon className="w-4 h-4" />
                          <span>{item.title}</span>
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          )}
          {/* Show Labs link when collapsed */}
          {collapsed && (
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to="/labs"
                      className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      title="Labs"
                    >
                      <FlaskConical className="w-4 h-4" />
                      <span>Labs</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          )}
        </SidebarGroup>

        {/* Authentication Section */}
        <SidebarGroup className="mt-auto">
          <SidebarGroupLabel className="text-sidebar-foreground/70">Account</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {isAuthenticated && user ? (
                <>
                  <SidebarMenuItem>
                    <div className="flex items-center gap-3 px-3 py-2 text-sm">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                        <UserCircle className="w-4 h-4 text-primary" />
                      </div>
                       {(!collapsed || (isMobile && openMobile)) && (
                         <div className="flex-1 min-w-0">
                           <p className="font-medium truncate text-sidebar-foreground">
                             {user.firstName} {user.lastName}
                           </p>
                           <p className="text-xs text-sidebar-foreground/70 truncate">
                             {user.email}
                           </p>
                         </div>
                       )}
                    </div>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <NavLink 
                        to="/settings"
                        className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      >
                        <Settings className="w-4 h-4" />
                        <span>Settings</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={handleLogout} className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20">
                      <LogOut className="h-4 w-4" />
                      <span>Logout</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </>
              ) : (
                <>
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => setIsAuthModalOpen(true)}>
                      <LogIn className="h-4 w-4" />
                      <span>Login</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <NavLink 
                        to="/settings"
                        className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      >
                        <Settings className="w-4 h-4" />
                        <span>Settings</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      </Sidebar>

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
      />
      
      <SessionModal 
        open={sessionModalOpen} 
        onOpenChange={setSessionModalOpen} 
      />
    </>
  );
}
