import { useEffect, useState, useCallback } from "react";
import { Bell, Check, Trash2, AlertTriangle, Calendar, DollarSign } from "lucide-react";
import { useSettings } from "../../context/SettingsContext";
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from "../../services/notificationService";

const iconForType = (type) => {
  switch (type) {
    case "payment_confirmed":
      return <Check className="h-4 w-4 text-green-500" />;
    case "invoice_overdue":
      return <AlertTriangle className="h-4 w-4 text-red-500" />;
    case "subscription_expiring_soon":
      return <Calendar className="h-4 w-4 text-orange-500" />;
    case "subscription_created":
    default:
      return <Bell className="h-4 w-4 text-blue-500" />;
  }
};

export default function Notifications() {
  const { t, formatDateTime } = useSettings();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const response = await getNotifications({ per_page: 20 });
      setNotifications(response.data.data || []);
      setError(null);
    } catch (err) {
      console.error(err);
      setError(t('notifications.load_error'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkAsRead = async (id) => {
    await markAsRead(id);
    fetchNotifications();
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
    fetchNotifications();
  };

  const handleDelete = async (id) => {
    await deleteNotification(id);
    fetchNotifications();
  };

  const unreadCount = notifications.filter((notif) => !notif.read_at).length;

  return (
    <div className="p-6 space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t('notifications.title')}</h1>
          <p className="text-sm text-gray-500">{t('notifications.description')}</p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
          <button
            onClick={handleMarkAllAsRead}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            {t('notifications.mark_all_read')}
          </button>
          <span className="text-sm text-gray-500">{unreadCount} {t('notifications.unread')}</span>
        </div>
      </div>

      {loading ? (
        <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-gray-500">{t('common.loading')}</div>
      ) : error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-700">{error}</div>
      ) : notifications.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-gray-500">{t('notifications.no_notifications')}</div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={`rounded-xl border p-4 shadow-sm transition ${notif.read_at ? 'bg-white border-slate-200' : 'bg-blue-50 border-blue-100'}`}
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-slate-200">
                  {iconForType(notif.type)}
                </div>
                <div className="flex-1">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm text-gray-900">{notif.title}</p>
                      <p className="text-xs text-gray-500 mt-1">{notif.message}</p>
                    </div>
                    <p className="text-xs text-gray-400">{formatDateTime(notif.created_at)}</p>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {!notif.read_at && (
                      <button
                        onClick={() => handleMarkAsRead(notif.id)}
                        className="rounded-md bg-green-600 px-3 py-1 text-xs font-semibold text-white hover:bg-green-700"
                      >
                        {t('notifications.mark_read')}
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(notif.id)}
                      className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      {t('common.delete')}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
