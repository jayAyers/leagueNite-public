import { useState, useEffect } from 'react';

export type ColorScheme = 'default' | 'ocean' | 'sunset' | 'forest' | 'royal';

const colorSchemes: Record<ColorScheme, Record<string, string>> = {
  default: {
    '--primary': '0 84% 60%',
    '--primary-foreground': '0 0% 98%',
    '--secondary': '0 30% 85%',
    '--accent': '0 50% 70%',
    '--league-red': '0 84% 60%',
    '--league-gold': '45 93% 58%',
    '--gradient-primary': 'linear-gradient(135deg, hsl(0 84% 60%), hsl(0 50% 70%))',
    '--gradient-secondary': 'linear-gradient(135deg, hsl(0 30% 85%), hsl(0 50% 90%))',
  },
  ocean: {
    '--primary': '200 98% 39%',
    '--primary-foreground': '0 0% 98%',
    '--secondary': '200 30% 85%',
    '--accent': '200 50% 70%',
    '--league-red': '0 84% 60%',
    '--league-gold': '45 93% 58%',
    '--gradient-primary': 'linear-gradient(135deg, hsl(200 98% 39%), hsl(200 50% 70%))',
    '--gradient-secondary': 'linear-gradient(135deg, hsl(200 30% 85%), hsl(200 50% 90%))',
  },
  sunset: {
    '--primary': '25 95% 53%',
    '--primary-foreground': '0 0% 98%',
    '--secondary': '25 30% 85%',
    '--accent': '25 50% 70%',
    '--league-red': '0 84% 60%',
    '--league-gold': '45 93% 58%',
    '--gradient-primary': 'linear-gradient(135deg, hsl(25 95% 53%), hsl(25 50% 70%))',
    '--gradient-secondary': 'linear-gradient(135deg, hsl(25 30% 85%), hsl(25 50% 90%))',
  },
  forest: {
    '--primary': '120 60% 30%',
    '--primary-foreground': '0 0% 98%',
    '--secondary': '120 30% 85%',
    '--accent': '120 50% 70%',
    '--league-red': '0 84% 60%',
    '--league-gold': '45 93% 58%',
    '--gradient-primary': 'linear-gradient(135deg, hsl(120 60% 30%), hsl(120 50% 70%))',
    '--gradient-secondary': 'linear-gradient(135deg, hsl(120 30% 85%), hsl(120 50% 90%))',
  },
  royal: {
    '--primary': '270 95% 40%',
    '--primary-foreground': '0 0% 98%',
    '--secondary': '270 30% 85%',
    '--accent': '270 50% 70%',
    '--league-red': '0 84% 60%',
    '--league-gold': '45 93% 58%',
    '--gradient-primary': 'linear-gradient(135deg, hsl(270 95% 40%), hsl(270 50% 70%))',
    '--gradient-secondary': 'linear-gradient(135deg, hsl(270 30% 85%), hsl(270 50% 90%))',
  },
};

export const useColorScheme = () => {
  const [currentScheme, setCurrentScheme] = useState<ColorScheme>(() => {
    const saved = localStorage.getItem('color-scheme');
    return (saved as ColorScheme) || 'default';
  });

  const applyColorScheme = (scheme: ColorScheme) => {
    const root = document.documentElement;
    const colors = colorSchemes[scheme];
    
    Object.entries(colors).forEach(([property, value]) => {
      root.style.setProperty(property, value);
    });
    
    setCurrentScheme(scheme);
    localStorage.setItem('color-scheme', scheme);
  };

  useEffect(() => {
    applyColorScheme(currentScheme);
  }, []);

  return {
    currentScheme,
    setColorScheme: applyColorScheme,
    availableSchemes: Object.keys(colorSchemes) as ColorScheme[],
    colorSchemes,
  };
};