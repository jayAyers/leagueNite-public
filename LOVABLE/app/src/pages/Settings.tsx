import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Bell, Moon, Sun, Palette, User, Shield, Globe, Check, Mic } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useColorScheme, ColorScheme } from "@/hooks/useColorScheme";
import { useTheme } from "@/hooks/useTheme";
import { useLayoutColors } from "@/hooks/useLayoutColors";
import { useVoiceSettings } from "@/contexts/VoiceSettingsContext";
import { TickerOptions } from "@/components/TickerOptions";
import authService from "@/services/authService";
import { AuthModal } from "@/components/auth/AuthModal";
import { useAuth } from "@/contexts/AuthContext";
import { AccessDenied } from "@/components/auth/AccessDenied";

const Settings = () => {
  const { toast } = useToast();
  const { currentScheme, setColorScheme, availableSchemes } = useColorScheme();
  const { theme, setTheme } = useTheme();
  const { colors, updateColors, colorOptions } = useLayoutColors();
  const { 
    settings: voiceSettings, 
    effectiveSettings, 
    isAuthenticated,
    updateSettings: updateVoiceSettings, 
    toggleCrossDeviceSync,
    reloadFromServer 
  } = useVoiceSettings();
  const { user: authUser, isAuthenticated: authIsAuthenticated } = useAuth();
  const isLoggedIn = authIsAuthenticated;
  const [userEmail, setUserEmail] = useState<string>(authUser?.email || authService.currentUser?.email || "");
  const [notifications, setNotifications] = useState(true);
  const [language, setLanguage] = useState('en');

  // Diagnose modal state
  const [diagOpen, setDiagOpen] = useState(false);
  // Auth modal
  const [authOpen, setAuthOpen] = useState(false);

  // React to global logout event to refresh server-backed preferences UI quickly
  useEffect(() => {
    const onLogout = () => {
      // Clear any memoized email and let effectiveSettings reflect unauth state
      setUserEmail("");
    };
    window.addEventListener('leaguenite:logout', onLogout);
    return () => window.removeEventListener('leaguenite:logout', onLogout);
  }, []);
  const [diagEmail, setDiagEmail] = useState("");
  const [diagPassword, setDiagPassword] = useState("");
  const [diagLogs, setDiagLogs] = useState<string[]>([]);
  const [diagRunning, setDiagRunning] = useState(false);

  // Reflect current auth state for simple UX indicator (updates on login/logout)
  useEffect(() => {
    setUserEmail(authUser?.email || authService.currentUser?.email || (() => {
      try { return JSON.parse(localStorage.getItem('currentUser') || 'null')?.email || ""; } catch { return ""; }
    })());
  }, [authUser, authIsAuthenticated]);

  const handleSave = () => {
    toast({
      title: "Settings saved",
      description: "Your preferences have been updated successfully.",
    });
  };

  // Show access denied if not authenticated
  if (!authUser && !authIsAuthenticated) {
    return (
      <AccessDenied 
        title="Settings Access Required"
        message="Please log in to customize your preferences and manage your account settings."
      />
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">Manage your account preferences and app settings.</p>
          {isLoggedIn && (
            <p className="mt-2 text-sm text-green-600">Signed in as <span className="font-mono">{userEmail || 'unknown'}</span></p>
          )}
        </div>

        {/* Theme & Appearance - Available for everyone */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              Theme & Appearance
            </CardTitle>
            <CardDescription>
              Customize how the app looks and feels
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Color Theme</Label>
                <p className="text-sm text-muted-foreground">
                  Choose your preferred color scheme
                </p>
              </div>
              <Select value={theme} onValueChange={setTheme}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">
                    <div className="flex items-center gap-2">
                      <Sun className="h-4 w-4" />
                      Light
                    </div>
                  </SelectItem>
                  <SelectItem value="dark">
                    <div className="flex items-center gap-2">
                      <Moon className="h-4 w-4" />
                      Dark
                    </div>
                  </SelectItem>
                  <SelectItem value="system">
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      System
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Color Scheme</Label>
                <p className="text-sm text-muted-foreground">
                  Choose your preferred color palette
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {availableSchemes.map((scheme) => (
                  <Button
                    key={scheme}
                    variant={currentScheme === scheme ? "default" : "outline"}
                    size="sm"
                    onClick={() => setColorScheme(scheme)}
                    className="capitalize relative"
                  >
                    {currentScheme === scheme && (
                      <Check className="h-3 w-3 mr-1" />
                    )}
                    {scheme}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Sidebar Background</Label>
                <p className="text-sm text-muted-foreground">
                  Choose the sidebar background color
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {colorOptions.map((option) => (
                  <Button
                    key={option}
                    variant={colors.sidebar === option ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateColors({ sidebar: option })}
                    className="capitalize"
                  >
                    {colors.sidebar === option && (
                      <Check className="h-3 w-3 mr-1" />
                    )}
                    {option}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Ticker Background</Label>
                <p className="text-sm text-muted-foreground">
                  Choose the event ticker background color
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {colorOptions.map((option) => (
                  <Button
                    key={option}
                    variant={colors.ticker === option ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateColors({ ticker: option })}
                    className="capitalize"
                  >
                    {colors.ticker === option && (
                      <Check className="h-3 w-3 mr-1" />
                    )}
                    {option}
                  </Button>
                ))}
              </div>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Language</Label>
                <p className="text-sm text-muted-foreground">
                  Select your preferred language
                </p>
              </div>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Español</SelectItem>
                  <SelectItem value="fr">Français</SelectItem>
                  <SelectItem value="de">Deutsch</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {isLoggedIn ? (
          <>
            {/* Account Settings - Logged in users only */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Account Settings
                  <Badge variant="outline" className="ml-1">WIP</Badge>
                </CardTitle>
                <CardDescription>
                  Manage your personal information and account details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input id="username" defaultValue="alex_player" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" defaultValue="alex@email.com" />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input id="firstName" defaultValue="Alex" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input id="lastName" defaultValue="Johnson" />
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <Input id="currentPassword" type="password" placeholder="Enter current password" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">New Password</Label>
                    <Input id="newPassword" type="password" placeholder="Enter new password" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <Input id="confirmPassword" type="password" placeholder="Confirm new password" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Privacy & Security */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Privacy & Security
                  <Badge variant="outline" className="ml-1">WIP</Badge>
                </CardTitle>
                <CardDescription>
                  Control your privacy settings and security preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Two-Factor Authentication</Label>
                    <p className="text-sm text-muted-foreground">
                      Add an extra layer of security to your account
                    </p>
                  </div>
                  <Badge variant="outline">Not enabled</Badge>
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Profile Visibility</Label>
                    <p className="text-sm text-muted-foreground">
                      Control who can see your profile information
                    </p>
                  </div>
                  <Select defaultValue="friends">
                    <SelectTrigger className="w-[140px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">Public</SelectItem>
                      <SelectItem value="friends">Friends Only</SelectItem>
                      <SelectItem value="private">Private</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Data Sharing</Label>
                    <p className="text-sm text-muted-foreground">
                      Allow anonymous usage data to help improve the app
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>

            {/* Notifications */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Notifications
                  <Badge variant="outline" className="ml-1">WIP</Badge>
                </CardTitle>
                <CardDescription>
                  Choose what notifications you want to receive
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Push Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications on your device
                    </p>
                  </div>
                  <Switch checked={notifications} onCheckedChange={setNotifications} />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Tournament Updates</Label>
                    <p className="text-sm text-muted-foreground">
                      Get notified about tournament registrations and results
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Team Invitations</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications when invited to join teams
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Friend Requests</Label>
                    <p className="text-sm text-muted-foreground">
                      Get notified about new friend requests
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>

            {/* Voice Control Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mic className="h-5 w-5" />
                  Voice Control
                </CardTitle>
                <CardDescription>
                  Configure voice control preferences and accessibility options
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Voice Command Helper</Label>
                    <p className="text-sm text-muted-foreground">
                      Show interactive prompts to guide voice commands
                    </p>
                  </div>
                  <Switch 
                    checked={voiceSettings.showPrompt} 
                    onCheckedChange={(checked) => updateVoiceSettings({ showPrompt: checked })} 
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Audio Feedback</Label>
                    <p className="text-sm text-muted-foreground">
                      Play beep sounds to confirm voice command steps
                    </p>
                  </div>
                  <Switch 
                    checked={voiceSettings.audioFeedback} 
                    onCheckedChange={(checked) => updateVoiceSettings({ audioFeedback: checked })} 
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Continuous Listening</Label>
                    <p className="text-sm text-muted-foreground">
                      Keep listening for multiple commands without clicking the mic each time
                    </p>
                  </div>
                  <Switch 
                    checked={voiceSettings.continuousListening} 
                    onCheckedChange={(checked) => updateVoiceSettings({ continuousListening: checked })} 
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Label className={!isAuthenticated ? 'text-muted-foreground' : ''}>
                        Cross-Device Sync
                      </Label>
                      {!isAuthenticated && (
                        <Badge variant="secondary" className="text-xs">
                          Requires Login
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {isAuthenticated 
                        ? "Share voice clause state across your signed-in devices" 
                        : "Log in to sync voice settings across devices"
                      }
                    </p>
                  </div>
                  <Switch 
                    checked={effectiveSettings.crossDeviceSyncEnabled}
                    disabled={!isAuthenticated}
                    onCheckedChange={toggleCrossDeviceSync}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Label className={!effectiveSettings.crossDeviceSyncEnabled ? 'text-muted-foreground' : ''}>
                        Auto Take Control
                      </Label>
                      {!effectiveSettings.crossDeviceSyncEnabled && (
                        <Badge variant="secondary" className="text-xs">
                          Requires Sync
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {effectiveSettings.crossDeviceSyncEnabled 
                        ? "Automatically start listening on this device when a synced update arrives (default off)"
                        : "Enable Cross-Device Sync to use this feature"
                      }
                    </p>
                  </div>
                  <Switch 
                    checked={effectiveSettings.autoTakeControlOnSync}
                    disabled={!effectiveSettings.crossDeviceSyncEnabled}
                    onCheckedChange={(checked) => updateVoiceSettings({ autoTakeControlOnSync: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Idle Timeout (seconds)</Label>
                    <p className="text-sm text-muted-foreground">
                      Time with no activity before showing Resume prompt
                    </p>
                  </div>
                  <div className="w-32">
                    <Input 
                      type="number" 
                      min={10} max={600}
                      value={Math.round(voiceSettings.idleTimeoutMs / 1000)}
                      onChange={(e) => {
                        const secs = Math.max(10, Math.min(600, parseInt(e.target.value || '60', 10)));
                        updateVoiceSettings({ idleTimeoutMs: secs * 1000 });
                      }}
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label>Voice Command Examples</Label>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>• "Select Emily Davis" → "Game 2" → "Score 185"</p>
                    <p>• "Select Alex Chen" → "Game 1" → "Strike"</p>
                    <p>• "Select Mike Rodriguez" → "Game 3" → "Spare"</p>
                  </div>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Diagnose Auth (Frontend)</Label>
                    <p className="text-sm text-muted-foreground">
                      Runs health and login checks against the configured API
                    </p>
                  </div>
                  <Button variant="outline" onClick={() => setDiagOpen(true)}>Diagnose Auth</Button>
                </div>
              </CardContent>
            </Card>

            {/* Ticker Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Event Ticker
                </CardTitle>
                <CardDescription>
                  Customize the global event ticker appearance and behavior
                </CardDescription>
              </CardHeader>
              <CardContent>
                <TickerOptions showResetButton={true} />
              </CardContent>
            </Card>

            <Dialog open={diagOpen} onOpenChange={setDiagOpen}>
              <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                  <DialogTitle>Auth Diagnostics</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="text-sm text-muted-foreground">
                    API URL: <span className="font-mono">{import.meta.env.VITE_API_URL || "(not set)"}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input value={diagEmail} onChange={(e) => setDiagEmail(e.target.value)} placeholder="you@example.com" />
                    </div>
                    <div className="space-y-2">
                      <Label>Password</Label>
                      <Input type="password" value={diagPassword} onChange={(e) => setDiagPassword(e.target.value)} placeholder="••••••••" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button disabled={diagRunning} onClick={async () => {
                      setDiagRunning(true);
                      setDiagLogs([]);
                      const logs: string[] = [];
                      const push = (m: string) => { logs.push(m); setDiagLogs([...logs]); };
                      const api = (import.meta.env.VITE_API_URL as string) || "http://localhost:5000";
                      const pushRemedies = (kind: "health" | "login") => {
                        push("Troubleshooting tips:");
                        push("- Ensure the API container is running and reachable:");
                        push(`  - Open ${api}/api/health in your browser`);
                        push("- Verify LOVABLE/app/.env.local contains: VITE_API_URL=http://localhost:5000");
                        push("- If using Docker: docker compose -f LOVABLE/app/docker-compose.yml up -d api");
                        push("- Use http:// (not https://) for local API");
                        push("- If Windows Firewall prompts, allow access for Docker/LeagueNiteAPI");
                        push("- Open DevTools → Network for CORS errors; if present, ensure API allows origin http://localhost:3000");
                        if (kind === "login") {
                          push("- Confirm credentials are correct and the user exists");
                          push("- Check API logs for auth errors: docker compose -f LOVABLE/app/docker-compose.yml logs -f api");
                        }
                      };
                      // Check Vite
                      push("Checking Vite (port 3000)...\n");
                      try {
                        await fetch("/", { method: "HEAD" });
                        push("Vite: OK");
                      } catch {
                        push("Vite: could not verify (page still loaded)");
                      }
                      // Health
                      push(`GET ${api}/api/health`);
                      try {
                        const ctrl = new AbortController();
                        const t = setTimeout(() => ctrl.abort(), 5000);
                        const res = await fetch(`${api}/api/health`, { signal: ctrl.signal });
                        clearTimeout(t);
                        push(`Health status: ${res.status}`);
                        if (res.status !== 200) {
                          if (res.status === 404) {
                            push("Tip: 404 on /api/health — verify API path and VITE_API_URL host/port");
                          } else if (res.status >= 500) {
                            push("Tip: 5xx from API — check container logs: docker compose -f LOVABLE/app/docker-compose.yml logs -f api");
                          }
                        }
                      } catch (e:any) {
                        const msg = (e?.message || String(e)).toLowerCase();
                        push(`Health failed: ${e?.message || e}`);
                        if (msg.includes("failed to fetch") || msg.includes("network") || msg.includes("cors") || msg.includes("abort")) {
                          pushRemedies("health");
                        }
                      }
                      // Login (optional)
                      if (diagEmail && diagPassword) {
                        push(`POST ${api}/api/auth/login`);
                        try {
                          const res = await fetch(`${api}/api/auth/login`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ email: diagEmail, password: diagPassword })
                          });
                          const text = await res.text();
                          push(`Login status: ${res.status}`);
                          if (res.ok) {
                            push("Login OK (token received)");
                          } else {
                            push(`Login response: ${text}`);
                            if (res.status >= 500) {
                              push("Tip: 5xx from API — check auth service logs: docker compose -f LOVABLE/app/docker-compose.yml logs -f api");
                            } else if (res.status === 404) {
                              push("Tip: 404 — verify endpoint /api/auth/login and API base URL");
                            } else if (res.status === 401) {
                              push("Tip: 401 — check credentials and user registration");
                            }
                          }
                        } catch (e:any) {
                          const msg = (e?.message || String(e)).toLowerCase();
                          push(`Login failed: ${e?.message || e}`);
                          if (msg.includes("failed to fetch") || msg.includes("network") || msg.includes("cors") || msg.includes("abort")) {
                            pushRemedies("login");
                          }
                        }
                      } else {
                        push("Login skipped (enter email & password to test)");
                      }
                      setDiagRunning(false);
                    }}>Run</Button>
                    <Button variant="secondary" onClick={() => { navigator.clipboard.writeText(diagLogs.join("\n")); }}>Copy report</Button>
                  </div>
                  <div className="max-h-64 overflow-auto bg-muted p-3 rounded-md text-xs font-mono whitespace-pre-wrap">
                    {diagLogs.length === 0 ? "No output yet." : diagLogs.join("\n")}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </>
        ) : (
          <Card>
            <CardContent className="p-6 text-center">
              <h3 className="text-lg font-semibold mb-2">Sign in to access more settings</h3>
              <p className="text-muted-foreground mb-4">
                Create an account or sign in to manage your profile, notifications, and privacy settings.
              </p>
              <Button onClick={() => setAuthOpen(true)}>Sign In</Button>
            </CardContent>
          </Card>
        )}

        {/* Save Button */}
        <div className="flex justify-end">
          <Button onClick={handleSave} size="lg">
            Save Changes
          </Button>
        </div>
      </div>
      {/* Inline Auth Modal */}
      <AuthModal 
        isOpen={authOpen} 
        onClose={() => setAuthOpen(false)} 
        onAuthSuccess={async () => {
          // Update header and immediately pull preferences without full page refresh
          setUserEmail(authService.currentUser?.email || "");
          await reloadFromServer();
        }}
      />
    </div>
  );
};

export default Settings;