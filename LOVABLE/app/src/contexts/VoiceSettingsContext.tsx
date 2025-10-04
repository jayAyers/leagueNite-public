import React, { createContext, useContext, useState, useEffect } from 'react';
import { loadApiConfig } from '@/lib/apiConfig';

interface VoiceSettings {
  showPrompt: boolean;
  audioFeedback: boolean;
  continuousListening: boolean;
  crossDeviceSyncEnabled: boolean;
  idleTimeoutMs: number;
  autoTakeControlOnSync: boolean;
}

interface VoiceSettingsContextType {
  settings: VoiceSettings;
  effectiveSettings: VoiceSettings; // Settings accounting for auth state
  isAuthenticated: boolean;
  updateSettings: (newSettings: Partial<VoiceSettings>) => void;
  togglePrompt: () => void;
  toggleCrossDeviceSync: () => void;
  reloadFromServer: () => Promise<void>;
}

const VoiceSettingsContext = createContext<VoiceSettingsContextType | undefined>(undefined);

export const useVoiceSettings = () => {
  const context = useContext(VoiceSettingsContext);
  if (context === undefined) {
    throw new Error('useVoiceSettings must be used within a VoiceSettingsProvider');
  }
  return context;
};

interface VoiceSettingsProviderProps {
  children: React.ReactNode;
}

// Helper to validate JWT token
const isValidToken = (token: string | null): boolean => {
  if (!token || token === '' || token === 'undefined' || token === 'null') {
    console.log('⚠️ VoiceSettings: Token validation failed - no token');
    return false;
  }
  
  const tokenParts = token.split('.');
  if (tokenParts.length !== 3) {
    console.log('⚠️ VoiceSettings: Token validation failed - invalid format');
    return false;
  }
  
  try {
    const payload = JSON.parse(atob(tokenParts[1]));
    const exp = payload.exp;
    if (exp && exp * 1000 < Date.now()) {
      console.log('⚠️ VoiceSettings: Token validation failed - expired');
      localStorage.removeItem('authToken'); // Clean up expired token
      return false;
    }
    console.log('✅ VoiceSettings: Token validation passed');
    return true;
  } catch (e) {
    console.log('⚠️ VoiceSettings: Token validation failed - parse error', e);
    return false;
  }
};

export const VoiceSettingsProvider: React.FC<VoiceSettingsProviderProps> = ({ children }) => {
  const [settings, setSettings] = useState<VoiceSettings>(() => {
    // Load settings from localStorage on initialization
    const savedSettings = localStorage.getItem('voiceSettings');
    if (savedSettings) {
      try {
        return JSON.parse(savedSettings);
      } catch (error) {
        console.error('Failed to parse voice settings from localStorage:', error);
      }
    }
    
    // Default settings
    return {
      showPrompt: true,
      audioFeedback: true,
      continuousListening: true,
      crossDeviceSyncEnabled: false, // Default to false until user logs in
      idleTimeoutMs: 60000,
      autoTakeControlOnSync: false,
    };
  });

  // Compute authentication state (refresh on each render to catch token changes)
  const currentToken = localStorage.getItem('authToken');
  const isAuthenticated = isValidToken(currentToken);

  // Compute effective settings that account for auth requirements
  const effectiveSettings: VoiceSettings = {
    ...settings,
    // Force cross-device sync to false if not authenticated
    crossDeviceSyncEnabled: settings.crossDeviceSyncEnabled && isAuthenticated,
    // Force auto-take-control to false if sync is not available
    autoTakeControlOnSync: settings.autoTakeControlOnSync && settings.crossDeviceSyncEnabled && isAuthenticated,
  };

  // Save settings to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('voiceSettings', JSON.stringify(settings));
    // Persist to API if authenticated - use the same token validation as above
    if (isAuthenticated && currentToken) {
      try {
        import('@/lib/apiConfig').then(({ getApiUrl }) => getApiUrl('/api/users/me/preferences'))
          .then((apiUrl) => {
            console.log('🔍 VoiceSettings: Saving preferences to', apiUrl);
            return fetch(apiUrl, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`,
              },
              // Prevent noisy browser console logs due to auth redirects
              redirect: 'manual',
              body: JSON.stringify({
                showPrompt: settings.showPrompt,
                audioFeedback: settings.audioFeedback,
                continuousListening: settings.continuousListening,
                crossDeviceSyncEnabled: settings.crossDeviceSyncEnabled,
                idleTimeoutMs: settings.idleTimeoutMs,
                autoTakeControlOnSync: settings.autoTakeControlOnSync,
              }),
            });
          })
          .then(res => {
            if (res && (res.status === 401 || res.type === 'opaqueredirect' || (res.url && res.url.includes('/Account/Login')))) {
              console.log('⚠️ VoiceSettings: Auth token expired, cannot save preferences');
              return;
            }
            if (res && !res.ok) {
              console.log(`⚠️ VoiceSettings: Failed to save preferences (status ${res.status})`);
            }
          })
          .catch((err) => {
            console.log('⚠️ VoiceSettings: Failed to save preferences', err);
          });
      } catch {}
    } else {
      console.log('⚠️ VoiceSettings: No valid auth token, preferences saved locally only');
    }
  }, [settings, isAuthenticated, currentToken]);

  // Helper to load preferences from API (can be called on-demand post-login)
  const reloadFromServer = async (): Promise<void> => {
    const token = localStorage.getItem('authToken');
    if (!isValidToken(token)) {
      console.log('⚠️ VoiceSettings: No valid auth token, skipping API load');
      return;
    }
    try {
      const { getApiUrl } = await import('@/lib/apiConfig');
      const apiUrl = await getApiUrl('/api/users/me/preferences');
      const res = await fetch(apiUrl, {
        headers: { 'Authorization': `Bearer ${token}` },
        // Avoid following server-side redirects to HTML login pages
        redirect: 'manual'
      });
      if (res.type === 'opaqueredirect' || (res.url && res.url.includes('/Account/Login'))) {
        console.log('⚠️ VoiceSettings: Detected auth redirect, treating as 401');
        return;
      }
      if (res.ok) {
        const prefs = await res.json();
        setSettings(prev => ({
          ...prev,
          showPrompt: prefs.showPrompt ?? prev.showPrompt,
          audioFeedback: prefs.audioFeedback ?? prev.audioFeedback,
          continuousListening: prefs.continuousListening ?? prev.continuousListening,
          crossDeviceSyncEnabled: prefs.crossDeviceSyncEnabled ?? prev.crossDeviceSyncEnabled,
          idleTimeoutMs: prefs.idleTimeoutMs ?? prev.idleTimeoutMs,
          autoTakeControlOnSync: prefs.autoTakeControlOnSync ?? prev.autoTakeControlOnSync,
        }));
      } else if (res.status === 401) {
        console.log('⚠️ VoiceSettings: Auth token expired or invalid');
        // Don't make further API calls with this token
      }
    } catch (err) {
      console.log('⚠️ VoiceSettings: Failed to load preferences', err);
    }
  };

  // Load preferences from API on mount if logged in
  useEffect(() => { 
    if (isAuthenticated) {
      reloadFromServer();
    } else {
      console.log('⚠️ VoiceSettings: Not authenticated, skipping server load on mount');
    }
  }, [isAuthenticated]);

  const updateSettings = (newSettings: Partial<VoiceSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const togglePrompt = () => {
    setSettings(prev => ({ ...prev, showPrompt: !prev.showPrompt }));
  };

  const toggleCrossDeviceSync = () => {
    if (!isAuthenticated) {
      console.log('⚠️ VoiceSettings: Cannot enable cross-device sync - user not authenticated');
      return;
    }
    setSettings(prev => ({ ...prev, crossDeviceSyncEnabled: !prev.crossDeviceSyncEnabled }));
  };

  const value: VoiceSettingsContextType = {
    settings,
    effectiveSettings,
    isAuthenticated,
    updateSettings,
    togglePrompt,
    toggleCrossDeviceSync,
    reloadFromServer,
  };

  return (
    <VoiceSettingsContext.Provider value={value}>
      {children}
    </VoiceSettingsContext.Provider>
  );
};
