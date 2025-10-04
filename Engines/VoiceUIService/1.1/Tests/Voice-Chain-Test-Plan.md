# Voice Chain Testing Plan

## 🎯 Test Scenarios

### ✅ Test 1: Full 3-Clause Chain
**Steps:**
1. Click mic button → Should hear "Listening..." + beep
2. Say "Select Emily Davis" 
   - Expected: Player highlighted + double beep
   - Console: "✅ Clause 1: Player found: Emily Davis"
   - Console: "🎤 Auto-continuing to listen for game selection..."
   - Voice continues listening automatically
3. Say "Game 1"
   - Expected: Game 1 selected + double beep  
   - Console: "🎯 Clause 2: Selecting game 1 for Emily Davis"
   - Console: "🎤 Auto-continuing to listen for score input..."
   - Voice continues listening automatically
4. Say "Score 200"
   - Expected: Score updated + triple beep
   - Console: "🎯 Clause 3: Setting score 200 for Emily Davis game 1"
   - Voice control resets to idle

### ✅ Test 2: Reset Mid-Chain
**Steps:**
1. Click mic → "Listening..." + beep
2. Say "Select Emily Davis" → double beep
3. Say "Stop" or "Never mind"
   - Expected: Chain resets, state cleared
   - Console: "🔄 Resetting voice state"

### ✅ Test 3: Invalid Player
**Steps:**
1. Click mic → "Listening..." + beep
2. Say "Select Unknown Person"
   - Expected: Error message, retry logic kicks in
   - Console: "❌ Clause 1: Player not found"

### ✅ Test 4: Different Score Terms
**Steps:**
1. Complete clause 1 & 2 (player + game)
2. Try different score commands:
   - "Strike" → Should set score to 300
   - "Spare" → Should set score to 200  
   - "Gutter" → Should set score to 0
   - "Score 150" → Should set score to 150

## 🔍 Debug Checkpoints

### Console Logs to Monitor:
```javascript
// State transitions
🎳 Current voice state: {
  "mode": "idle" → "selecting_game" → "entering_score" → "idle",
  "selectedPlayer": null → "Emily Davis" → "Emily Davis" → null,
  "selectedGame": null → null → 0 → null,
  "currentClause": 1 → 2 → 3 → 1
}

// Voice service flow
🎤 Starting voice control...
🎤 Speech detected: "select emily davis"
✅ Valid command detected!
🎤 Auto-continuing to listen for game selection...
🎤 Continuing to listen for next clause...
```

## 🐛 Common Issues & Solutions

### Issue 1: Voice stops after first command
**Check:** Is `continueListening()` being called?
**Solution:** Verify setTimeout is triggering after beep

### Issue 2: Commands not recognized
**Check:** Are commands in validCommands array?
**Solution:** Check command variations in updateVoiceCommands()

### Issue 3: State not updating
**Check:** Is setState being called correctly?
**Solution:** Check React state updates are synchronous

### Issue 4: Beeps not playing
**Check:** Is playClauseFeedback() being called?
**Solution:** Verify audio context is not suspended

## ✅ Success Criteria

1. **Continuous Flow:** Voice recognition automatically continues after clauses 1 & 2
2. **Proper Feedback:** Double beep for clauses 1-2, triple for clause 3
3. **State Management:** Voice state correctly tracks progress through chain
4. **Error Recovery:** Invalid commands trigger retry without breaking chain
5. **Reset Works:** "Stop" command properly resets entire chain

## 📊 Test Results Log

| Test | Status | Notes |
|------|--------|-------|
| Full Chain | ⏳ | Pending test |
| Reset Mid-Chain | ⏳ | Pending test |
| Invalid Player | ⏳ | Pending test |
| Score Terms | ⏳ | Pending test |

## 🎬 Quick Test Script

```javascript
// In browser console after page loads:
console.log('Voice UI Service:', window.VoiceUIService ? 'Loaded' : 'Not loaded');

// Check if continue method exists:
const service = document.querySelector('[data-voice-ui]')?.__reactProps$?.voiceUIService;
console.log('Has continueListening:', service?.continueListening ? 'Yes' : 'No');
```