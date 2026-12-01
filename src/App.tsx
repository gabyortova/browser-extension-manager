import { useState, useEffect } from 'react';
import type { Theme } from './types/extension';
import ExtensionsList from './extensionsList/ExtensionsList';
import MainHeader from './mainHeader/MainHeader';
import Footer from './Footer';
import './App.scss';

function App() {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem('theme') as Theme) || 'dark'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  return (
    <>
      <MainHeader toggleTheme={toggleTheme} theme={theme} />
      <ExtensionsList />
      <Footer />
    </>
  );
}

export default App;