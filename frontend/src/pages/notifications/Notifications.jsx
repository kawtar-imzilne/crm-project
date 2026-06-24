import { useEffect, useState, useCallback } from "react";
import { Bell, Check, Trash2, AlertTriangle, Calendar, DollarSign, X } from "lucide-react";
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
      return <Check className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />;
    case "invoice_overdue":
      return <AlertTriangle className="h-4 w-4 text-rose-500 dark:text-rose-400" />;
    case "subscription_expiring_soon":
      return <Calendar className="h-4 w-4 text-amber-500 dark:text-amber-400" />;
    case "subscription_created":
    default:
      return <Bell className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />;
  }
};

export default function Notifications() {
  const { t, formatDateTime } = useSettings();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null });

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
    setDeleteModal({ show: false, id: null });
    fetchNotifications();
  };

  const unreadCount = notifications.filter((notif) => !notif.read_at).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-4 md:p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 border border-slate-200/60 dark:border-slate-700/60 shadow-sm">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
              {t('notifications.title')}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {t('notifications.description')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 rounded-full">
              <Bell className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <span className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
                {unreadCount} {t('notifications.unread')}
              </span>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 rounded-lg shadow-md shadow-indigo-500/25 dark:shadow-indigo-500/15 transition-all duration-200"
              >
                {t('notifications.mark_all_read')}
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
            <div className="relative">
              <div className="w-12 h-12 border-4 border-indigo-200 dark:border-indigo-800 border-t-indigo-600 dark:border-t-indigo-400 rounded-full animate-spin"></div>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-4">{t('common.loading')}</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-12 bg-rose-50/80 dark:bg-rose-900/20 backdrop-blur-sm rounded-2xl border border-rose-200 dark:border-rose-800">
            <AlertTriangle className="h-12 w-12 text-rose-500 dark:text-rose-400 mb-3" />
            <p className="text-sm text-rose-700 dark:text-rose-300">{error}</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
            <div className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-full">
              <Bell className="h-12 w-12 text-slate-400 dark:text-slate-500" />
            </div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mt-4">
              {t('notifications.no_notifications')}
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              You're all caught up!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className={`group relative overflow-hidden rounded-2xl border p-5 transition-all duration-200 ${
                  notif.read_at 
                    ? 'bg-white/80 dark:bg-slate-800/80 border-slate-200/60 dark:border-slate-700/60' 
                    : 'bg-gradient-to-r from-indigo-50/80 to-purple-50/80 dark:from-indigo-950/30 dark:to-purple-950/30 border-indigo-200 dark:border-indigo-700 shadow-md shadow-indigo-500/10 dark:shadow-indigo-500/5'
                }`}
              >
                {!notif.read_at && (
                  <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-500 dark:from-indigo-400 dark:to-purple-400"></div>
                )}
                
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className={`flex-shrink-0 p-2.5 rounded-xl ${
                    notif.read_at 
                      ? 'bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600' 
                      : 'bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 shadow-sm'
                  }`}>
                    {iconForType(notif.type)}
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div>
                        <p className={`text-sm ${
                          notif.read_at 
                            ? 'font-medium text-slate-700 dark:text-slate-300' 
                            : 'font-semibold text-slate-900 dark:text-slate-100'
                        }`}>
                          {notif.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                          {notif.message}
                        </p>
                      </div>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 whitespace-nowrap">
                        {formatDateTime(notif.created_at)}
                      </p>
                    </div>
                    
                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2 mt-4">
                      {!notif.read_at && (
                        <button
                          onClick={() => handleMarkAsRead(notif.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors"
                        >
                          <Check className="h-3 w-3" />
                          {t('notifications.mark_read')}
                        </button>
                      )}
                      <button
                        onClick={() => setDeleteModal({ show: true, id: notif.id })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors"
                      >
                        <Trash2 className="h-3 w-3" />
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

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-rose-100 dark:bg-rose-900/30 rounded-full">
                  <Trash2 className="h-6 w-6 text-rose-600 dark:text-rose-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Delete Notification
                </h3>
              </div>
              <button
                onClick={() => setDeleteModal({ show: false, id: null })}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <X className="h-5 w-5 text-slate-400 dark:text-slate-500" />
              </button>
            </div>
            
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
              Are you sure you want to delete this notification? This action cannot be undone.
            </p>
            
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteModal({ show: false, id: null })}
                className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteModal.id)}
                className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 rounded-lg shadow-md shadow-rose-500/25 transition-all duration-200"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}