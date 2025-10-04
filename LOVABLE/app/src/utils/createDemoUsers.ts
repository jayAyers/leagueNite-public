// Demo users for testing the Friends system
// Run this in the browser console or create a button to execute it

export const demoUsers = [
  {
    firstName: "John",
    lastName: "Smith",
    email: "john.smith@example.com",
    password: "DemoPassword123!",
    confirmPassword: "DemoPassword123!"
  },
  {
    firstName: "Sarah",
    lastName: "Johnson",
    email: "sarah.johnson@example.com", 
    password: "DemoPassword123!",
    confirmPassword: "DemoPassword123!"
  },
  {
    firstName: "Mike",
    lastName: "Wilson",
    email: "mike.wilson@example.com",
    password: "DemoPassword123!",
    confirmPassword: "DemoPassword123!"
  },
  {
    firstName: "Lisa",
    lastName: "Brown",
    email: "lisa.brown@example.com",
    password: "DemoPassword123!",
    confirmPassword: "DemoPassword123!"
  },
  {
    firstName: "David",
    lastName: "Davis",
    email: "david.davis@example.com",
    password: "DemoPassword123!",
    confirmPassword: "DemoPassword123!"
  }
];

export const createDemoUsers = async () => {
  const apiUrl = 'http://localhost:7003';
  
  console.log('🚀 Creating demo users for Friends system testing...');
  console.log(`🔧 API URL: ${apiUrl}`);
  
  const results = [];
  
  for (const user of demoUsers) {
    try {
      console.log(`📝 Creating user: ${user.firstName} ${user.lastName} (${user.email})`);
      
      const response = await fetch(`${apiUrl}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(user)
      });
      
      if (response.ok) {
        const result = await response.json();
        console.log(`✅ Successfully created user: ${user.firstName} ${user.lastName} (${user.email})`);
        results.push({ user, status: 'success', message: 'Created successfully' });
      } else {
        const errorText = await response.text();
        console.log(`⚠️ User ${user.email} creation failed (${response.status}):`, errorText);
        results.push({ user, status: 'failed', message: errorText, statusCode: response.status });
      }
    } catch (error) {
      console.error(`❌ Network error creating user ${user.email}:`, error);
      results.push({ user, status: 'error', message: error.message });
    }
  }
  
  console.log('🎉 Demo user creation complete!');
  console.log('📊 Results Summary:');
  results.forEach(result => {
    const status = result.status === 'success' ? '✅' : '❌';
    console.log(`   ${status} ${result.user.firstName} ${result.user.lastName} (${result.user.email}) - ${result.message}`);
  });
  
  console.log('\n📝 Demo user credentials:');
  demoUsers.forEach(user => {
    console.log(`   - ${user.firstName} ${user.lastName} (${user.email}) / ${user.password}`);
  });
  
  console.log('\n🧪 Next Steps:');
  console.log('1. Try logging in with any of the demo users above');
  console.log('2. Go to Social page → Search tab');
  console.log('3. Search for another demo user');
  console.log('4. Send friend requests and test the system!');
  
  return results;
};

// Function to test login with demo users
export const testDemoUserLogin = async (email: string, password: string) => {
  const apiUrl = 'http://localhost:7003';
  
  try {
    console.log(`🔐 Testing login for: ${email}`);
    
    const response = await fetch(`${apiUrl}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password })
    });
    
    if (response.ok) {
      const result = await response.json();
      if (result.success) {
        console.log(`✅ Login successful for ${email}:`, result);
        return { success: true, data: result };
      } else {
        console.log(`❌ Login failed for ${email}:`, result.message);
        return { success: false, error: result.message };
      }
    } else {
      const errorText = await response.text();
      console.log(`❌ Login failed for ${email} (${response.status}):`, errorText);
      return { success: false, error: errorText, statusCode: response.status };
    }
  } catch (error) {
    console.error(`❌ Network error testing login for ${email}:`, error);
    return { success: false, error: error.message };
  }
};

// Function to test all demo user logins
export const testAllDemoLogins = async () => {
  console.log('🧪 Testing all demo user logins...');
  
  for (const user of demoUsers) {
    await testDemoUserLogin(user.email, user.password);
  }
  
  console.log('🎉 Login testing complete!');
};

// Usage instructions
export const usageInstructions = `
🎯 HOW TO CREATE DEMO USERS FOR FRIENDS TESTING:

1. Open your browser's Developer Console (F12)
2. Copy and paste this code:

import { createDemoUsers } from './src/utils/createDemoUsers.ts';
createDemoUsers();

3. Press Enter to execute
4. Check the console for success messages

OR

1. Go to Settings page
2. Look for "Create Demo Users" button (if added)
3. Click to create all demo users at once

🎳 DEMO USERS CREATED:
- John Smith (john.smith@example.com) / DemoPassword123!
- Sarah Johnson (sarah.johnson@example.com) / DemoPassword123!
- Mike Wilson (mike.wilson@example.com) / DemoPassword123!
- Lisa Brown (lisa.brown@example.com) / DemoPassword123!
- David Davis (david.davis@example.com) / DemoPassword123!

🧪 TESTING FRIENDS SYSTEM:
1. Login as one user (e.g., john.smith@example.com)
2. Go to Social page → Search tab
3. Search for another user (e.g., "sarah")
4. Click "Add Friend" button
5. Login as the other user to see the friend request
6. Accept/decline the request
7. Check the Friends tab to see the relationship
`;
