import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { VoiceSettingsProvider } from "@/contexts/VoiceSettingsContext";
import { TickerSettingsProvider } from "@/contexts/TickerSettingsContext";
import { PWAInstallPrompt } from "@/components/PWAInstallPrompt";
import { Home } from "@/pages/Home";
import { Dashboard } from "@/pages/Dashboard";
import { LeagueScoreboard } from "@/pages/LeagueScoreboard";
import { LeagueSession } from "@/pages/LeagueSession";
import { WeeklyScoringSheetPage } from "@/pages/WeeklyScoringSheet";
import { Login } from "@/pages/Login";
import { Tournaments } from "@/pages/Tournaments";
import TournamentDetail from "./pages/TournamentDetail";
import Profile from "./pages/Profile";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import Settings from "./pages/Settings";
import Scoresheet from "./pages/Scoresheet";
import Standings from "./pages/Standings";
import News from "./pages/News";
import Teams from "./pages/Teams";
import Shop from "./pages/Shop";
import Sessions from "./pages/Sessions";
import Session from "./pages/Session";
import SecurityTest from "./pages/SecurityTest";
import SecurityTestSimple from "./pages/SecurityTestSimple";
import TestPage from "./pages/TestPage";
import Unauthorized from "./pages/Unauthorized";
import Play from "./pages/Event";
import EventPage from "./pages/EventPage";
import EventList from "./pages/EventList";
import CreateEvent from "./pages/CreateEvent";
import QuickScore from "./pages/QuickScore";
import Entry from "./pages/Entry";
import Scoreboard from "./pages/Scoreboard";
import Search from "./pages/Search";
import Overview from "./pages/Overview";
import Laneplay from "./pages/Laneplay";
import Laneplay2 from "./pages/Laneplay2";
import Friends from "./pages/Friends";
import AdminDashboard from "./pages/AdminDashboard";
import AdminPage from "./pages/Admin";
import Labs from "./pages/Labs";
import Social from "./pages/Social";
import DatabaseEventsTest from "./pages/DatabaseEventsTest";
import DatabaseEventsDemo from "./pages/DatabaseEventsDemo";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AuthProvider>
          <VoiceSettingsProvider>
            <TickerSettingsProvider>
              <BrowserRouter>
            <Routes>
            <Route path="/" element={<Layout><Dashboard /></Layout>} />
            <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
            <Route path="/league/:leagueId/scoreboard" element={<Layout><LeagueScoreboard /></Layout>} />
            <Route path="/league/:leagueId/session" element={<Layout><LeagueSession /></Layout>} />
            <Route path="/league/:leagueId/session/:matchupId" element={<Layout><LeagueSession /></Layout>} />
            <Route path="/league/:leagueId/week/:weekNumber/scoring-sheet" element={<Layout><WeeklyScoringSheetPage /></Layout>} />
            <Route path="/tournaments" element={<Layout><Tournaments /></Layout>} />
            <Route path="/tournament/:id" element={<Layout><TournamentDetail /></Layout>} />
            <Route path="/profile" element={<Layout><Profile /></Layout>} />
            <Route path="/settings" element={<Layout><Settings /></Layout>} />
            <Route path="/scores" element={<Layout><Scoresheet /></Layout>} />
            <Route path="/scores/:eventId" element={<Layout><Scoresheet /></Layout>} />
            <Route path="/scoresheet/:eventId" element={<Layout><Scoresheet /></Layout>} />
            <Route path="/standings" element={<Layout><Standings /></Layout>} />
            <Route path="/news" element={<Layout><News /></Layout>} />
            <Route path="/teams" element={<Layout><Teams /></Layout>} />
            <Route path="/shop" element={<Layout><Shop /></Layout>} />
            <Route path="/register" element={<Layout><Register /></Layout>} />
            <Route path="/sessions" element={<Layout><Sessions /></Layout>} />
            <Route path="/play" element={<Layout><Play /></Layout>} />
            <Route path="/play/score" element={<Layout><QuickScore /></Layout>} />
            <Route path="/security-test" element={<Layout><SecurityTest /></Layout>} />
            <Route path="/security-test-simple" element={<Layout><SecurityTestSimple /></Layout>} />
            <Route path="/test" element={<Layout><TestPage /></Layout>} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="/events" element={<Layout><EventList /></Layout>} />
            <Route path="/events/create" element={<Layout><CreateEvent /></Layout>} />
            <Route path="/event/:eventId" element={<Layout><EventPage /></Layout>} />
            <Route path="/scoreboard" element={<Layout><Scoreboard /></Layout>} />
            <Route path="/standings/:eventId" element={<Layout><Scoresheet /></Layout>} />
            <Route path="/entry/:eventId" element={<Layout><Entry /></Layout>} />
            <Route path="/entry/:eventId/:playerId" element={<Layout><Entry /></Layout>} />
            <Route path="/search" element={<Layout><Search /></Layout>} />
            <Route path="/overview" element={<Layout><Overview /></Layout>} />
            <Route path="/laneplay" element={<Layout><Laneplay /></Layout>} />
            <Route path="/laneplay2" element={<Layout><Laneplay2 /></Layout>} />
            <Route path="/friends" element={<Layout><Friends /></Layout>} />
      <Route path="/admin" element={<Layout><AdminPage /></Layout>} />
      <Route path="/labs" element={<Layout><Labs /></Layout>} />
            <Route path="/social" element={<Layout><Social /></Layout>} />
            <Route path="/database-events-test" element={<Layout><DatabaseEventsTest /></Layout>} />
            <Route path="/database-events-demo" element={<Layout><DatabaseEventsDemo /></Layout>} />
            <Route path="/login" element={<Login />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
        <PWAInstallPrompt />
            </TickerSettingsProvider>
      </VoiceSettingsProvider>
      </AuthProvider>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
