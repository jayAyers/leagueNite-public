import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Users, Save, Settings } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

const Laneplay = () => {
  // Ball colors available
  const ballColors = [
    { name: 'Black', value: '#000000', icon: '⚫' },
    { name: 'Blue', value: '#2563eb', icon: '🔵' },
    { name: 'Red', value: '#dc2626', icon: '🔴' },
    { name: 'Green', value: '#16a34a', icon: '🟢' },
    { name: 'Purple', value: '#9333ea', icon: '🟣' },
    { name: 'Orange', value: '#ea580c', icon: '🟠' },
    { name: 'Yellow', value: '#eab308', icon: '🟡' },
    { name: 'Pink', value: '#ec4899', icon: '🩷' },
    { name: 'White', value: '#ffffff', icon: '⚪' },
    { name: 'Gray', value: '#6b7280', icon: '🔘' }
  ];

  // Initialize game state with proper structure
  const initializeGameState = () => {
    const players = [
      { id: 1, name: 'Player 1', color: 'bg-blue-500', handedness: 'right' },
      { id: 2, name: 'Player 2', color: 'bg-green-500', handedness: 'right' },
      { id: 3, name: 'Player 3', color: 'bg-purple-500', handedness: 'right' }
    ];

    const games = {};
    for (let gameNum = 1; gameNum <= 3; gameNum++) {
      games[gameNum] = {};
      for (let playerIdx = 0; playerIdx < players.length; playerIdx++) {
        games[gameNum][playerIdx] = {
          frames: {}
        };
        for (let frameNum = 1; frameNum <= 10; frameNum++) {
          const maxShots = frameNum === 10 ? 3 : 2;
          games[gameNum][playerIdx].frames[frameNum] = {
            shots: {},
            score: null,
            runningScore: null,
            isStrike: false,
            isSpare: false,
            isComplete: false
          };
          for (let shotNum = 1; shotNum <= maxShots; shotNum++) {
            games[gameNum][playerIdx].frames[frameNum].shots[shotNum] = {
              pinsKnocked: [],
              isFoul: false,
              isActive: false,
              visuallySelected: null,
              ballColor: ballColors[0], // Default to black ball
              hasBeenTaken: false // Track if shot was actually taken
            };
          }
        }
      }
    }

    return {
      currentGame: 1,
      currentPlayer: 0,
      currentFrame: 1,
      currentShot: 1,
      players,
      games,
      notes: '',
      breakPoint: 20,
      arrow: 20,
      feet: 36,
      bumpers: false,
      speed: 15,
      maxPlayers: 6,
      theme: 'light',
      autoAdvanceFrames: true,
      soundEffects: false,
      celebrations: true
    };
  };

  const [gameState, setGameState] = useState(initializeGameState());
  const [hotButton, setHotButton] = useState('X');
  const [showMaxScore, setShowMaxScore] = useState(false);
  const [playersExpanded, setPlayersExpanded] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [celebration, setCelebration] = useState(null);
  const [showBallSelector, setShowBallSelector] = useState(false);
  
  // Teams with handedness info
  const teams = {
    Delaware: [
      { name: 'Dad', handedness: 'right' },
      { name: 'Nick', handedness: 'right' },
      { name: 'Tim', handedness: 'right' },
      { name: 'Alton', handedness: 'right' },
      { name: 'Moe', handedness: 'right' },
      { name: 'Ron', handedness: 'right' }
    ],
    Choptank: [
      { name: 'Missy', handedness: 'right' },
      { name: 'Jordan', handedness: 'right' },
      { name: 'Jess', handedness: 'right' },
      { name: 'Zed', handedness: 'right' }
    ],
    'Ft Meade': [
      { name: 'Sherry', handedness: 'right' },
      { name: 'Randy', handedness: 'right' },
      { name: 'Dan', handedness: 'right' }
    ],
    'Usual Suspects': [
      { name: 'Tim', handedness: 'right' },
      { name: 'Dad', handedness: 'right' },
      { name: 'Me', handedness: 'left' }
    ]
  };
  
  const allFriends = Object.values(teams).flat().map(player => player.name);
  
  // State for autocomplete
  const [playerSuggestions, setPlayerSuggestions] = useState({});
  const [showSuggestions, setShowSuggestions] = useState({});

  // Pin layout for visual representation
  const pinLayout = [
    [7, 8, 9, 10],
    [4, 5, 6],
    [2, 3],
    [1]
  ];

  // Get current shot data
  const getCurrentShot = () => {
    const { currentGame, currentPlayer, currentFrame, currentShot, games } = gameState;
    return games[currentGame][currentPlayer].frames[currentFrame].shots[currentShot];
  };

  // Get inherited ball color from previous frame's shot
  const getInheritedBallColor = () => {
    const { currentGame, currentPlayer, currentFrame, currentShot, games } = gameState;
    
    // Don't inherit for first frame
    if (currentFrame === 1) return null;
    
    // Check if current shot is truly untouched
    const currentShotData = games[currentGame][currentPlayer].frames[currentFrame].shots[currentShot];
    if ((currentShotData.pinsKnocked && currentShotData.pinsKnocked.length > 0) || 
        currentShotData.isFoul || 
        currentShotData.ballColor) {
      return null; // Shot has been modified, don't inherit
    }
    
    // Get previous frame's same shot number, or shot 1 if it doesn't exist
    const prevFrame = currentFrame - 1;
    const prevFrameData = games[currentGame][currentPlayer].frames[prevFrame];
    const prevShot = prevFrameData.shots[currentShot] || prevFrameData.shots[1];
    
    return prevShot?.ballColor || null;
  };

  // Helper function to ensure ball color is set with inheritance
  const ensureBallColor = (currentShot, state = gameState) => {
    if (!currentShot.ballColor) {
      const { currentGame, currentPlayer, currentFrame, currentShot: shotNum, games } = state;
      
      // Don't inherit for first frame
      if (currentFrame === 1) {
        currentShot.ballColor = ballColors[0];
        return;
      }
      
      // Get previous frame's same shot number, or shot 1 if it doesn't exist
      const prevFrame = currentFrame - 1;
      const prevShot = games[currentGame][currentPlayer].frames[prevFrame].shots[shotNum] || 
                       games[currentGame][currentPlayer].frames[prevFrame].shots[1];
      
      currentShot.ballColor = prevShot?.ballColor || ballColors[0]; // Default to black
    }
  };

  // Get current shot with inherited ball color if applicable
  const getCurrentShotWithInheritance = () => {
    const shot = getCurrentShot();
    const inheritedBallColor = getInheritedBallColor();
    
    return {
      ...shot,
      ballColor: shot.ballColor || inheritedBallColor || ballColors[0]
    };
  };

  // Get current frame data
  const getCurrentFrame = () => {
    const { currentGame, currentPlayer, currentFrame, games } = gameState;
    return games[currentGame][currentPlayer].frames[currentFrame];
  };

  return (
    <div className="min-h-screen pb-20 p-4 bg-gray-100 text-gray-800">
      <style>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        .slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        .slider:focus {
          outline: none;
        }
        @keyframes celebration-bounce {
          0%, 100% { transform: scale(1) translateY(0); }
          25% { transform: scale(1.1) translateY(-10px); }
          50% { transform: scale(1.2) translateY(-20px); }
          75% { transform: scale(1.1) translateY(-10px); }
        }
        .celebration-animation {
          animation: celebration-bounce 1s ease-in-out;
        }
      `}</style>

      {/* Header */}
      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-4 text-2xl font-bold text-gray-800">
            🎳 Laneplay Engine
            <div className="flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              Live
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Button 
                variant="outline"
                size="sm"
                onClick={() => {
                  setGameState(prev => ({ ...prev, currentGame: Math.max(1, prev.currentGame - 1) }));
                  setHotButton('X');
                }}
                disabled={gameState.currentGame === 1}
              >
                <ChevronLeft size={16} />
              </Button>
              <span className="text-lg font-semibold">Game {gameState.currentGame} of 3</span>
              <Button 
                variant="outline"
                size="sm"
                onClick={() => {
                  setGameState(prev => ({ ...prev, currentGame: Math.min(3, prev.currentGame + 1) }));
                  setHotButton('X');
                }}
                disabled={gameState.currentGame === 3}
              >
                <ChevronRight size={16} />
              </Button>
            </div>
            <div className="text-sm text-gray-600">
              Frame {gameState.currentFrame}, Shot {gameState.currentShot}
            </div>
          </div>

          {/* Player Navigation */}
          <div className="flex items-center gap-2 mb-4">
            <Users size={20} className="text-gray-600" />
            
            <div className="flex gap-2">
              {gameState.players.map((player, index) => (
                <Button
                  key={player.id}
                  variant={gameState.currentPlayer === index ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setGameState(prev => ({ ...prev, currentPlayer: index }));
                    setHotButton('X');
                  }}
                  className={gameState.currentPlayer === index ? player.color : ''}
                >
                  {player.name}
                </Button>
              ))}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPlayersExpanded(!playersExpanded)}
            >
              {playersExpanded ? '−' : '+'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>Bowling Scorekeeper Features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">🎯 Pin Control</h3>
              <p className="text-sm text-gray-600">Interactive pin layout with visual feedback for strikes, spares, and splits</p>
            </div>
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">🎳 Ball Selection</h3>
              <p className="text-sm text-gray-600">Multiple ball colors with inheritance from previous frames</p>
            </div>
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">📍 Lane Positioning</h3>
              <p className="text-sm text-gray-600">Break point, arrow, feet, and speed controls for lane strategy</p>
            </div>
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">👥 Team Management</h3>
              <p className="text-sm text-gray-600">Load teams, manage players, track handedness</p>
            </div>
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">📊 Advanced Scoring</h3>
              <p className="text-sm text-gray-600">Proper 10th frame logic, split detection, running scores</p>
            </div>
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">🎉 Celebrations</h3>
              <p className="text-sm text-gray-600">Strike and spare celebrations with animations</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="fixed bottom-0 left-0 right-0 border-t shadow-lg z-30 bg-white border-gray-300">
        <div className="flex gap-2 justify-center p-4 max-w-md mx-auto">
          <Button 
            variant="outline"
            className="flex-1"
            disabled={gameState.currentFrame === 1}
          >
            ← Prev
          </Button>
          <Button 
            className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold text-xl"
          >
            X
          </Button>
          <Button 
            variant="outline"
            className="flex-1"
            disabled={gameState.currentFrame === 10}
          >
            Next →
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Laneplay;
