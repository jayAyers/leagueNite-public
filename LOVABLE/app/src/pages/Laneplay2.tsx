import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Users, Save, Settings } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const Laneplay2 = () => {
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
              ballColor: ballColors[0],
              hasBeenTaken: false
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

  // Get current frame data
  const getCurrentFrame = () => {
    const { currentGame, currentPlayer, currentFrame, games } = gameState;
    return games[currentGame][currentPlayer].frames[currentFrame];
  };

  // Get pin state for display
  const getPinState = (pinNumber) => {
    const currentFrame = getCurrentFrame();
    
    const isSelectedInCurrentShot = isPinKnockedInCurrentShot(pinNumber);
    if (isSelectedInCurrentShot) {
      return 'felled-current';
    }
    
    // Check if pin was knocked in previous shots
    for (let shotNum = 1; shotNum < gameState.currentShot; shotNum++) {
      const shot = currentFrame.shots[shotNum];
      if (shot.pinsKnocked?.includes(pinNumber)) {
        return 'disabled';
      }
    }
    
    return 'standing';
  };

  // Check if a pin is knocked in current shot
  const isPinKnockedInCurrentShot = (pinNumber) => {
    const currentShot = getCurrentShot();
    return currentShot.pinsKnocked?.includes(pinNumber) || false;
  };

  // Handle pin click
  const handlePinClick = (pinNumber) => {
    const pinState = getPinState(pinNumber);
    
    if (pinState === 'disabled') return;

    setGameState(prevState => {
      const newState = { ...prevState };
      const currentShot = newState.games[newState.currentGame][newState.currentPlayer]
        .frames[newState.currentFrame].shots[newState.currentShot];
      const currentFrame = newState.games[newState.currentGame][newState.currentPlayer]
        .frames[newState.currentFrame];

      const currentShotPins = currentShot.pinsKnocked || [];
      
      if (currentShotPins.includes(pinNumber)) {
        currentShot.pinsKnocked = currentShotPins.filter(p => p !== pinNumber);
        currentShot.visuallySelected = null;
        if (currentShot.pinsKnocked.length === 0) {
          currentShot.hasBeenTaken = true;
        }
      } else {
        if (currentShotPins.length === 0) {
          let knockedInFrame = [];
          for (let shotNum = 1; shotNum < newState.currentShot; shotNum++) {
            const shot = currentFrame.shots[shotNum];
            if (shot.pinsKnocked && !shot.isFoul) {
              knockedInFrame.push(...shot.pinsKnocked);
            }
          }
          
          const allPins = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
          const remainingPins = allPins.filter(pin => !knockedInFrame.includes(pin));
          
          if (remainingPins.length > 1) {
            currentShot.pinsKnocked = remainingPins.filter(pin => pin !== pinNumber);
            currentShot.isFoul = false;
            currentShot.visuallySelected = null;
            currentShot.hasBeenTaken = true;
          } else {
            currentShot.pinsKnocked = [pinNumber];
            currentShot.isFoul = false;
            currentShot.visuallySelected = null;
            currentShot.hasBeenTaken = true;
          }
        } else {
          currentShot.pinsKnocked = [...currentShotPins, pinNumber];
          currentShot.isFoul = false;
          currentShot.visuallySelected = null;
          currentShot.hasBeenTaken = true;
        }
      }

      return newState;
    });
  };

  // Action handlers
  const handleStrike = () => {
    setGameState(prevState => {
      const newState = { ...prevState };
      const currentShot = newState.games[newState.currentGame][newState.currentPlayer]
        .frames[newState.currentFrame].shots[newState.currentShot];
      
      const currentFrame = newState.games[newState.currentGame][newState.currentPlayer]
        .frames[newState.currentFrame];
      
      let knockedInFrame = [];
      for (let shotNum = 1; shotNum < newState.currentShot; shotNum++) {
        const shot = currentFrame.shots[shotNum];
        if (shot.pinsKnocked && !shot.isFoul) {
          knockedInFrame.push(...shot.pinsKnocked);
        }
      }
      
      const allPins = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const remainingPins = allPins.filter(pin => !knockedInFrame.includes(pin));
      
      currentShot.pinsKnocked = remainingPins;
      currentShot.isFoul = false;
      currentShot.visuallySelected = null;
      currentShot.hasBeenTaken = true;
      
      if (newState.currentFrame === 10) {
        if (newState.currentShot < 3) {
          newState.currentShot += 1;
        }
      } else {
        if (newState.autoAdvanceFrames && newState.currentShot === 1 && remainingPins.length === 10) {
          newState.currentFrame += 1;
          newState.currentShot = 1;
        }
      }

      return newState;
    });
    
    if (gameState.celebrations) {
      setCelebration('strike');
      setTimeout(() => setCelebration(null), 2000);
    }
  };

  const handleSpare = () => {
    setGameState(prevState => {
      const newState = { ...prevState };
      const currentShot = newState.games[newState.currentGame][newState.currentPlayer]
        .frames[newState.currentFrame].shots[newState.currentShot];
      
      const currentFrame = newState.games[newState.currentGame][newState.currentPlayer]
        .frames[newState.currentFrame];
      
      let knockedInFrame = [];
      for (let shotNum = 1; shotNum < newState.currentShot; shotNum++) {
        const shot = currentFrame.shots[shotNum];
        if (shot.pinsKnocked && !shot.isFoul) {
          knockedInFrame.push(...shot.pinsKnocked);
        }
      }
      
      const allPins = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const remainingPins = allPins.filter(pin => !knockedInFrame.includes(pin));
      
      currentShot.pinsKnocked = remainingPins;
      currentShot.isFoul = false;
      currentShot.visuallySelected = null;
      
      if (newState.currentFrame === 10) {
        if (newState.currentShot === 2) {
          newState.currentShot = 3;
        }
      }
      
      return newState;
    });
    
    if (gameState.celebrations) {
      setCelebration('spare');
      setTimeout(() => setCelebration(null), 2000);
    }
  };

  const handleOpen = () => {
    setGameState(prevState => {
      const newState = { ...prevState };
      const currentShot = newState.games[newState.currentGame][newState.currentPlayer]
        .frames[newState.currentFrame].shots[newState.currentShot];
      
      currentShot.pinsKnocked = [];
      currentShot.isFoul = false;
      currentShot.visuallySelected = null;
      currentShot.hasBeenTaken = true;
      
      return newState;
    });
  };

  const handleFoul = () => {
    setGameState(prevState => {
      const newState = { ...prevState };
      const currentShot = newState.games[newState.currentGame][newState.currentPlayer]
        .frames[newState.currentFrame].shots[newState.currentShot];
      
      currentShot.pinsKnocked = [];
      currentShot.isFoul = true;
      currentShot.visuallySelected = null;
      currentShot.hasBeenTaken = true;
      
      newState.notes = newState.notes ? newState.notes + '\nFouled!' : 'Fouled!';
      
      return newState;
    });
  };

  // Hot button handler
  const handleHotButton = () => {
    if (hotButton === 'X') {
      handleStrike();
    } else if (hotButton === '/') {
      handleSpare();
    } else if (hotButton === 'O') {
      handleOpen();
    } else if (hotButton === 'F') {
      handleFoul();
    }
    
    // Cycle the hot button
    if (gameState.currentFrame !== 10) {
      if (gameState.currentShot === 1) {
        return;
      } else {
        if (hotButton === '/' || hotButton === 'X') {
          setHotButton('O');
        } else if (hotButton === 'O') {
          setHotButton('F');
        } else if (hotButton === 'F') {
          setHotButton('/');
        }
      }
    } else {
      if (hotButton === 'X') {
        setHotButton('/');
      } else if (hotButton === '/') {
        setHotButton('O');
      } else if (hotButton === 'O') {
        setHotButton('F');
      } else if (hotButton === 'F') {
        setHotButton('X');
      }
    }
  };

  // Render frame component
  const renderFrame = (frameNum, playerIdx, gameNum, isActive = false) => {
    const frameData = gameState.games[gameNum][playerIdx].frames[frameNum];
    const shots = frameData.shots;
    
    const getDisplayValue = (shotNum) => {
      const shot = shots[shotNum];
      
      if (!shot) return '';
      if (!shot.hasBeenTaken) return '';
      if (shot.isFoul) return 'F';
      
      const pinsKnocked = shot.pinsKnocked?.length || 0;
      if (pinsKnocked === 0) return '-';
      
      if (frameNum !== 10) {
        if (shotNum === 1) {
          if (pinsKnocked === 10) return 'X';
          return pinsKnocked.toString();
        } else {
          const shot1Pins = shots[1].pinsKnocked?.length || 0;
          const totalPins = shot1Pins + pinsKnocked;
          if (totalPins === 10) return '/';
          return pinsKnocked.toString();
        }
      } else {
        if (shotNum === 1) {
          if (pinsKnocked === 10) return 'X';
          return pinsKnocked.toString();
        } else if (shotNum === 2) {
          const shot1Pins = shots[1].pinsKnocked?.length || 0;
          const shot1Strike = shot1Pins === 10 && !shots[1].isFoul;
          
          if (shot1Strike) {
            if (pinsKnocked === 10) return 'X';
            return pinsKnocked.toString();
          } else {
            const totalPins = shot1Pins + pinsKnocked;
            if (totalPins === 10) return '/';
            return pinsKnocked.toString();
          }
        } else {
          return pinsKnocked.toString();
        }
      }
    };

    const handleClick = () => {
      setGameState(prev => ({
        ...prev,
        currentFrame: frameNum,
        currentShot: 1
      }));
      setHotButton('X');
    };

    if (frameNum === 10) {
      return (
        <div key={frameNum} 
             className={`border-2 h-20 flex flex-col relative transition-colors w-24 cursor-pointer ${
               isActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white'
             } hover:border-blue-300`}
             onClick={handleClick}>
          <div className="text-xs text-center border-b border-gray-300 py-1 font-semibold">
            {frameNum}
          </div>
          <div className="flex-1 flex relative">
            <div className="flex-1 border-r border-gray-300 flex items-center justify-center text-sm font-semibold relative">
              {getDisplayValue(1)}
              {isActive && gameState.currentShot === 1 && (
                <div className="absolute inset-0 border-2 border-blue-400 rounded-sm bg-blue-100 bg-opacity-30"></div>
              )}
            </div>
            <div className="flex-1 border-r border-gray-300 flex items-center justify-center text-sm font-semibold relative">
              {getDisplayValue(2)}
              {isActive && gameState.currentShot === 2 && (
                <div className="absolute inset-0 border-2 border-blue-400 rounded-sm bg-blue-100 bg-opacity-30"></div>
              )}
            </div>
            <div className="flex-1 flex items-center justify-center text-sm font-semibold relative">
              {getDisplayValue(3)}
              {isActive && gameState.currentShot === 3 && (
                <div className="absolute inset-0 border-2 border-blue-400 rounded-sm bg-blue-100 bg-opacity-30"></div>
              )}
            </div>
          </div>
          <div className="absolute bottom-0 right-0 text-xs bg-gray-100 px-1 rounded-tl">
            {frameData.runningScore || ''}
          </div>
        </div>
      );
    }

    return (
      <div key={frameNum} 
           className={`border-2 h-20 flex flex-col relative transition-colors w-16 cursor-pointer ${
             isActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white'
           } hover:border-blue-300`}
           onClick={handleClick}>
        <div className="text-xs text-center border-b border-gray-300 py-1 font-semibold">
          {frameNum}
        </div>
        <div className="flex-1 flex relative">
          <div className="flex-1 border-r border-gray-300 flex items-center justify-center text-sm font-semibold relative">
            {getDisplayValue(1)}
            {isActive && gameState.currentShot === 1 && (
              <div className="absolute inset-0 border-2 border-blue-400 rounded-sm bg-blue-100 bg-opacity-30"></div>
            )}
          </div>
          <div className="flex-1 flex items-center justify-center text-sm font-semibold relative">
            {getDisplayValue(2)}
            {isActive && gameState.currentShot === 2 && (
              <div className="absolute inset-0 border-2 border-blue-400 rounded-sm bg-blue-100 bg-opacity-30"></div>
            )}
          </div>
        </div>
        <div className="absolute bottom-0 right-0 text-xs bg-gray-100 px-1 rounded-tl">
          {frameData.runningScore || ''}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen pb-20 p-4 bg-gray-100 text-gray-800">
      <style>{`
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
          <CardTitle className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-gray-800">🎳 Laneplay2 - Full Interactive</h1>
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
          </div>
        </CardContent>
      </Card>

      {/* Scorecard */}
      <Card className="mb-4">
        <CardHeader>
          <CardTitle>{gameState.players[gameState.currentPlayer]?.name}'s Scorecard</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex overflow-x-auto">
            {Array.from({ length: 10 }, (_, i) => i + 1).map(frameNumber => 
              renderFrame(
                frameNumber,
                gameState.currentPlayer,
                gameState.currentGame,
                frameNumber === gameState.currentFrame
              )
            )}
          </div>
        </CardContent>
      </Card>

      {/* Pin Layout */}
      <Card className="mb-4">
        <CardHeader>
          <CardTitle>Pin Layout - Click pins to knock them down</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-2 mb-4">
            {pinLayout.map((row, rowIndex) => (
              <div key={rowIndex} className="flex gap-2">
                {row.map(pinNumber => {
                  const pinState = getPinState(pinNumber);
                  
                  return (
                    <button
                      key={pinNumber}
                      onClick={() => handlePinClick(pinNumber)}
                      disabled={pinState === 'disabled'}
                      className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold transition-colors ${
                        pinState === 'felled-current' 
                          ? 'bg-blue-500 text-white' 
                          : pinState === 'disabled' 
                          ? 'bg-red-400 text-white cursor-not-allowed opacity-75' 
                          : 'bg-white text-black border-2 border-gray-400 hover:border-blue-500 hover:bg-blue-50 shadow-md'
                      }`}
                    >
                      {pinNumber}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          
          {/* Pin State Legend */}
          <div className="flex justify-center gap-4 text-xs flex-wrap">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-white border border-gray-400 rounded-full"></div>
              <span>Standing</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Selected</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-400 rounded-full"></div>
              <span>Disabled</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notes Section */}
      <Card className="mb-4">
        <CardHeader>
          <CardTitle>Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <textarea
            value={gameState.notes}
            onChange={(e) => setGameState(prev => ({ ...prev, notes: e.target.value }))}
            placeholder="Add notes about this frame..."
            className="w-full h-20 p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </CardContent>
      </Card>

      {/* Fixed Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 border-t shadow-lg z-30 bg-white border-gray-300">
        <div className="flex gap-2 justify-center p-4 max-w-md mx-auto">
          <Button 
            variant="outline"
            className="flex-1"
            disabled={gameState.currentFrame === 1}
            onClick={() => {
              setGameState(prev => ({ ...prev, currentFrame: Math.max(1, prev.currentFrame - 1), currentShot: 1 }));
              setHotButton('X');
            }}
          >
            ← Prev
          </Button>
          <Button 
            className={`flex-1 text-white font-bold text-xl ${
              hotButton === 'X' ? 'bg-red-500 hover:bg-red-600' : 
              hotButton === '/' ? 'bg-green-500 hover:bg-green-600' : 
              hotButton === 'O' ? 'bg-orange-500 hover:bg-orange-600' : 'bg-yellow-500 hover:bg-yellow-600'
            }`}
            onClick={handleHotButton}
          >
            {hotButton}
          </Button>
          <Button 
            variant="outline"
            className="flex-1"
            disabled={gameState.currentFrame === 10}
            onClick={() => {
              setGameState(prev => ({ ...prev, currentFrame: Math.min(10, prev.currentFrame + 1), currentShot: 1 }));
              setHotButton('X');
            }}
          >
            Next →
          </Button>
        </div>
      </div>

      {/* Celebration Display */}
      {celebration && (
        <div className="fixed inset-0 pointer-events-none z-40 flex items-center justify-center bg-black bg-opacity-20">
          <div className="text-6xl font-bold text-center celebration-animation">
            {celebration === 'strike' && (
              <div className="text-red-500 drop-shadow-lg">
                🎯 STRIKE! 🎯
                <div className="text-3xl mt-2 text-yellow-400">Excellent!</div>
              </div>
            )}
            {celebration === 'spare' && (
              <div className="text-green-500 drop-shadow-lg">
                ✨ SPARE! ✨
                <div className="text-3xl mt-2 text-blue-400">Nice Save!</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Laneplay2;
