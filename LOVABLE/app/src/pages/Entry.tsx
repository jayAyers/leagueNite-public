import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Save, RotateCcw, Check, X, Play, Clock, AlertCircle, Zap, Target } from 'lucide-react';
import Breadcrumb from '@/components/ui/breadcrumb';
import { toast } from '@/hooks/use-toast';

interface Player {
  id: string;
  name: string;
  game1: number;
  game2: number;
  game3: number;
  series: number;
  average: number;
}

interface ScoreEntry {
  game1: number;
  game2: number;
  game3: number;
  series: number;
  average: number;
}

const Entry: React.FC = () => {
  const { eventId, playerId } = useParams<{ eventId: string; playerId: string }>();
  const navigate = useNavigate();
  
  const [currentPlayer, setCurrentPlayer] = useState<Player>({
    id: playerId || '1',
    name: 'John Smith',
    game1: 156,
    game2: 189,
    game3: 142,
    series: 487,
    average: 162.3
  });

  const [scores, setScores] = useState<ScoreEntry>({
    game1: currentPlayer.game1,
    game2: currentPlayer.game2,
    game3: currentPlayer.game3,
    series: currentPlayer.series,
    average: currentPlayer.average
  });

  const [activeGame, setActiveGame] = useState<'game1' | 'game2' | 'game3'>('game1');
  const [isEditing, setIsEditing] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  // Quick score buttons - enhanced with common bowling scores
  const quickScores = [
    { value: 0, label: '0', color: 'bg-gray-500' },
    { value: 100, label: '100', color: 'bg-blue-500' },
    { value: 150, label: '150', color: 'bg-green-500' },
    { value: 180, label: '180', color: 'bg-yellow-500' },
    { value: 200, label: '200', color: 'bg-orange-500' },
    { value: 225, label: '225', color: 'bg-red-500' },
    { value: 250, label: '250', color: 'bg-purple-500' },
    { value: 275, label: '275', color: 'bg-pink-500' },
    { value: 290, label: '290', color: 'bg-indigo-500' },
    { value: 300, label: '300', color: 'bg-emerald-500' }
  ];

  // Auto-save functionality
  const autoSave = useCallback(async () => {
    if (!hasChanges) return;
    
    setIsSaving(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Here you would save to the backend
      console.log('Auto-saving scores:', scores);
      
      setLastSaved(new Date());
      setHasChanges(false);
      
      toast({
        title: "Scores saved",
        description: "Your changes have been automatically saved.",
        duration: 2000,
      });
    } catch (error) {
      toast({
        title: "Save failed",
        description: "Failed to save scores. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  }, [scores, hasChanges]);

  // Auto-save effect
  useEffect(() => {
    if (hasChanges) {
      const timer = setTimeout(autoSave, 2000); // Auto-save after 2 seconds of no changes
      return () => clearTimeout(timer);
    }
  }, [scores, hasChanges, autoSave]);

  useEffect(() => {
    // Check if scores have changed
    const hasChanges = 
      scores.game1 !== currentPlayer.game1 ||
      scores.game2 !== currentPlayer.game2 ||
      scores.game3 !== currentPlayer.game3;
    
    setHasChanges(hasChanges);
  }, [scores, currentPlayer]);

  // Validation
  useEffect(() => {
    const errors: string[] = [];
    
    Object.entries(scores).forEach(([game, score]) => {
      if (game === 'series' || game === 'average') return;
      
      if (score < 0) {
        errors.push(`${game} cannot be negative`);
      }
      if (score > 300) {
        errors.push(`${game} cannot exceed 300`);
      }
      if (score !== 0 && score < 50) {
        errors.push(`${game} seems unusually low (${score})`);
      }
    });
    
    setValidationErrors(errors);
  }, [scores]);

  const updateScore = (game: 'game1' | 'game2' | 'game3', value: number) => {
    const newScores = { ...scores, [game]: value };
    const series = newScores.game1 + newScores.game2 + newScores.game3;
    const average = Math.round((series / 3) * 10) / 10;
    
    setScores({
      ...newScores,
      series,
      average
    });
  };

  const handleQuickScore = (score: number) => {
    updateScore(activeGame, score);
    setIsEditing(true);
  };

  const handleManualInput = (game: 'game1' | 'game2' | 'game3', value: string) => {
    const numValue = parseInt(value) || 0;
    if (numValue >= 0 && numValue <= 300) {
      updateScore(game, numValue);
      setIsEditing(true);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('Saving scores:', scores);
      setIsEditing(false);
      setHasChanges(false);
      setLastSaved(new Date());
      
      toast({
        title: "Scores saved successfully!",
        description: `Series: ${scores.series}, Average: ${scores.average}`,
        duration: 3000,
      });
      
      // Navigate back to standings
      navigate(`/standings/${eventId}`);
    } catch (error) {
      toast({
        title: "Save failed",
        description: "Failed to save scores. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setScores({
      game1: currentPlayer.game1,
      game2: currentPlayer.game2,
      game3: currentPlayer.game3,
      series: currentPlayer.series,
      average: currentPlayer.average
    });
    setIsEditing(false);
    setHasChanges(false);
    setValidationErrors([]);
    
    toast({
      title: "Changes discarded",
      description: "All changes have been reverted.",
      duration: 2000,
    });
  };

  const getGameStatus = (game: 'game1' | 'game2' | 'game3') => {
    const score = scores[game];
    if (score === 0) return 'pending';
    if (score >= 250) return 'perfect';
    if (score >= 200) return 'excellent';
    if (score >= 150) return 'good';
    if (score >= 100) return 'average';
    return 'completed';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'perfect': return 'bg-emerald-500';
      case 'excellent': return 'bg-green-500';
      case 'good': return 'bg-blue-500';
      case 'average': return 'bg-yellow-500';
      case 'completed': return 'bg-gray-500';
      default: return 'bg-orange-500';
    }
  };

  const getCompletionPercentage = () => {
    const completedGames = [scores.game1, scores.game2, scores.game3].filter(score => score > 0).length;
    return (completedGames / 3) * 100;
  };

  const isSeriesComplete = scores.game1 > 0 && scores.game2 > 0 && scores.game3 > 0;

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-4xl">
      {/* Breadcrumb Navigation */}
      <Breadcrumb
        items={[
          { label: "Play!", href: "/play", icon: <Play className="h-4 w-4" /> },
          { label: "Monday Night League", href: `/standings/${eventId}` },
          { label: currentPlayer.name }
        ]}
        className="mb-4"
      />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/standings/${eventId}`)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Standings
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Score Entry</h1>
            <p className="text-muted-foreground">Enter scores for {currentPlayer.name}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Auto-save indicator */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {isSaving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                <span>Saving...</span>
              </>
            ) : lastSaved ? (
              <>
                <Check className="h-4 w-4 text-green-500" />
                <span>Saved {lastSaved.toLocaleTimeString()}</span>
              </>
            ) : (
              <>
                <Clock className="h-4 w-4" />
                <span>Not saved</span>
              </>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <Avatar className="h-10 w-10">
              <AvatarFallback>
                {currentPlayer.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{currentPlayer.name}</p>
              <p className="text-sm text-muted-foreground">Player</p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Indicator */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Series Progress</span>
            <span className="text-sm text-muted-foreground">{getCompletionPercentage().toFixed(0)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${getCompletionPercentage()}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>Game 1</span>
            <span>Game 2</span>
            <span>Game 3</span>
          </div>
        </CardContent>
      </Card>

      {/* Score Display */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Current Scores
          </CardTitle>
          <CardDescription>3-game series with automatic calculations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {(['game1', 'game2', 'game3'] as const).map((game, index) => (
              <div key={game} className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Badge 
                    variant="outline" 
                    className={`${getStatusColor(getGameStatus(game))} text-white`}
                  >
                    Game {index + 1}
                  </Badge>
                  {activeGame === game && isEditing && (
                    <Badge variant="secondary" className="animate-pulse">
                      <Zap className="h-3 w-3 mr-1" />
                      Editing
                    </Badge>
                  )}
                </div>
                <div className="text-4xl font-bold font-mono">
                  {scores[game]}
                </div>
                <div className="text-sm text-muted-foreground">
                  {getGameStatus(game) === 'perfect' && '🎯 Perfect Game!'}
                  {getGameStatus(game) === 'excellent' && '🔥 Excellent!'}
                  {getGameStatus(game) === 'good' && '👍 Good game!'}
                  {getGameStatus(game) === 'average' && '📊 Average'}
                  {getGameStatus(game) === 'completed' && '✅ Completed'}
                  {getGameStatus(game) === 'pending' && '⏳ Pending'}
                </div>
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Series Total</p>
              <p className="text-3xl font-bold font-mono">{scores.series}</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Average</p>
              <p className="text-3xl font-bold font-mono">{scores.average}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Score Entry Interface */}
      <Card>
        <CardHeader>
          <CardTitle>Enter Scores</CardTitle>
          <CardDescription>Select a game and enter scores quickly</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Game Selector */}
          <Tabs value={activeGame} onValueChange={(value: any) => setActiveGame(value)}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="game1" className="flex items-center gap-2">
                Game 1
                {scores.game1 > 0 && <Check className="h-3 w-3" />}
              </TabsTrigger>
              <TabsTrigger value="game2" className="flex items-center gap-2">
                Game 2
                {scores.game2 > 0 && <Check className="h-3 w-3" />}
              </TabsTrigger>
              <TabsTrigger value="game3" className="flex items-center gap-2">
                Game 3
                {scores.game3 > 0 && <Check className="h-3 w-3" />}
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Quick Game Buttons */}
          <div className="space-y-4">
            <Label className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Quick Select
            </Label>
            <div className="grid grid-cols-5 gap-2">
              {quickScores.map((score) => (
                <Button
                  key={score.value}
                  variant={scores[activeGame] === score.value ? "default" : "outline"}
                  onClick={() => handleQuickScore(score.value)}
                  className={`h-12 text-lg font-mono transition-all duration-200 ${
                    scores[activeGame] === score.value ? score.color : ''
                  }`}
                >
                  {score.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Manual Input */}
          <div className="space-y-2">
            <Label htmlFor="manual-score">Manual Entry</Label>
            <Input
              id="manual-score"
              type="number"
              min="0"
              max="300"
              value={scores[activeGame]}
              onChange={(e) => handleManualInput(activeGame, e.target.value)}
              className="text-center text-2xl font-mono h-12"
              placeholder="0-300"
            />
            <p className="text-sm text-muted-foreground text-center">
              Enter a score between 0 and 300
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 justify-center">
            {!isEditing ? (
              <Button 
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2"
                size="lg"
              >
                <Target className="h-4 w-4" />
                Edit Scores
              </Button>
            ) : (
              <>
                <Button 
                  onClick={handleSave}
                  disabled={!hasChanges || isSaving}
                  className="flex items-center gap-2"
                  size="lg"
                >
                  <Save className="h-4 w-4" />
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button 
                  variant="outline"
                  onClick={handleCancel}
                  disabled={isSaving}
                  className="flex items-center gap-2"
                  size="lg"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Validation Messages */}
      {validationErrors.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-red-600 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-red-800">Validation Issues:</p>
                <ul className="text-sm text-red-700 space-y-1">
                  {validationErrors.map((error, index) => (
                    <li key={index}>• {error}</li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Success Message */}
      {isSeriesComplete && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-green-700">
              <Check className="h-4 w-4" />
              <div>
                <p className="font-medium">Series Complete!</p>
                <p className="text-sm">Total: {scores.series} | Average: {scores.average}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Entry;
