# Voice UI Enhancement Requirements
## League Nite Voice Control System

---

## 🎯 **CURRENT STATUS**
✅ **Working**: Basic player selection with "Select [Name]" commands  
✅ **Working**: 3-attempt retry logic with audio feedback  
✅ **Working**: Dynamic command generation from player list  
✅ **Working**: Visual highlighting of selected player row  

---

## 🔧 **PRIORITY ENHANCEMENTS**

### **1. Word Bank System**
**Problem**: Speech recognition struggles with similar-sounding names and full names
**Examples**: 
- "Sara" vs "Sarah" (same pronunciation)
- "Alex Chen" (hard to recognize full name)
- "Mike Rodriguez" vs "Mike R." (abbreviation handling)

**Solution**: 
- Create pronunciation mapping: `{"sara": "sarah", "alex": "alex chen", "mike": "mike rodriguez"}`
- Add nickname support: `{"al": "alex", "mike": "mike rodriguez"}`
- Handle common speech recognition errors

**Implementation**:
```javascript
const wordBank = {
  "sara": "sarah",
  "alex": "alex chen", 
  "mike": "mike rodriguez",
  "emily": "emily davis",
  "david": "david wilson"
};
```

### **2. Collision Detection**
**Problem**: Multiple players with same/similar names
**Examples**:
- Two "Alex" players: "Alex Chen" vs "Alex Chin"
- Two "Mike" players: "Mike Rodriguez" vs "Mike Smith"

**Solution**:
- Detect name conflicts during player list generation
- Provide disambiguation prompts: "Which Alex? #1-Alex Chen or #2-Alex Chin?"
- Use player numbers/rankings for unique identification
- Modal popup with visual selection options

**Implementation**:
```javascript
const detectCollisions = (players) => {
  const nameMap = {};
  players.forEach(player => {
    const firstName = player.name.split(' ')[0].toLowerCase();
    if (!nameMap[firstName]) nameMap[firstName] = [];
    nameMap[firstName].push(player);
  });
  return Object.entries(nameMap).filter(([name, players]) => players.length > 1);
};
```

### **3. Command Chaining**
**Problem**: After selecting a player, need to update scores/attributes
**Current Flow**: "Select Alex" → Alex highlighted
**Desired Flow**: "Select Alex" → "Score 200" → Alex's score updated

**Solution**:
- Maintain selected player state across commands
- Chain commands: `[Player Selection] → [Action] → [Value]`
- Support direct commands: "Alex score 200"
- Context-aware command processing

**Command Patterns**:
- **Sequential**: "Select Alex" → "Score 200"
- **Direct**: "Alex score 200" 
- **Attribute-based**: "Alex handicap 12"
- **Game-specific**: "Alex game 1 score 200"

---

## 🎨 **UI/UX IMPROVEMENTS**

### **Visual Feedback Issues**
**Problem**: Emily Davis border highlighting incomplete
**Solution**: 
- Ensure full row highlighting (top to bottom)
- Add visual indicators for selected state
- Improve contrast for accessibility

**Bug Details**:
- **Issue**: Row highlighting appears incomplete (only top border visible)
- **Cause**: CSS z-index conflicts with summary rows (Total, Handicap, HDCP Total)
- **Location**: Even rows or rows overlapping with red summary row
- **Priority**: Low (cosmetic issue)
- **Fix**: Adjust CSS z-index and ensure full row border visibility

### **Voice Status Display**
**Current**: Shows "Selected: Mike Rodriguez - Game 1"
**Enhancement**: 
- Add command history
- Show available next commands
- Visual command suggestions

---

## 🔄 **COMMAND PATTERNS**

### **Player Selection Commands**
```
"Select [Name]"           → Select player by name
"Choose [Name]"           → Alternative selection command
"Pick [Name]"             → Alternative selection command
"[Name]"                  → Direct selection (if unique)
"[Name] select"           → Alternative pattern
```

### **Score Update Commands**
```
"Score [Number]"          → Update current game score
"[Name] score [Number]"   → Direct player + score
"Game [Number] [Number]"  → Game + score
"Strike"                  → Set score to 300
"Spare"                   → Set score to 200
"Gutter"                  → Set score to 0
```

### **Navigation Commands**
```
"Next game"               → Move to next game set
"Previous game"           → Move to previous game set
"Game [Number]"           → Jump to specific game
"First game"              → Go to games 1-3
"Last game"               → Go to final game set
```

### **Query Commands**
```
"What's the score"        → Show current totals
"Show leaderboard"        → Display rankings
"Show totals"             → Display series totals
"[Name] total"            → Show player's total
"[Name] average"          → Show player's average
```

---

## 🧪 **TESTING REQUIREMENTS**

### **Word Bank Testing**
- [ ] Test "Sara" → "Sarah Johnson"
- [ ] Test "Alex" → "Alex Chen"
- [ ] Test "Mike" → "Mike Rodriguez"
- [ ] Test nickname variations

### **Collision Testing**
- [ ] Test with duplicate first names
- [ ] Test disambiguation prompts
- [ ] Test modal selection UI
- [ ] Test fallback to player numbers

### **Chaining Testing**
- [ ] Test "Select Alex" → "Score 200"
- [ ] Test "Alex score 200" (direct)
- [ ] Test "Alex game 1 score 200"
- [ ] Test "Alex handicap 12"

---

## 📋 **IMPLEMENTATION PRIORITY**

### **Phase 1: Word Bank (High Priority)**
1. Create pronunciation mapping system
2. Add nickname support
3. Test with current player names
4. Handle common speech recognition errors

### **Phase 2: Collision Detection (Medium Priority)**
1. Detect name conflicts
2. Implement disambiguation UI
3. Add player number fallbacks
4. Test with duplicate names

### **Phase 3: Command Chaining (High Priority)**
1. Maintain selected player state
2. Implement sequential commands
3. Add direct command patterns
4. Test full command workflows

### **Phase 4: UI Polish (Low Priority)**
1. Fix visual highlighting issues
2. Enhance voice status display
3. Add command suggestions
4. Improve accessibility

---

## 🎯 **SUCCESS METRICS**

### **Accuracy Targets**
- **Player Selection**: 95% accuracy with word bank
- **Score Updates**: 90% accuracy with chaining
- **Collision Resolution**: 100% accuracy with disambiguation
- **Overall System**: 85% user satisfaction

### **Performance Targets**
- **Command Recognition**: < 2 seconds
- **Visual Feedback**: < 500ms
- **Error Recovery**: < 3 attempts
- **System Responsiveness**: < 1 second

---

*This document will be updated as enhancements are implemented and tested.*
