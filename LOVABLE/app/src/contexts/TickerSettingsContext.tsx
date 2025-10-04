import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface TickerOptions {
  eventFontSize: number;
  tickerFontSize: number;
  iconSize: number;
  tickerDuration: number;
  showTicker: boolean;
}

interface TickerSettingsContextType {
  options: TickerOptions;
  updateOptions: (newOptions: Partial<TickerOptions>) => void;
  resetToDefaults: () => void;
}

const defaultOptions: TickerOptions = {
  eventFontSize: 14,
  tickerFontSize: 12,
  iconSize: 12,
  tickerDuration: 5,
  showTicker: true
};

const TickerSettingsContext = createContext<TickerSettingsContextType | undefined>(undefined);

interface TickerSettingsProviderProps {
  children: ReactNode;
}

export const TickerSettingsProvider: React.FC<TickerSettingsProviderProps> = ({ children }) => {
  const [options, setOptions] = useState<TickerOptions>(defaultOptions);

  // Load options from localStorage on mount
  useEffect(() => {
    const savedOptions = localStorage.getItem('ticker-settings');
    if (savedOptions) {
      try {
        const parsed = JSON.parse(savedOptions);
        setOptions({ ...defaultOptions, ...parsed });
      } catch (error) {
        console.warn('Failed to parse saved ticker settings, using defaults');
        setOptions(defaultOptions);
      }
    }
  }, []);

  // Save options to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('ticker-settings', JSON.stringify(options));
  }, [options]);

  const updateOptions = (newOptions: Partial<TickerOptions>) => {
    setOptions(prev => ({ ...prev, ...newOptions }));
  };

  const resetToDefaults = () => {
    setOptions(defaultOptions);
  };

  return (
    <TickerSettingsContext.Provider value={{ options, updateOptions, resetToDefaults }}>
      {children}
    </TickerSettingsContext.Provider>
  );
};

export const useTickerSettings = (): TickerSettingsContextType => {
  const context = useContext(TickerSettingsContext);
  if (context === undefined) {
    throw new Error('useTickerSettings must be used within a TickerSettingsProvider');
  }
  return context;
};
