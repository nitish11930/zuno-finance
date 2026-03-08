import { createContext, useContext, useState, useEffect } from 'react';
import { Appearance } from 'react-native';

const lightTheme = {
  dark: false,
  colors: {
    background: '#F8F9FA',
    surface: '#FFFFFF',
    card: '#FFFFFF',
    primary: '#0FA968',
    primaryDark: '#0B8A53',
    error: '#FF453A',
    warning: '#FF9F0A',
    text: '#1C1C1E',
    textSecondary: '#636366',
    border: '#C6C6C8',
    white: '#FFFFFF',
    black: '#000000',
  }
};

const darkTheme = {
  dark: true,
  colors: {
    background: '#121212',
    surface: '#1E1E1E',
    card: '#1E1E1E',
    primary: '#0FA968',
    primaryDark: '#0B8A53',
    error: '#FF453A',
    warning: '#FF9F0A',
    text: '#FFFFFF',
    textSecondary: '#7B93AC',
    border: '#2C2C2E',
    white: '#FFFFFF',
    black: '#000000',
  }
};

const ultraDarkTheme = {
  dark: true,
  colors: {
    background: '#000000',
    surface: '#0A0A0B',
    card: '#0A0A0B',
    primary: '#0FA968',
    primaryDark: '#0B8A53',
    error: '#FF453A',
    warning: '#FF9F0A',
    text: '#FFFFFF',
    textSecondary: '#5C6A79',
    border: '#1C1C1E',
    white: '#FFFFFF',
    black: '#000000',
  }
};

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [themeMode, setThemeMode] = useState('dark'); // Default to dark

  const theme = themeMode === 'light' ? lightTheme : (themeMode === 'ultraDark' ? ultraDarkTheme : darkTheme);

  return (
    <ThemeContext.Provider value={{ theme, themeMode, setThemeMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

// Legacy export for compatibility during migration
export const theme = darkTheme;
