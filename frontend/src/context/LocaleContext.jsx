import React, { createContext, useState, useEffect, useCallback, useContext } from 'react';
import { AuthContext } from './AuthContext';
import fr from '../locales/fr.json';
import en from '../locales/en.json';
import es from '../locales/es.json';
import ar from '../locales/ar.json';

const allMessages = { fr, en, es, ar };

const LocaleContext = createContext();

const SUPPORTED_LOCALES = Object.keys(allMessages);
const DEFAULT_LOCALE = 'fr';

export function LocaleProvider({ children }) {
  const [locale, setLocaleState] = useState(DEFAULT_LOCALE);
  const [messages, setMessages] = useState(allMessages[locale] || {});

  useEffect(() => {
    setMessages(allMessages[locale] || {});
  }, [locale]);

  const setLocale = useCallback((newLocale) => {
    if (SUPPORTED_LOCALES.includes(newLocale)) {
      setLocaleState(newLocale);
    }
  }, []);

  const t = useCallback(
    (key, replacements = {}) => {
      let msg = messages[key] || key;
      for (const [k, v] of Object.entries(replacements)) {
        msg = msg.replace(`{${k}}`, v);
      }
      return msg;
    },
    [messages]
  );

  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t, dir, messages }}>
      <div dir={dir}>{children}</div>
    </LocaleContext.Provider>
  );
}

export const useLocale = () => {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error('useLocale must be used within a LocaleProvider');
  }
  return context;
};

/** Syncs authenticated user's language to LocaleContext */
export function UserLocaleSync() {
  const { user } = useContext(AuthContext);
  const { locale, setLocale } = useLocale();

  React.useEffect(() => {
    if (user?.language && user.language !== locale) {
      setLocale(user.language);
    }
  }, [user?.language]);

  return null;
}
