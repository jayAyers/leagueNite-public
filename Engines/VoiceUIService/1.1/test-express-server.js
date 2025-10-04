const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:5054';

async function testHealth() {
  try {
    console.log('🔍 Testing Express VoiceUIService health...');
    const response = await fetch(`${BASE_URL}/health`);
    const data = await response.json();
    console.log('✅ Health check successful:', data);
    return true;
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
    return false;
  }
}

async function testVoiceSession() {
  try {
    console.log('🎤 Testing voice session...');
    
    // Start session
    const startResponse = await fetch(`${BASE_URL}/api/v1.1/voice/start-session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sport: 'bowling',
        initialContext: { test: true }
      })
    });
    
    const session = await startResponse.json();
    console.log('✅ Session started:', session.sessionId);
    
    // Process command
    const processResponse = await fetch(`${BASE_URL}/api/v1.1/voice/process`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: session.sessionId,
        command: 'test command',
        attemptNumber: 1,
        timestamp: Date.now()
      })
    });
    
    const result = await processResponse.json();
    console.log('✅ Command processed:', result);
    
    // End session
    const endResponse = await fetch(`${BASE_URL}/api/v1.1/voice/end-session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: session.sessionId })
    });
    
    const endResult = await endResponse.json();
    console.log('✅ Session ended:', endResult);
    
    return true;
  } catch (error) {
    console.error('❌ Voice session test failed:', error.message);
    return false;
  }
}

async function runTests() {
  console.log('🧪 Running Express VoiceUIService tests...\n');
  
  const healthOk = await testHealth();
  if (!healthOk) {
    console.log('❌ Health check failed, stopping tests');
    return;
  }
  
  const sessionOk = await testVoiceSession();
  
  console.log('\n📊 Test Results:');
  console.log(`Health Check: ${healthOk ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Voice Session: ${sessionOk ? '✅ PASS' : '❌ FAIL'}`);
  
  if (healthOk && sessionOk) {
    console.log('\n🎉 All tests passed! Express VoiceUIService is working correctly.');
  } else {
    console.log('\n⚠️ Some tests failed. Check the logs above.');
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests();
}

module.exports = { testHealth, testVoiceSession };
