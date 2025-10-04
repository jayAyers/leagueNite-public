# VoiceUIService 1.1 - Command Reference

## 🎤 Command Processing Flow

### **Sophisticated Prompting Pattern**
1. **Press Voice Button** → Single Beep (800Hz, 0.3s)
2. **Wait 3 seconds** → User speaks command
3. **Double Beep** → Processing speech
4. **3 Attempts to Understand**:
   - **Success** → Triple Beep + Execute command
   - **Failure** → Wrong Answer Beep + Retry (up to 2 more times)
5. **Still no answer** → Exit Beep + Stop Voice UI

## 🎳 Bowling Commands (Primary Focus)

### **Player Selection Commands**

| Command | Action | Example | Confidence |
|---------|--------|---------|------------|
| `Select [Player]` | Opens modal for specific player | "Select Alex Chen" | 0.9 |
| `Choose [Player]` | Alternative player selection | "Choose Sarah" | 0.9 |
| `Pick [Player]` | Alternative player selection | "Pick Mike" | 0.9 |
| `[Player]'s turn` | Select player and indicate turn | "Alex's turn" | 0.8 |
| `Next player` | Navigate to next player | "Next player" | 0.9 |
| `Previous player` | Navigate to previous player | "Previous player" | 0.9 |
| `First player` | Navigate to first player | "First player" | 0.9 |
| `Last player` | Navigate to last player | "Last player" | 0.9 |

**Player Name Aliases:**
- **Alex Chen**: "alex", "alex chen", "chen", "alex c"
- **Sarah Johnson**: "sarah", "sarah johnson", "johnson", "sarah j"
- **Mike Rodriguez**: "mike", "mike rodriguez", "rodriguez", "mike r"
- **Emily Davis**: "emily", "emily davis", "davis", "emily d"
- **David Wilson**: "david", "david wilson", "wilson", "david w"

### **Score Entry Commands**

| Command | Action | Example | Confidence |
|---------|--------|---------|------------|
| `Score [Number]` | Enter specific score | "Score 245" | 0.9 |
| `Add [Number]` | Add score to current | "Add 267" | 0.9 |
| `Enter [Number]` | Alternative score entry | "Enter 234" | 0.9 |
| `[Number] pins` | Score with "pins" suffix | "245 pins" | 0.8 |
| `[Number] points` | Score with "points" suffix | "267 points" | 0.8 |
| `Strike` | Enter perfect game (300) | "Strike" | 0.9 |
| `Perfect` | Alternative for strike | "Perfect" | 0.9 |
| `Spare` | Mark as spare conversion | "Spare" | 0.9 |
| `Miss` | Enter 0 or mark miss | "Miss" | 0.9 |
| `Gutter` | Alternative for miss | "Gutter" | 0.8 |
| `Zero` | Enter 0 score | "Zero" | 0.8 |

### **Game Navigation Commands**

| Command | Action | Example | Confidence |
|---------|--------|---------|------------|
| `Game [Number]` | Navigate to specific game | "Game 3" | 0.9 |
| `Go to game [Number]` | Alternative navigation | "Go to game 5" | 0.8 |
| `Next game` | Move to next game | "Next game" | 0.9 |
| `Previous game` | Move to previous game | "Previous game" | 0.9 |
| `First game` | Navigate to game 1 | "First game" | 0.9 |
| `Last game` | Navigate to final game | "Last game" | 0.9 |
| `Games [Range]` | Navigate to game set | "Games 4-6" | 0.8 |
| `Show games [Range]` | Display specific games | "Show games 7-9" | 0.8 |

### **Modal Control Commands**

| Command | Action | Example | Confidence |
|---------|--------|---------|------------|
| `Edit score` | Open score edit modal | "Edit score" | 0.9 |
| `Open modal` | Alternative modal opening | "Open modal" | 0.8 |
| `Save score` | Save current changes | "Save score" | 0.9 |
| `Save` | Alternative save command | "Save" | 0.9 |
| `Cancel` | Close modal without saving | "Cancel" | 0.9 |
| `Close modal` | Alternative cancel | "Close modal" | 0.8 |
| `Exit` | Alternative cancel | "Exit" | 0.8 |
| `Close` | Alternative cancel | "Close" | 0.8 |

### **General Bowling Commands**

| Command | Action | Example | Confidence |
|---------|--------|---------|------------|
| `Show scores` | Display current scores | "Show scores" | 0.9 |
| `Display scores` | Alternative display | "Display scores" | 0.8 |
| `Who's winning` | Show leaderboard | "Who's winning" | 0.9 |
| `Show leaderboard` | Alternative leaderboard | "Show leaderboard" | 0.8 |
| `Current standings` | Show current position | "Current standings" | 0.8 |
| `Help` | Show available commands | "Help" | 0.9 |
| `Commands` | Alternative help | "Commands" | 0.8 |
| `What can I say` | Alternative help | "What can I say" | 0.7 |

## 🏀 Basketball Commands (Secondary)

### **Player Selection Commands**

| Command | Action | Example | Confidence |
|---------|--------|---------|------------|
| `Select [Player]` | Select specific player | "Select Jordan" | 0.9 |
| `Choose [Player]` | Alternative selection | "Choose Curry" | 0.9 |
| `Pick [Player]` | Alternative selection | "Pick Pippen" | 0.9 |
| `[Player] scored` | Select and score | "Jordan scored" | 0.8 |

**Basketball Player Aliases:**
- **Michael Jordan**: "jordan", "michael jordan", "mj", "air jordan"
- **Stephen Curry**: "curry", "stephen curry", "steph", "chef"
- **Scottie Pippen**: "pippen", "scottie pippen", "scottie"
- **Klay Thompson**: "thompson", "klay thompson", "klay"
- **Draymond Green**: "green", "draymond green", "draymond"

### **Scoring Commands**

| Command | Action | Example | Confidence |
|---------|--------|---------|------------|
| `Add [Number] points` | Add specific points | "Add 2 points" | 0.9 |
| `[Number] points` | Alternative scoring | "3 points" | 0.8 |
| `Three pointer` | Add 3-point field goal | "Three pointer" | 0.9 |
| `Three` | Alternative 3-pointer | "Three" | 0.8 |
| `Free throw` | Add free throw | "Free throw" | 0.9 |
| `Layup` | Add layup | "Layup" | 0.9 |
| `Dunk` | Add dunk | "Dunk" | 0.9 |
| `Missed` | Mark as missed shot | "Missed" | 0.9 |
| `Missed three` | Mark missed 3-pointer | "Missed three" | 0.8 |

### **Game Control Commands**

| Command | Action | Example | Confidence |
|---------|--------|---------|------------|
| `Start game` | Begin basketball game | "Start game" | 0.9 |
| `Pause game` | Pause current game | "Pause game" | 0.9 |
| `Resume game` | Resume paused game | "Resume game" | 0.9 |
| `End quarter` | End current quarter | "End quarter" | 0.9 |
| `Undo` | Undo last action | "Undo" | 0.9 |
| `Redo` | Redo last undone action | "Redo" | 0.8 |

## 🎤 Voice Control Commands

### **Session Management**

| Command | Action | Example | Confidence |
|---------|--------|---------|------------|
| `Stop listening` | End voice session | "Stop listening" | 0.9 |
| `End session` | Alternative stop | "End session" | 0.8 |
| `Quit` | Alternative stop | "Quit" | 0.8 |
| `Exit` | Alternative stop | "Exit" | 0.8 |
| `Mute` | Toggle audio feedback | "Mute" | 0.9 |
| `Unmute` | Enable audio feedback | "Unmute" | 0.9 |
| `Volume up` | Increase audio volume | "Volume up" | 0.8 |
| `Volume down` | Decrease audio volume | "Volume down" | 0.8 |

### **System Commands**

| Command | Action | Example | Confidence |
|---------|--------|---------|------------|
| `Help` | Show available commands | "Help" | 0.9 |
| `Commands` | Alternative help | "Commands" | 0.8 |
| `What can I say` | Alternative help | "What can I say" | 0.7 |
| `Status` | Show system status | "Status" | 0.8 |
| `Settings` | Open settings | "Settings" | 0.8 |
| `Configuration` | Alternative settings | "Configuration" | 0.7 |

## 🔧 Command Processing Details

### **Confidence Scoring**
- **0.9+**: High confidence, execute immediately
- **0.7-0.8**: Medium confidence, request confirmation
- **<0.7**: Low confidence, retry or ask for clarification

### **Pattern Matching**
```typescript
// Example pattern matching for bowling commands
const bowlingPatterns = {
  playerSelection: [
    { pattern: /(?:select|choose|pick)\s+(.+)/i, action: 'selectPlayer' },
    { pattern: /(.+)\s+(?:turn|scored|bowled)/i, action: 'selectPlayerAndAction' }
  ],
  scoreEntry: [
    { pattern: /(?:score|add|enter)\s+(\d+)/i, action: 'addScore' },
    { pattern: /(\d+)\s+(?:pins?|points?)/i, action: 'addScore' },
    { pattern: /(?:strike|perfect)/i, action: 'addStrike' }
  ]
};
```

### **Context Awareness**
- **Current Player**: Commands are executed in context of selected player
- **Current Game**: Score entry affects current game being viewed
- **Modal State**: Commands change based on whether modal is open/closed
- **Session State**: Commands adapt based on current voice session status

### **Error Handling**
- **Invalid Command**: Wrong Answer Beep + Retry
- **No Speech Detected**: Exit Beep + End Session
- **Low Confidence**: Request confirmation before execution
- **System Error**: Graceful degradation with user feedback

## 📊 Command Analytics

### **Success Metrics**
- **Command Recognition Rate**: Target >95%
- **Execution Success Rate**: Target >98%
- **User Satisfaction**: Measured via feedback
- **Response Time**: Target <2 seconds

### **Learning System**
- **Command Frequency**: Track most/least used commands
- **Error Patterns**: Identify common recognition failures
- **User Preferences**: Adapt to individual speech patterns
- **Context Optimization**: Improve context-aware processing

---

*VoiceUIService 1.1 Command Reference - Comprehensive voice control for sports applications* 🎤✨
