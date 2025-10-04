import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { initializeConfig } from './lib/configManager'

// Initialize ConfigManager first
console.log('🔧 Main: Initializing ConfigManager...');
initializeConfig();

// Aggressive cleanup of all authentication data
const cleanupAllAuthData = () => {
  try {
    console.log('🔧 Main: Performing aggressive auth data cleanup...');
    console.log('🔧 Main: BEFORE cleanup - localStorage keys:', Object.keys(localStorage));
    
    // Check if user is currently logged in (has valid token)
    const authToken = localStorage.getItem('authToken');
    const tokenExpiresAt = localStorage.getItem('tokenExpiresAt');
    
    // Only clear auth data if user is not logged in or token is expired
    const isLoggedIn = authToken && tokenExpiresAt && new Date(tokenExpiresAt) > new Date();
    
    if (isLoggedIn) {
      console.log('🔧 Main: User is logged in, skipping auth cleanup to preserve cross-device sync');
      return;
    }
    
    // Clear ALL authentication-related localStorage data
    const authKeys = ['currentUser', 'authToken', 'refreshToken', 'tokenExpiresAt'];
    let clearedCount = 0;
    
    authKeys.forEach(key => {
      const value = localStorage.getItem(key);
      if (value) {
        console.log(`🔧 Main: Clearing ${key}:`, value.substring(0, 50) + '...');
        localStorage.removeItem(key);
        clearedCount++;
      }
    });
    
    // Also clear any sessionStorage auth data
    authKeys.forEach(key => {
      if (sessionStorage.getItem(key)) {
        console.log(`🔧 Main: Clearing sessionStorage ${key}`);
        sessionStorage.removeItem(key);
        clearedCount++;
      }
    });
    
    console.log(`🔧 Main: Auth data cleanup complete - cleared ${clearedCount} items`);
    
    // Debug: Show what's left in localStorage
    console.log('🔧 Main: AFTER cleanup - localStorage keys:', Object.keys(localStorage));
    console.log('🔧 Main: AFTER cleanup - sessionStorage keys:', Object.keys(sessionStorage));
    
    // Show a visible alert if we cleared anything
    if (clearedCount > 0) {
      console.log('🔧 Main: ✅ CLEANUP SUCCESSFUL - Removed old auth data');
    } else {
      console.log('🔧 Main: ℹ️ No auth data found to clear');
    }
  } catch (e) {
    console.warn('🔧 Main: Error during auth cleanup:', e);
  }
};

// Run aggressive cleanup on app startup
cleanupAllAuthData();

// Also run cleanup on window load (in case of cached scripts)
window.addEventListener('load', () => {
  console.log('🔧 Main: Window loaded - running additional cleanup check');
  cleanupAllAuthData();
});

// Expose cleanup function globally for manual use
(window as any).clearAllAuthData = cleanupAllAuthData;

// Register Service Worker for PWA functionality - TEMPORARILY DISABLED FOR DEBUGGING
// if ('serviceWorker' in navigator) {
//   window.addEventListener('load', () => {
//     navigator.serviceWorker.register('/sw.js', { scope: '/' })
//       .then((registration) => {
//         console.log('🔧 PWA: Service Worker registered successfully:', registration.scope);

//         // Check for updates immediately
//         registration.update();

//         // Check for updates every hour
//         setInterval(() => {
//           registration.update();
//         }, 60 * 60 * 1000);
//       })
//       .catch((error) => {
//         console.log('🔧 PWA: Service Worker registration failed:', error);
//       });
//   });
// }
console.log('🔧 PWA: Service Worker DISABLED for debugging');

// Unregister any existing service workers
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    registrations.forEach((registration) => {
      console.log('🔧 PWA: Unregistering existing service worker:', registration.scope);
      registration.unregister();
    });
  });
}

// Handle PWA install prompt
let deferredPrompt: any;

window.addEventListener('beforeinstallprompt', (e: any) => {
  // Prevent Chrome 67 and earlier from automatically showing the prompt
  e.preventDefault();
  // Stash the event so it can be triggered later
  deferredPrompt = e;
  console.log('🔧 PWA: Install prompt available');

  // You could show a custom install button here
  // For now, we'll just log that it's available
});

window.addEventListener('appinstalled', () => {
  console.log('🔧 PWA: App installed successfully');
  deferredPrompt = null;
});

createRoot(document.getElementById("root")!).render(<App />);
