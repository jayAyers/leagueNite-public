import { useState, useEffect } from 'react';

export type LayoutColorOption = 'default' | 'accent' | 'muted' | 'primary';

export interface LayoutColors {
  navbar: LayoutColorOption;
  sidebar: LayoutColorOption;
  ticker: LayoutColorOption;
}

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

export const useLayoutColors = () => {
  const [colors, setColors] = useState<LayoutColors>(() => {
    const saved = localStorage.getItem('layout-colors');
    return saved ? JSON.parse(saved) : { navbar: 'default', sidebar: 'default', ticker: 'default' };
  });

  const updateColors = (newColors: Partial<LayoutColors>) => {
    const updatedColors = { ...colors, ...newColors };
    setColors(updatedColors);
    localStorage.setItem('layout-colors', JSON.stringify(updatedColors));
    
    // Trigger storage event for other components
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'layout-colors',
      newValue: JSON.stringify(updatedColors)
    }));
  };

  const getColorClasses = (component: 'navbar' | 'sidebar' | 'ticker') => {
    return colorOptionClasses[colors[component]];
  };

  useEffect(() => {
    // Listen for storage changes from other components
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'layout-colors' && e.newValue) {
        setColors(JSON.parse(e.newValue));
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Also listen for manual storage events (same window)
    const handleManualStorage = (e: StorageEvent) => {
      if (e.key === 'layout-colors' && e.newValue) {
        setColors(JSON.parse(e.newValue));
      }
    };
    
    window.addEventListener('storage', handleManualStorage);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('storage', handleManualStorage);
    };
  }, []);

  return {
    colors,
    updateColors,
    getColorClasses,
    colorOptions: Object.keys(colorOptionClasses) as LayoutColorOption[],
  };
};