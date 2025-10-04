import { useState, useEffect } from 'react';
import { X, Download, Smartphone } from 'lucide-react';

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // Check if already installed
    const isInStandaloneMode = window.matchMedia('(display-mode: standalone)').matches ||
                               (window.navigator as any).standalone ||
                               document.referrer.includes('android-app://');
    setIsStandalone(isInStandaloneMode);

    // Check if iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const ios = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(ios);

    // Listen for install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPrompt(true);
      console.log('PWA install prompt available');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Check if should show manual prompt
    const checkDismissalStatus = () => {
      const dismissalData = localStorage.getItem('pwa-prompt-dismissed');
      if (!dismissalData) return false;
      
      try {
        const parsed = JSON.parse(dismissalData);
        if (parsed.dismissed && parsed.expiresAt) {
          const now = new Date();
          const expiresAt = new Date(parsed.expiresAt);
          return now < expiresAt; // Still within dismissal period
        }
      } catch (e) {
        console.warn('Invalid PWA dismissal data, clearing...');
        localStorage.removeItem('pwa-prompt-dismissed');
      }
      return false;
    };

    if (!isInStandaloneMode && !checkDismissalStatus()) {
      // Show prompt after user has been on site for 30 seconds
      setTimeout(() => {
        if (!deferredPrompt) {
          setShowPrompt(true);
        }
      }, 30000);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`User response: ${outcome}`);
      setDeferredPrompt(null);
    }
    setShowPrompt(false);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    // Set dismissal with expiration date (expires on next major update)
    const dismissalData = {
      dismissed: true,
      dismissedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString() // 90 days
    };
    localStorage.setItem('pwa-prompt-dismissed', JSON.stringify(dismissalData));
  };

  if (isStandalone || !showPrompt) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-gray-900 border border-gray-800 rounded-lg shadow-xl p-4 z-50">
      <button
        onClick={handleDismiss}
        className="absolute top-2 right-2 text-gray-400 hover:text-white"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex items-start gap-3">
        <div className="bg-red-600 rounded-full p-2">
          <Smartphone className="w-5 h-5 text-white" />
        </div>

        <div className="flex-1">
          <h3 className="text-white font-semibold mb-1">Install LeagueNite</h3>
          <p className="text-gray-400 text-sm mb-3">
            {isIOS
              ? "Add LeagueNite to your home screen for the best experience"
              : deferredPrompt
                ? "Install our app for quick access and offline features"
                : "Add to home screen for the best experience"
            }
          </p>

          {isIOS ? (
            <div className="text-gray-400 text-xs">
              <p className="mb-1">1. Tap the share button <span className="text-white">�</span></p>
              <p>2. Select "Add to Home Screen"</p>
            </div>
          ) : deferredPrompt ? (
            <button
              onClick={handleInstall}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Install App
            </button>
          ) : (
            <div className="text-gray-400 text-xs">
              <p className="mb-1">Chrome: Menu (�) � "Add to Home screen"</p>
              <p>Edge: Menu (�) � "Apps" � "Install"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}