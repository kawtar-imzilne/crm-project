import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Check, Trash2 } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { getNotifications, markAsRead, markAllAsRead, deleteNotification } from '../services/notificationService';

export default function NotificationBell() {
  const { t, formatDateTime } = useSettings();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [show, setShow] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await getNotifications({ per_page: 5 });
      const data = res.data.data || [];
      setNotifications(data);
      setUnreadCount(res.data.unread_count ?? data.filter((n) => !n.read_at).length);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      await fetchData();
    };

    load();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleRead = async (id) => {
    await markAsRead(id);
    fetchData();
  };

  const handleMarkAllRead = async () => {
    await markAllAsRead();
    fetchData();
  };

  const handleDelete = async (id) => {
    await deleteNotification(id);
    fetchData();
  };

  return (
    <div className="relative">
      <button onClick={() => setShow(!show)} className="relative p-2 rounded-full hover:bg-gray-100">
        <Bell className="w-5 h-5 text-gray-600" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {show && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border z-50 max-h-96 overflow-y-auto">
          <div className="flex items-center justify-between p-3 border-b font-semibold">
            <span>{t('notifications.panel.title')}</span>
            <button onClick={handleMarkAllRead} className="text-xs text-blue-600 hover:underline">
              {t('notifications.panel.mark_read')}
            </button>
          </div>
          {notifications.length === 0 ? (
            <div className="p-4 text-center text-gray-500">{t('notifications.panel.empty')}</div>
          ) : (
            notifications.map((notif) => (
              <div key={notif.id} className={`p-3 border-b hover:bg-gray-50 ${!notif.read_at ? 'bg-blue-50' : ''}`}>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{notif.title}</p>
                    <p className="text-xs text-gray-600">{notif.message}</p>
                    <p className="text-xs text-gray-400 mt-1">{formatDateTime(notif.created_at)}</p>
                  </div>
                  <div className="flex gap-1">
                    {!notif.read_at && (
                      <button onClick={() => handleRead(notif.id)} className="p-1 text-green-600 hover:bg-green-50 rounded">
                        <Check size={14} />
                      </button>
                    )}
                    <button onClick={() => handleDelete(notif.id)} className="p-1 text-red-600 hover:bg-red-50 rounded">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
          <div className="px-3 py-2 text-sm text-blue-600 border-t">
            <Link to="/notifications">{t('notifications.view_all')}</Link>
          </div>
        </div>
      )}
    </div>
  );
}