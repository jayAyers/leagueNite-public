import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { 
  Settings, 
  Users, 
  UserPlus, 
  UserMinus, 
  Crown, 
  Shield, 
  Trash2,
  AlertTriangle,
  CheckCircle,
  Play,
  Target,
  TrendingUp,
  BarChart3,
  Plus,
  Minus,
  Search
} from 'lucide-react';
import { UnifiedEvent, getDefaultTableOptions } from '@/types/unifiedEvent';
import { useAuth } from '@/contexts/AuthContext';

interface EventAdminPanelProps {
  event: UnifiedEvent;
  onUpdateEvent: (updatedEvent: Partial<UnifiedEvent>) => void;
  onDeleteEvent: () => void;
  onTableOptionsChange?: (options: {
    showHdcp: boolean;
    showPlusMinus200: boolean;
    showRank: boolean;
    showAvg: boolean;
    showName: boolean;
    showHdcpPersonal: boolean;
    showGames: boolean;
    showScratch: boolean;
    showHdcpTotal: boolean;
    showTotal: boolean;
    showBottomTotal: boolean;
    showBottomHandicap: boolean;
    showBottomHdcpTotal: boolean;
  }) => void;
  className?: string;
}

export const EventAdminPanel: React.FC<EventAdminPanelProps> = ({
  event,
  onUpdateEvent,
  onDeleteEvent,
  onTableOptionsChange,
  className = ""
}) => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [allowAlias, setAllowAlias] = useState(false);
  const [activeTab, setActiveTab] = useState(() => {
    // Load active tab from localStorage
    const savedTab = localStorage.getItem(`event-admin-tab-${event.id}`);
    return (savedTab === 'match-play' || savedTab === 'participants' || savedTab === 'scoresheet') ? savedTab : 'match-play';
  });

  // Save modal state to localStorage
  const handleModalOpenChange = (open: boolean) => {
    setIsOpen(open);
    localStorage.setItem(`event-admin-modal-${event.id}`, open.toString());
  };

  // Save active tab to localStorage
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    localStorage.setItem(`event-admin-tab-${event.id}`, tab);
  };

  // Generate alias letter for position
  const generateAlias = (index: number): string => {
    return String.fromCharCode(65 + index); // A, B, C, D, etc.
  };
  const [totalGames, setTotalGames] = useState(event.maxGames || 3);

  // Table Options State - Initialize from event's tableOptions if available, but disable HDCP for scratch mode
  const [showHdcp, setShowHdcp] = useState(
    event.matchType === 'scratch' ? false : (event.tableOptions?.showHdcp ?? false)
  );
  const [showPlusMinus200, setShowPlusMinus200] = useState(
    event.tableOptions?.showPlusMinus200 ?? false // Allow +/- 200 in both modes
  );
  const [showRank, setShowRank] = useState(event.tableOptions?.showRank ?? false);
  const [showAvg, setShowAvg] = useState(event.tableOptions?.showAvg ?? false);
  const [showName, setName] = useState(event.tableOptions?.showName ?? false);
  const [showHdcpPersonal, setShowHdcpPersonal] = useState(event.tableOptions?.showHdcpPersonal ?? false);
  const [showGames, setShowGames] = useState(event.tableOptions?.showGames ?? false);
  const [showScratch, setShowScratch] = useState(event.tableOptions?.showScratch ?? false);
  const [showHdcpTotal, setShowHdcpTotal] = useState(event.tableOptions?.showHdcpTotal ?? false);
  const [showTotal, setShowTotal] = useState(event.tableOptions?.showTotal ?? false);

  // Bottom Rows State - Initialize from event's tableOptions if available
  const [showBottomTotal, setShowBottomTotal] = useState(event.tableOptions?.showBottomTotal ?? true);
  const [showBottomHandicap, setShowBottomHandicap] = useState(event.tableOptions?.showBottomHandicap ?? true);
  const [showBottomHdcpTotal, setShowBottomHdcpTotal] = useState(event.tableOptions?.showBottomHdcpTotal ?? true);

  // When match type changes, update HDCP-related options
  React.useEffect(() => {
    if (event.matchType === 'scratch') {
      // Disable HDCP-related options in scratch mode (but keep +/- 200)
      setShowHdcp(false);
      // Keep +/- 200 enabled as it's useful in scratch mode
      setShowHdcpPersonal(false);
      setShowHdcpTotal(false);
      setShowBottomHandicap(false);
      setShowBottomHdcpTotal(false);
    } else if (event.matchType === 'handicap') {
      // Automatically enable HDCP options when switching to handicap mode
      setShowHdcp(true);
      setShowPlusMinus200(true);
      setShowHdcpPersonal(true);
      setShowHdcpTotal(true);
      setShowBottomHandicap(true);
      setShowBottomHdcpTotal(true);
    }
  }, [event.matchType]);

  // Notify parent when table options change and save to event
  React.useEffect(() => {
    const tableOptions = {
      showHdcp: event.matchType === 'scratch' ? false : showHdcp,
      showPlusMinus200: showPlusMinus200, // Allow +/- 200 in both modes
      showRank,
      showAvg,
      showName,
      showHdcpPersonal,
      showGames,
      showScratch,
      showHdcpTotal,
      showTotal,
      showBottomTotal,
      showBottomHandicap,
      showBottomHdcpTotal,
    };

    // Notify parent component
    if (onTableOptionsChange) {
      onTableOptionsChange(tableOptions);
    }

    // Also save directly to the event
    if (isOpen) { // Only save when dialog is open to avoid initial load triggering save
      onUpdateEvent({ tableOptions });
    }
  }, [showHdcp, showPlusMinus200, showRank, showAvg, showName, showHdcpPersonal, showGames, showScratch, showHdcpTotal, showTotal, showBottomTotal, showBottomHandicap, showBottomHdcpTotal, isOpen, event.matchType]);

  // Check if current user has admin rights
  const canManage = event.isAdmin || event.isOwner;
  const canDelete = event.canDelete || event.isOwner;

  // Debug logging
  console.log('EventAdminPanel Debug:', {
    userId: user?.id,
    eventId: event.id,
    eventOwnerId: event.ownerId,
    eventAdminIds: event.adminIds,
    isOwner: event.isOwner,
    isAdmin: event.isAdmin,
    canEdit: event.canEdit,
    canDelete: event.canDelete,
    canManage
  });

  if (!canManage) {
    console.log('EventAdminPanel: Not showing - user cannot manage event');
    return null; // Don't show admin panel if user can't manage
  }

  const handleAddAdmin = () => {
    if (!newAdminEmail.trim()) return;
    
    // In a real app, this would make an API call to add admin
    const newAdmin = {
      id: `admin-${Date.now()}`,
      name: newAdminEmail.split('@')[0], // Use email prefix as name
      email: newAdminEmail
    };
    
    onUpdateEvent({
      adminIds: [...(event.adminIds || []), newAdmin.id],
      adminNames: [...(event.adminNames || []), newAdmin.name]
    });
    
    setNewAdminEmail('');
  };

  const handleRemoveAdmin = (adminId: string, adminName: string) => {
    onUpdateEvent({
      adminIds: event.adminIds?.filter(id => id !== adminId) || [],
      adminNames: event.adminNames?.filter(name => name !== adminName) || []
    });
  };

  // Simple participant management functions
  const handleAddParticipant = () => {
    const newParticipant = {
      id: `participant-${Date.now()}`,
      name: '',
      scores: [],
      total: 0,
      average: 0,
      handicap: 0,
      isMember: false
    };
    
    const updatedPlayers = [...(event.players || []), newParticipant];
    onUpdateEvent({ players: updatedPlayers });
  };

  const handleUpdateParticipantName = (playerId: string, name: string) => {
    const updatedPlayers = event.players?.map(player => 
      player.id === playerId ? { ...player, name } : player
    ) || [];
    onUpdateEvent({ players: updatedPlayers });
  };

  const handleUpdateParticipantHandicap = (playerId: string, handicap: number) => {
    const updatedPlayers = event.players?.map(player => 
      player.id === playerId ? { ...player, handicap } : player
    ) || [];
    onUpdateEvent({ players: updatedPlayers });
  };

  const handleUpdateParticipantAlias = (playerId: string, alias: string) => {
    // Convert to uppercase and limit to single character
    const cleanAlias = alias.toUpperCase().slice(0, 1);
    
    // Check for collisions with other players
    const existingAlias = event.players?.find(player => 
      player.id !== playerId && player.alias === cleanAlias
    );
    
    if (existingAlias && cleanAlias) {
      // Show collision warning but still allow the change
      console.warn(`Alias "${cleanAlias}" is already used by ${existingAlias.name}`);
      // You could add a toast notification here if you have a toast system
    }
    
    const updatedPlayers = event.players?.map(player => 
      player.id === playerId ? { ...player, alias: cleanAlias } : player
    ) || [];
    onUpdateEvent({ players: updatedPlayers });
  };

  const handleAutoAssignAliases = () => {
    if (!event.players) return;
    
    const updatedPlayers = event.players.map((player, index) => {
      // If player already has an alias, keep it
      if (player.alias) return player;
      
      // Generate a unique alias
      let alias = generateAlias(index);
      let counter = 0;
      
      // If the default alias is taken, try numbers
      while (event.players?.some(p => p.id !== player.id && p.alias === alias)) {
        counter++;
        alias = counter <= 9 ? counter.toString() : generateAlias(index + counter);
      }
      
      return { ...player, alias };
    });
    
    onUpdateEvent({ players: updatedPlayers });
  };

  const handleToggleParticipantType = (playerId: string) => {
    const updatedPlayers = event.players?.map(player => {
      if (player.id === playerId) {
        const newIsMember = !player.isMember;
        return {
          ...player,
          isMember: newIsMember,
          // If switching to member, get HDCP from user profile (simulated)
          // If switching to guest, keep current HDCP but make it editable
          handicap: newIsMember ? (player.baseAverage ? Math.max(0, Math.round((220 - player.baseAverage) * 0.9)) : 0) : player.handicap
        };
      }
      return player;
    }) || [];
    onUpdateEvent({ players: updatedPlayers });
  };

  const handleRemoveParticipant = (playerId: string) => {
    const updatedPlayers = event.players?.filter(player => player.id !== playerId) || [];
    onUpdateEvent({ players: updatedPlayers });
  };

  const handleDeleteEvent = async () => {
    setIsDeleting(true);
    try {
      // In a real app, this would make an API call to delete
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      onDeleteEvent();
      setIsOpen(false);
    } catch (error) {
      console.error('Error deleting event:', error);
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };


  const handleUpdateTotalGames = (newTotalGames: number) => {
    if (newTotalGames < 1 || newTotalGames > 10) return;
    
    // Update all players' scores arrays to match new total games
    const updatedPlayers = event.players?.map(player => {
      const newScores = [...player.scores];
      while (newScores.length < newTotalGames) {
        newScores.push(0);
      }
      while (newScores.length > newTotalGames) {
        newScores.pop();
      }
      
      return {
        ...player,
        scores: newScores,
        total: newScores.reduce((sum, score) => sum + score, 0),
        average: newScores.length > 0 ? newScores.reduce((sum, score) => sum + score, 0) / newScores.length : 0
      };
    }) || [];
    
    onUpdateEvent({
      players: updatedPlayers,
      maxGames: newTotalGames
    });
    
    setTotalGames(newTotalGames);
  };

  const handleEndGame = () => {
    // Mark the event as completed
    onUpdateEvent({
      status: 'completed',
      endDate: new Date().toISOString()
    });
  };

  const getPermissionLevel = () => {
    if (event.isOwner) return { label: 'Owner', icon: Crown, color: 'bg-yellow-500' };
    if (event.isAdmin) return { label: 'Admin', icon: Shield, color: 'bg-blue-500' };
    return { label: 'Viewer', icon: Users, color: 'bg-gray-500' };
  };

  const permission = getPermissionLevel();
  const PermissionIcon = permission.icon;

  return (
    <Dialog open={isOpen} onOpenChange={handleModalOpenChange}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className={`gap-2 ${className}`}
        >
          <Settings className="w-4 h-4" />
          Manage Event
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Event Management
          </DialogTitle>
          <DialogDescription>
            Manage event settings, admins, and permissions
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto py-4">
          <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="match-play" className="flex items-center gap-2">
                <Play className="w-4 h-4" />
                Match Play
              </TabsTrigger>
              <TabsTrigger value="participants" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Participants
              </TabsTrigger>
              <TabsTrigger value="scoresheet" className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Scoresheet
              </TabsTrigger>
            </TabsList>

            {/* Match Play Tab */}
            <TabsContent value="match-play" className="space-y-6">
              {/* Current User Permission */}
              <div className="bg-muted/50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full ${permission.color} flex items-center justify-center`}>
                      <PermissionIcon className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Your Permission Level</h3>
                      <p className="text-sm text-muted-foreground">
                        {permission.label} • {event.name}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary" className={permission.color}>
                    {permission.label}
                  </Badge>
                </div>
              </div>

              {/* Event Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Event Details
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="event-name">Event Name</Label>
                    <Input
                      id="event-name"
                      value={event.name}
                      onChange={(e) => onUpdateEvent({ name: e.target.value })}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="event-location">Location</Label>
                    <Input
                      id="event-location"
                      value={event.location || ''}
                      onChange={(e) => onUpdateEvent({ location: e.target.value })}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="event-date">Event Date</Label>
                    <Input
                      id="event-date"
                      type="date"
                      value={event.startDate && event.startDate.includes('T') ? event.startDate.split('T')[0] : event.startDate || ''}
                      onChange={(e) => {
                        if (e.target.value) {
                          // Use the date string directly to avoid timezone conversion
                          const dateStr = e.target.value + 'T00:00:00.000Z';
                          onUpdateEvent({ 
                            startDate: dateStr,
                            endDate: dateStr // Set end date same as start date for single-day events
                          });
                        }
                      }}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="event-time">Start Time (Optional)</Label>
                    <Input
                      id="event-time"
                      type="time"
                      value={event.startTime || ''}
                      onChange={(e) => onUpdateEvent({ startTime: e.target.value })}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="event-status">Status</Label>
                    <Select
                      value={event.status}
                      onValueChange={(value) => onUpdateEvent({ status: value as any })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="scheduled">Scheduled</SelectItem>
                        <SelectItem value="live">Live</SelectItem>
                        <SelectItem value="paused">Paused</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="max-players">Max Players</Label>
                    <Input
                      id="max-players"
                      type="number"
                      value={event.maxPlayers}
                      onChange={(e) => onUpdateEvent({ maxPlayers: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="match-type">Match Type</Label>
                    <Select
                      value={event.matchType || 'scratch'}
                      onValueChange={(value: 'scratch' | 'handicap') => {
                        onUpdateEvent({
                          matchType: value
                        });
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select match type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="scratch">
                          <div className="flex items-center gap-2">
                            <Target className="w-4 h-4" />
                            <span>Scratch</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="handicap">
                          <div className="flex items-center gap-2">
                            <TrendingUp className="w-4 h-4" />
                            <span>Handicap</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground mt-1">
                      {event.matchType === 'scratch' 
                        ? 'Scratch mode: Shows raw scores without handicap adjustments'
                        : 'Handicap mode: Shows scores with handicap calculations and adjustments'
                      }
                    </p>
                  </div>
                </div>
                
              </div>


              {/* Admin Management */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Event Admins
                </h3>
                
                {/* Current Admins */}
                <div className="space-y-2">
                  <Label>Current Admins</Label>
                  <div className="space-y-2">
                    {/* Owner */}
                    {event.ownerName && (
                      <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                        <div className="flex items-center gap-3">
                          <Crown className="w-4 h-4 text-yellow-600" />
                          <span className="font-medium">{event.ownerName}</span>
                          <Badge variant="secondary" className="bg-yellow-500 text-white">
                            Owner
                          </Badge>
                        </div>
                      </div>
                    )}
                    
                    {/* Admins */}
                    {event.adminNames?.map((adminName, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                        <div className="flex items-center gap-3">
                          <Shield className="w-4 h-4 text-blue-600" />
                          <span className="font-medium">{adminName}</span>
                          <Badge variant="secondary" className="bg-blue-500 text-white">
                            Admin
                          </Badge>
                        </div>
                        {event.isOwner && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveAdmin(event.adminIds?.[index] || '', adminName)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <UserMinus className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Add New Admin */}
                {event.isOwner && (
                  <div className="space-y-2">
                    <Label htmlFor="new-admin">Add Admin</Label>
                    <div className="flex gap-2">
                      <Input
                        id="new-admin"
                        type="email"
                        placeholder="Enter admin email"
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleAddAdmin()}
                      />
                      <Button onClick={handleAddAdmin} disabled={!newAdminEmail.trim()}>
                        <UserPlus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Danger Zone */}
              {canDelete && (
                <div className="space-y-4 border-t pt-6">
                  <h3 className="text-lg font-semibold text-red-600 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    Danger Zone
                  </h3>
                  
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-red-800 dark:text-red-200">Delete Event</h4>
                        <p className="text-sm text-red-600 dark:text-red-300">
                          This action cannot be undone. All event data will be permanently deleted.
                        </p>
                      </div>
                      <Button
                        variant="destructive"
                        onClick={() => setShowDeleteConfirm(true)}
                        disabled={isDeleting}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Event
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>

            {/* Participants Tab */}
            <TabsContent value="participants" className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Participants
                  </h3>
                  <div className="flex gap-2">
                    <Button onClick={() => setShowSearchModal(true)} variant="outline" size="sm" disabled={!canManage}>
                      <Search className="h-4 w-4 mr-2" />
                      Search
                    </Button>
                    <Button onClick={() => handleAddParticipant()} size="sm" disabled={!canManage}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Participant
                    </Button>
                  </div>
                </div>

                {/* Alias Toggle */}
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border">
                  <div className="flex items-center gap-2">
                    <Switch
                      id="allow-alias"
                      checked={allowAlias}
                      onCheckedChange={setAllowAlias}
                      disabled={!canManage}
                    />
                    <Label htmlFor="allow-alias" className="text-sm font-medium">
                      Allow Alias
                    </Label>
                    <span className="text-xs text-muted-foreground">
                      Use position letters (A, B, C) instead of names
                    </span>
                  </div>
                  
                  {/* Auto-assign Aliases Button */}
                  {allowAlias && canManage && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleAutoAssignAliases}
                      className="text-xs"
                    >
                      Auto-Assign
                    </Button>
                  )}
                </div>

                {event.players && event.players.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
                    <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No participants added yet</p>
                    <p className="text-sm">Click "Add Participant" to get started</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {event.players?.map((player, index) => (
                      <div key={player.id} className="space-y-3 p-3 border rounded-lg">
                        <div className="flex items-center gap-2">
                          {/* Alias Field - Only show when alias mode is enabled */}
                          {allowAlias && (
                            <Input
                              value={player.alias || generateAlias(index)}
                              onChange={(e) => handleUpdateParticipantAlias(player.id, e.target.value)}
                              className={`w-16 text-center font-mono font-bold ${
                                player.alias && event.players?.some(p => 
                                  p.id !== player.id && p.alias === player.alias
                                ) ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : ''
                              }`}
                              placeholder="A"
                              maxLength={1}
                            />
                          )}
                          
                          <Input
                            value={player.name}
                            onChange={(e) => handleUpdateParticipantName(player.id, e.target.value)}
                            placeholder={allowAlias ? "Enter participant name" : "Enter participant name"}
                            className="flex-1"
                            disabled={!canManage || player.isMember}
                          />
                          
                          {/* HDCP Field - Only show for handicap games */}
                          {event.matchType !== 'scratch' && (
                            <>
                              <Label htmlFor={`handicap-${player.id}`} className="text-sm font-medium whitespace-nowrap">
                                HDCP:
                              </Label>
                              <Input
                                id={`handicap-${player.id}`}
                                type="number"
                                min="0"
                                max="100"
                                value={player.handicap ?? ''}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  const handicap = value === '' ? 0 : parseInt(value, 10);
                                  if (!isNaN(handicap) && handicap >= 0 && handicap <= 100) {
                                    handleUpdateParticipantHandicap(player.id, handicap);
                                  }
                                }}
                                placeholder="0"
                                className="w-16"
                                disabled={!canManage || player.isMember}
                              />
                            </>
                          )}
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleParticipantType(player.id)}
                            disabled={!canManage}
                            className="min-w-[80px]"
                          >
                            {player.isMember ? "Member" : "Guest"}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRemoveParticipant(player.id)}
                            disabled={!canManage}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        {/* Alias Collision Warning */}
                        {allowAlias && player.alias && event.players?.some(p => 
                          p.id !== player.id && p.alias === player.alias
                        ) && (
                          <div className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
                            <AlertTriangle className="h-3 w-3" />
                            <span>Alias "{player.alias}" is already used by another player</span>
                          </div>
                        )}
                        
                        {/* HDCP Status - Only show for handicap games */}
                        {event.matchType !== 'scratch' && (
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            {player.isMember ? (
                              <span>HDCP from user profile</span>
                            ) : (
                              <span>HDCP manually editable</span>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Scoresheet Tab */}
            <TabsContent value="scoresheet" className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Scoresheet Settings
                </h3>
                
                
                {/* Total Games */}
                <div className="space-y-2">
                  <Label htmlFor="total-games">Total Games</Label>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleUpdateTotalGames(totalGames - 1)}
                      disabled={totalGames <= 1}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <Input
                      id="total-games"
                      type="number"
                      min="1"
                      max="10"
                      value={totalGames}
                      onChange={(e) => handleUpdateTotalGames(parseInt(e.target.value) || 1)}
                      className="w-20 text-center"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleUpdateTotalGames(totalGames + 1)}
                      disabled={totalGames >= 10}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                    <span className="text-sm text-muted-foreground ml-2">
                      {totalGames} {totalGames === 1 ? 'game' : 'games'}
                    </span>
                  </div>
                </div>

                {/* Table Options */}
                <div className="space-y-4 border-t pt-4">
                  <h4 className="font-medium flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    Table Options
                  </h4>
                  
                  {/* Toggles */}
                  <div className="space-y-3">
                    <h5 className="text-sm font-medium text-muted-foreground mt-4">Toggles</h5>
                    <hr className="border-muted" />
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <Label htmlFor="hdcp-toggle" className="text-sm font-medium">
                            HDCP
                          </Label>
                          <p className="text-xs text-muted-foreground">
                            {event.matchType === 'scratch'
                              ? 'Disabled in Scratch mode'
                              : 'Shows game scores with HDCP applied'}
                          </p>
                        </div>
                        <Switch
                          id="hdcp-toggle"
                          checked={event.matchType === 'scratch' ? false : showHdcp}
                          onCheckedChange={setShowHdcp}
                          disabled={event.matchType === 'scratch'}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <Label htmlFor="plus-minus-toggle" className="text-sm font-medium">
                            +/- 200
                          </Label>
                          <p className="text-xs text-muted-foreground">
                            <span className="text-green-600">+</span> when above 200, <span className="text-red-600">-</span> when below 200
                          </p>
                        </div>
                        <Switch
                          id="plus-minus-toggle"
                          checked={showPlusMinus200}
                          onCheckedChange={setShowPlusMinus200}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Column Descriptions */}
                  <div className="space-y-3">
                    <h5 className="text-sm font-medium text-muted-foreground mt-4">Top Columns</h5>
                    <hr className="border-muted" />
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <Label htmlFor="rank-toggle" className="text-sm font-medium">
                            Rank
                          </Label>
                          <p className="text-xs text-muted-foreground">Player ranking based on total score</p>
                        </div>
                        <Switch 
                          id="rank-toggle" 
                          checked={showRank}
                          onCheckedChange={setShowRank}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <Label htmlFor="avg-toggle" className="text-sm font-medium">
                            Avg
                          </Label>
                          <p className="text-xs text-muted-foreground">Player's average score per game</p>
                        </div>
                        <Switch 
                          id="avg-toggle" 
                          checked={showAvg}
                          onCheckedChange={setShowAvg}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <Label htmlFor="name-toggle" className="text-sm font-medium">
                            Name
                          </Label>
                          <p className="text-xs text-muted-foreground">Player name or identifier</p>
                        </div>
                        <Switch 
                          id="name-toggle" 
                          checked={showName}
                          onCheckedChange={setName}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <Label htmlFor="hdcp-personal-toggle" className="text-sm font-medium">
                            HDCP (Personal)
                          </Label>
                          <p className="text-xs text-muted-foreground">
                            {event.matchType === 'scratch'
                              ? 'Disabled in Scratch mode'
                              : 'Personal handicap value'}
                          </p>
                        </div>
                        <Switch
                          id="hdcp-personal-toggle"
                          checked={event.matchType === 'scratch' ? false : showHdcpPersonal}
                          onCheckedChange={setShowHdcpPersonal}
                          disabled={event.matchType === 'scratch'}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <Label htmlFor="games-toggle" className="text-sm font-medium">
                            Games
                          </Label>
                          <p className="text-xs text-muted-foreground">Individual game scores (G1, G2, G3...)</p>
                        </div>
                        <Switch 
                          id="games-toggle" 
                          checked={showGames}
                          onCheckedChange={setShowGames}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <Label htmlFor="scratch-toggle" className="text-sm font-medium">
                            SCRATCH
                          </Label>
                          <p className="text-xs text-muted-foreground">Total score without handicap</p>
                        </div>
                        <Switch 
                          id="scratch-toggle" 
                          checked={showScratch}
                          onCheckedChange={setShowScratch}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <Label htmlFor="hdcp-total-toggle" className="text-sm font-medium">
                            HDCP (Total)
                          </Label>
                          <p className="text-xs text-muted-foreground">
                            {event.matchType === 'scratch'
                              ? 'Disabled in Scratch mode'
                              : 'Total handicap points added'}
                          </p>
                        </div>
                        <Switch
                          id="hdcp-total-toggle"
                          checked={event.matchType === 'scratch' ? false : showHdcpTotal}
                          onCheckedChange={setShowHdcpTotal}
                          disabled={event.matchType === 'scratch'}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <Label htmlFor="total-toggle" className="text-sm font-medium">
                            Total
                          </Label>
                          <p className="text-xs text-muted-foreground">Final score with handicap applied</p>
                        </div>
                        <Switch 
                          id="total-toggle" 
                          checked={showTotal}
                          onCheckedChange={setShowTotal}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bottom Rows */}
                  <div className="space-y-3">
                    <h5 className="text-sm font-medium text-muted-foreground mt-4">Bottom Rows</h5>
                    <hr className="border-muted" />
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <Label htmlFor="bottom-total-toggle" className="text-sm font-medium">
                            Total
                          </Label>
                          <p className="text-xs text-muted-foreground">
                            Sum of all player scores and averages
                          </p>
                        </div>
                        <Switch 
                          id="bottom-total-toggle" 
                          checked={showBottomTotal}
                          onCheckedChange={setShowBottomTotal}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <Label htmlFor="bottom-handicap-toggle" className="text-sm font-medium">
                            Handicap
                          </Label>
                          <p className="text-xs text-muted-foreground">
                            {event.matchType === 'scratch'
                              ? 'Disabled in Scratch mode'
                              : 'Total handicap points for all players'}
                          </p>
                        </div>
                        <Switch
                          id="bottom-handicap-toggle"
                          checked={event.matchType === 'scratch' ? false : showBottomHandicap}
                          onCheckedChange={setShowBottomHandicap}
                          disabled={event.matchType === 'scratch'}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <Label htmlFor="bottom-hdcp-total-toggle" className="text-sm font-medium">
                            HDCP Total
                          </Label>
                          <p className="text-xs text-muted-foreground">
                            {event.matchType === 'scratch'
                              ? 'Disabled in Scratch mode'
                              : 'Combined handicap and scratch totals'}
                          </p>
                        </div>
                        <Switch
                          id="bottom-hdcp-total-toggle"
                          checked={event.matchType === 'scratch' ? false : showBottomHdcpTotal}
                          onCheckedChange={setShowBottomHdcpTotal}
                          disabled={event.matchType === 'scratch'}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Game Actions */}
                <div className="space-y-4 border-t pt-4">
                  <h4 className="font-medium">Game Actions</h4>
                  
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => onUpdateEvent({ status: 'paused' })}
                      disabled={event.status === 'paused'}
                    >
                      <AlertTriangle className="w-4 h-4 mr-2" />
                      Pause Game
                    </Button>
                    
                    <Button
                      variant="outline"
                      onClick={() => onUpdateEvent({ status: 'live' })}
                      disabled={event.status === 'live'}
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Resume Game
                    </Button>
                    
                    <Button
                      variant="destructive"
                      onClick={handleEndGame}
                      disabled={event.status === 'completed'}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      End Game
                    </Button>
                  </div>
                  
                  {event.status === 'completed' && (
                    <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-medium text-green-800 dark:text-green-200">
                          Game completed on {new Date(event.endDate || '').toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Fixed Footer */}
        <div className="flex-shrink-0 border-t pt-4 mt-4">
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
            >
              Close
            </Button>
          </div>
        </div>

        {/* Delete Confirmation Dialog */}
        <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="w-5 h-5" />
                Confirm Deletion
              </DialogTitle>
              <DialogDescription>
                Are you sure you want to delete "{event.name}"? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteEvent}
                disabled={isDeleting}
                className="gap-2"
              >
                {isDeleting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    Delete Event
                  </>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Search Participants Modal */}
        <Dialog open={showSearchModal} onOpenChange={setShowSearchModal}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Search className="w-5 h-5" />
                Search Participants
              </DialogTitle>
              <DialogDescription>
                Find existing members to add to this event
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              {/* Search Input */}
              <div className="flex gap-2">
                <Input
                  placeholder="Search by name, email, or member ID..."
                  className="flex-1"
                />
                <Button>
                  <Search className="w-4 h-4 mr-2" />
                  Search
                </Button>
              </div>
              
              {/* Search Results */}
              <div className="border rounded-lg p-4">
                <p className="text-sm text-muted-foreground text-center py-8">
                  Search functionality coming soon...
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
};
