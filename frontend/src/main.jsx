import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ToastProvider } from './hooks/useToast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SettingsProvider, UserSettingsSync } from './context/SettingsContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SettingsProvider>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <UserSettingsSync />
            <App />
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </SettingsProvider>
  </React.StrictMode>
);