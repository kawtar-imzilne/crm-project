import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { getCalendarEvents } from '../../services/activityService';
import { CalendarIcon } from '@heroicons/react/24/outline';

const Calendar = () => {
  const { t } = useSettings();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const data = await getCalendarEvents();
      setEvents(data);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">{t('calendar.title')}</h1>
          <p className="text-sm text-gray-500 mt-1">{t('calendar.description')}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="text-center py-12">
            <CalendarIcon className="h-12 w-12 mx-auto text-gray-400 mb-3" />
            <p className="text-gray-500">{t('calendar.under_construction')}</p>
            <p className="text-sm text-gray-400 mt-1">
              {t('calendar.fullcalendar_hint')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Calendar;