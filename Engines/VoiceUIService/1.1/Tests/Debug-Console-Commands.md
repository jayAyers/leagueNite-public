# Debug Console Commands

## Quick Debug Commands

Copy and paste these into the browser console to debug the voice chain issue:

```javascript
// 1. Check if VoiceUIService is loaded
console.log('VoiceUIService loaded:', typeof window.VoiceUIService);

// 2. Check if an instance exists on the page
const checkVoiceInstance = () => {
  // Try to find React component instance
  const voiceUIElement = document.querySelector('[class*="fixed bottom-6 right-6"]');
  if (voiceUIElement) {
    const reactKey = Object.keys(voiceUIElement).find(key => key.startsWith('__reactInternalInstance'));
    if (reactKey) {
      console.log('React instance found');
      return true;
    }
  }
  return false;
};
console.log('Voice UI component exists:', checkVoiceInstance());

// 3. Create a test instance and check methods
if (window.VoiceUIService) {
  const testService = new window.VoiceUIService({
    onCommand: (cmd) => console.log('Command:', cmd),
    onError: (err) => console.log('Error:', err),
    onStatusChange: (status) => console.log('Status:', status)
  });
  
  console.log('Available methods on VoiceUIService:');
  console.log('- startVoiceControl:', typeof testService.startVoiceControl);
  console.log('- continueListening:', typeof testService.continueListening);
  console.log('- playBeep:', typeof testService.playBeep);
  console.log('- playDoubleBeep:', typeof testService.playDoubleBeep);
  console.log('- playTripleBeep:', typeof testService.playTripleBeep);
}

// 4. Test beep functions directly
async function testBeeps() {
  if (window.VoiceUIService) {
    const service = new window.VoiceUIService({});
    console.log('Testing beeps...');
    
    console.log('Playing single beep...');
    await service.playBeep('single');
    
    setTimeout(async () => {
      console.log('Playing double beep...');
      await service.playBeep('double');
    }, 1000);
    
    setTimeout(async () => {
      console.log('Playing triple beep...');
      await service.playBeep('triple');
    }, 2000);
  }
}

// 5. Monitor voice state changes
window.debugVoiceState = () => {
  const original = console.log;
  console.log = function(...args) {
    if (args[0] && typeof args[0] === 'string' && args[0].includes('🎳')) {
      original.apply(console, ['[VOICE STATE]', ...args]);
    }
    original.apply(console, args);
  };
  console.log('Voice state monitoring enabled');
};

// 6. Test the continuation flow manually
window.testContinuation = async () => {
  if (window.VoiceUIService) {
    const service = new window.VoiceUIService({
      onCommand: (cmd) => console.log('✅ Command received:', cmd),
      onError: (err) => console.log('❌ Error:', err),
      onStatusChange: (status) => console.log('🔄 Status:', status),
      validCommands: ['select emily davis', 'game 1', 'score 200']
    });
    
    console.log('Starting voice control...');
    await service.startVoiceControl();
    
    // Simulate continuing after first command
    setTimeout(async () => {
      console.log('Attempting to continue listening...');
      if (service.continueListening) {
        await service.continueListening();
        console.log('✅ Continue listening called successfully');
      } else {
        console.log('❌ continueListening method not found!');
      }
    }, 3000);
  }
};

// Run these commands:
console.log('\n=== Voice UI Debug Info ===');
console.log('1. Run testBeeps() to test audio feedback');
console.log('2. Run debugVoiceState() to monitor state changes');
console.log('3. Run testContinuation() to test the continuation flow');
console.log('===========================\n');
```

## Expected Console Output

When everything is working correctly, you should see:

```
✅ Clause 1: Player found: Emily Davis
🔊 Playing double beep for clause 1
✅ Double beep completed
🎤 Beep complete, continuing to listen for game selection...
🎤 Continuing to listen for next clause...
🎤 Speech recognition started
```

## If continueListening is not found

This means the method wasn't added to the voice-ui.js file properly. Check:
1. Clear browser cache (Ctrl+Shift+R)
2. Verify voice-ui.js has the continueListening method at line 273
3. Check if the script is loading from the correct path