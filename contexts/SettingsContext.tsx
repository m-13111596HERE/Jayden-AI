import React, { createContext, useContext, useState, useEffect } from 'react';

export type Theme = 'dark' | 'light';

interface SettingsContextType {
  theme: Theme;
  toggleTheme: () => void;
  brightness: number; // 0 to 100
  setBrightness: (val: number) => void;
  volume: number; // 0 to 1
  setVolume: (val: number) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (val: boolean) => void;
}

const SettingsContext = createContext<SettingsContextType>({} as SettingsContextType);

export const useSettings = () => useContext(SettingsContext);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>('dark');
  const [brightness, setBrightness] = useState(100);
  const [volume, setVolume] = useState(0.8);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Load settings from local storage
  useEffect(() => {
    const storedTheme = localStorage.getItem('jayden_theme') as Theme;
    const storedBrightness = localStorage.getItem('jayden_brightness');
    const storedVolume = localStorage.getItem('jayden_volume');

    if (storedTheme) setTheme(storedTheme);
    if (storedBrightness) setBrightness(parseInt(storedBrightness, 10));
    if (storedVolume) setVolume(parseFloat(storedVolume));
    
    // Check system preference if no theme stored
    if (!storedTheme && window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        setTheme('light'); // But default is dark in code, so this logic is optional
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('jayden_theme', newTheme);
  };

  const updateBrightness = (val: number) => {
    setBrightness(val);
    localStorage.setItem('jayden_brightness', val.toString());
  };

  const updateVolume = (val: number) => {
    setVolume(val);
    localStorage.setItem('jayden_volume', val.toString());
  };

  return (
    <SettingsContext.Provider 
      value={{ 
        theme, 
        toggleTheme, 
        brightness, 
        setBrightness: updateBrightness, 
        volume, 
        setVolume: updateVolume,
        isSettingsOpen,
        setIsSettingsOpen
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};