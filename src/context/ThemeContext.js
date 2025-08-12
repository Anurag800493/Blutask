import React, { createContext, useState, useContext, useEffect } from 'react';
import { createTheme } from '@mui/material/styles';

// Define multiple theme configurations
const themes = {
  vogyor: {
    name: 'VOGYOR',
    palette: {
      primary: {
        main: '#6A4C93',
        light: '#8B6BB1',
        dark: '#4A3267',
      },
      secondary: {
        main: '#FF6B6B',
        light: '#FF9999',
        dark: '#CC5555',
      },
      background: {
        default: '#F8F4FF',
        paper: '#FFFFFF',
      },
      success: {
        main: '#4CAF50',
      },
      warning: {
        main: '#FFB74D',
      },
      error: {
        main: '#F44336',
      },
    },
  },
  ocean: {
    name: 'Ocean Blue',
    palette: {
      primary: {
        main: '#006BA6',
        light: '#4D9FDB',
        dark: '#004874',
      },
      secondary: {
        main: '#00ACC1',
        light: '#4DD0E1',
        dark: '#00838F',
      },
      background: {
        default: '#E8F5F9',
        paper: '#FFFFFF',
      },
      success: {
        main: '#00C853',
      },
      warning: {
        main: '#FFB300',
      },
      error: {
        main: '#D32F2F',
      },
    },
  },
  forest: {
    name: 'Forest Green',
    palette: {
      primary: {
        main: '#2E7D32',
        light: '#60AD5E',
        dark: '#005005',
      },
      secondary: {
        main: '#81C784',
        light: '#B2FAB4',
        dark: '#519657',
      },
      background: {
        default: '#F1F8E9',
        paper: '#FFFFFF',
      },
      success: {
        main: '#388E3C',
      },
      warning: {
        main: '#FFA726',
      },
      error: {
        main: '#E53935',
      },
    },
  },
  sunset: {
    name: 'Sunset Orange',
    palette: {
      primary: {
        main: '#FF6F00',
        light: '#FF9E40',
        dark: '#C43E00',
      },
      secondary: {
        main: '#FF5722',
        light: '#FF8A50',
        dark: '#C41C00',
      },
      background: {
        default: '#FFF3E0',
        paper: '#FFFFFF',
      },
      success: {
        main: '#689F38',
      },
      warning: {
        main: '#FFC107',
      },
      error: {
        main: '#D32F2F',
      },
    },
  },
  midnight: {
    name: 'Midnight Dark',
    palette: {
      mode: 'dark',
      primary: {
        main: '#BB86FC',
        light: '#E7B6FF',
        dark: '#8858C8',
      },
      secondary: {
        main: '#03DAC6',
        light: '#66FFF8',
        dark: '#00A896',
      },
      background: {
        default: '#121212',
        paper: '#1E1E1E',
      },
      success: {
        main: '#4CAF50',
      },
      warning: {
        main: '#FF9800',
      },
      error: {
        main: '#CF6679',
      },
    },
  },
  classic: {
    name: 'Classic Blue',
    palette: {
      primary: {
        main: '#1976d2',
      },
      secondary: {
        main: '#dc004e',
      },
      background: {
        default: '#f5f5f5',
      },
      success: {
        main: '#4CAF50',
      },
      warning: {
        main: '#FF9800',
      },
      error: {
        main: '#F44336',
      },
    },
  },
};

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export const CustomThemeProvider = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState('vogyor');

  useEffect(() => {
    const savedTheme = localStorage.getItem('blutask-theme');
    if (savedTheme && themes[savedTheme]) {
      setCurrentTheme(savedTheme);
    }
  }, []);

  const changeTheme = (themeName) => {
    if (themes[themeName]) {
      setCurrentTheme(themeName);
      localStorage.setItem('blutask-theme', themeName);
    }
  };

  const theme = createTheme({
    ...themes[currentTheme],
    typography: {
      fontFamily: 'Roboto, Arial, sans-serif',
      h4: {
        fontWeight: 600,
      },
      h5: {
        fontWeight: 600,
      },
    },
    shape: {
      borderRadius: 8,
    },
  });

  const value = {
    currentTheme,
    themes,
    changeTheme,
    theme,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export default CustomThemeProvider; 