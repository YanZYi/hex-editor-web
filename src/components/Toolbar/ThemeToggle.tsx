import React from 'react';
import { IconButton } from '@mui/material';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import { useViewStore } from '../../stores/useViewStore';

/** Theme toggle button - switches between light and dark themes */
const ThemeToggle: React.FC = () => {
  const theme = useViewStore((s) => s.theme);
  const setTheme = useViewStore((s) => s.setTheme);

  const handleToggle = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
  };

  return (
    <IconButton
      onClick={handleToggle}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      size="small"
    >
      {theme === 'light' ? <DarkModeIcon fontSize="small" /> : <LightModeIcon fontSize="small" />}
    </IconButton>
  );
};

export default ThemeToggle;
