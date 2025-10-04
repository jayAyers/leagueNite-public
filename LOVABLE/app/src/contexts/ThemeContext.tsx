import React, { createContext, useContext, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark' | 'system';
export type LayoutColorOption = 'default' | 'accent' | 'muted' | 'primary';

interface LayoutColors {
  navbar: LayoutColorOption;
  sidebar: LayoutColorOption;
}

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  actualTheme: 'light' | 'dark';
  layoutColors: LayoutColors;
  updateLayoutColors: (colors: Partial<LayoutColors>) => void;
  colorOptions: LayoutColorOption[];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

const colorOptionClasses: Record<LayoutColorOption, { bg: string; text: string; border: string }> = {
  default: {
    bg: 'bg-card',
    text: 'text-card-foreground',
    border: 'border-border'
  },
  accent: {
    bg: 'bg-accent',
    text: 'text-accent-foreground', 
    border: 'border-accent'
  },
  muted: {
    bg: 'bg-muted',
    text: 'text-muted-foreground',
    border: 'border-muted'
  },
  primary: {
    bg: 'bg-primary',
    text: 'text-primary-foreground',
    border: 'border-primary'
  }
};

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = localStorage.getItem('theme');
    return (saved as Theme) || 'system';
  });

  const [layoutColors, setLayoutColorsState] = useState<LayoutColors>(() => {
    const saved = localStorage.getItem('layout-colors');
    return saved ? JSON.parse(saved) : { navbar: 'default', sidebar: 'default' };
  });

  const applyTheme = (newTheme: Theme) => {
    const root = document.documentElement;
    
    // Remove existing theme classes
    root.classList.remove('light', 'dark');
    
    let actualTheme = newTheme;
    
    // Handle system theme
    if (newTheme === 'system') {
      actualTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    
    // Apply the theme class
    root.classList.add(actualTheme);
    
    setThemeState(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  const updateLayoutColors = (newColors: Partial<LayoutColors>) => {
    const updatedColors = { ...layoutColors, ...newColors };
    setLayoutColorsState(updatedColors);
    localStorage.setItem('layout-colors', JSON.stringify(updatedColors));
  };

  const getColorClasses = (component: 'navbar' | 'sidebar') => {
    return colorOptionClasses[layoutColors[component]];
  };

  useEffect(() => {
    applyTheme(theme);
    
    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (theme === 'system') {
        applyTheme('system');
      }
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  const actualTheme = theme === 'system' 
    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : theme;

  const value: ThemeContextType = {
    theme,
    setTheme: applyTheme,
    actualTheme,
    layoutColors,
    updateLayoutColors,
    colorOptions: Object.keys(colorOptionClasses) as LayoutColorOption[],
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};
