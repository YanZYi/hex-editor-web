import React, { useEffect } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { getTheme } from './config/themeConfig';
import { useViewStore } from './stores/useViewStore';
import MainLayout from './layouts/MainLayout';

/** Root component - provides MUI theme and renders main layout */
const App: React.FC = () => {
  const themeMode = useViewStore((s) => s.theme);

  // Initialize dark class based on stored theme
  useEffect(() => {
    if (themeMode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [themeMode]);

  const muiTheme = getTheme(themeMode);

  return (
    <ThemeProvider theme={muiTheme}>
      <MainLayout />
    </ThemeProvider>
  );
};

export default App;
