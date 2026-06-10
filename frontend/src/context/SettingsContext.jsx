import React, { createContext, useState, useEffect, useCallback, useContext } from 'react';
import { AuthContext } from './AuthContext';
import { getSettings } from '../services/settingsService';
import {
  formatDate as fd,
  formatTime as ft,
  formatDateTime as fdt,
  formatCurrency as fc,
  formatNumber as fn,
} from '../utils/format';
import fr from '../locales/fr.json';
import en from '../locales/en.json';
import es from '../locales/es.json';
import ar from '../locales/ar.json';

const allMessages = { fr, en, es, ar };
const SettingsContext = createContext();
const SUPPORTED_LOCALES = Object.keys(allMessages);
const DEFAULT_LOCALE = 'fr';

export function SettingsProvider({ children }) {
  const [locale, setLocaleState] = useState(DEFAULT_LOCALE);
  const [messages, setMessages] = useState(allMessages[DEFAULT_LOCALE] || {});
  const [currency, setCurrencyState] = useState('MAD');
  const [timezone, setTimezoneState] = useState('Africa/Casablanca');
  const [dateFormat, setDateFormatState] = useState('DD/MM/YYYY');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMessages(allMessages[locale] || {});
  }, [locale]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { setLoading(false); return; }
    getSettings()
      .then((res) => {
        if (res.data.language) setLocaleState(res.data.language);
        if (res.data.currency) setCurrencyState(res.data.currency);
        if (res.data.timezone) setTimezoneState(res.data.timezone);
        if (res.data.date_format) setDateFormatState(res.data.date_format);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const setLocale = useCallback((l) => {
    if (SUPPORTED_LOCALES.includes(l)) setLocaleState(l);
  }, []);

  const setCurrency = useCallback((c) => setCurrencyState(c), []);
  const setTimezone = useCallback((tz) => setTimezoneState(tz), []);
  const setDateFormat = useCallback((df) => setDateFormatState(df), []);

  const t = useCallback(
    (key, replacements = {}) => {
      let msg = messages[key] || key;
      for (const [k, v] of Object.entries(replacements)) {
        msg = msg.replace(`{${k}}`, v);
      }
      return msg;
    },
    [messages],
  );

  const formatDate = useCallback((dt) => fd(dt, dateFormat), [dateFormat]);
  const formatTime = useCallback((dt) => ft(dt), []);
  const formatDateTime = useCallback((dt) => fdt(dt, dateFormat), [dateFormat]);
  const formatCurrency = useCallback((amt) => fc(amt, currency), [currency]);
  const formatNumber = useCallback((num, decimals) => fn(num, decimals), []);

  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <SettingsContext.Provider
      value={{
        locale, setLocale,
        currency, setCurrency,
        timezone, setTimezone,
        dateFormat, setDateFormat,
        t, dir, messages, loading,
        formatDate, formatTime, formatDateTime, formatCurrency, formatNumber,
      }}
    >
      <div dir={dir}>{children}</div>
    </SettingsContext.Provider>
  );
}

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within a SettingsProvider');
  return ctx;
};

export function UserSettingsSync() {
  const { user } = useContext(AuthContext);
  const { locale, setLocale, currency, setCurrency, timezone, setTimezone, dateFormat, setDateFormat } = useSettings();

  useEffect(() => {
    if (user?.language && user.language !== locale) {
      setLocale(user.language);
    }
    if (user?.currency && user.currency !== currency) {
      setCurrency(user.currency);
    }
    if (user?.timezone && user.timezone !== timezone) {
      setTimezone(user.timezone);
    }
    if (user?.date_format && user.date_format !== dateFormat) {
      setDateFormat(user.date_format);
    }
  }, [user?.language, user?.currency, user?.timezone, user?.date_format]);

  return null;
}
