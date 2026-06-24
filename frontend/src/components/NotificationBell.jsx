import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Check, Trash2, X } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { getNotifications, markAsRead, markAllAsRead, deleteNotification } from '../services/notificationService';

const typeRoutes = {
  objective_assigned: (id) => `/objectives/${id}`,
  lead_assigned: (id) => `/leads/${id}`,
  lead_created: (id) => `/leads/${id}`,
  activity_assigned: (id) => `/activities`,
  activity_created: (id) => `/activities`,
  invoice_generated: (id) => `/invoices`,
  payment_recorded: (id) => `/payments`,
  invoice_overdue: (id) => `/invoices`,
  subscription_expiring: (id) => `/subscriptions`,
};

export default function NotificationBell() {
  const { t, formatDateTime } = useSettings();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [show, setShow] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null });
  const navigate = useNavigate();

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
    setDeleteModal({ show: false, id: null });
    fetchData();
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.read_at) {
      await markAsRead(notif.id);
    }
    setShow(false);
    const routeFn = typeRoutes[notif.type];
    if (routeFn && notif.related_id) {
      navigate(routeFn(notif.related_id));
    }
  };

  return (
    <div className="relative">
      {/* Notification Bell Button - Without Border */}
      <button
        onClick={() => setShow(!show)}
        className="relative p-2 rounded-lg"
      >
        <Bell className="h-5 w-5 text-slate-600 dark:text-slate-300" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[20px] h-[20px] px-1.5 text-[10px] font-bold text-white bg-red-500 rounded-full ring-2 ring-white dark:ring-slate-800">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {show && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-40 bg-black/20"
            onClick={() => setShow(false)}
          />
          
          {/* Dropdown Panel */}
          <div className="absolute right-0 mt-3 w-[380px] bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 z-50 max-h-[500px] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {t('notifications.panel.title')}
                </span>
                {unreadCount > 0 && (
                  <span className="text-xs font-medium bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <button
                onClick={() => setShow(false)}
                className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                <X className="h-4 w-4 text-slate-400 dark:text-slate-500" />
              </button>
            </div>

            {/* Mark All Read Button */}
            {unreadCount > 0 && (
              <div className="px-4 py-2 bg-blue-50 dark:bg-blue-900/20 border-b border-slate-200 dark:border-slate-700">
                <button
                  onClick={handleMarkAllRead}
                  className="w-full py-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
                >
                  {t('notifications.panel.mark_read')}
                </button>
              </div>
            )}

            {/* Notifications List */}
            <div className="overflow-y-auto max-h-[320px]">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4">
                  <Bell className="h-12 w-12 text-slate-300 dark:text-slate-600 mb-3" />
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    {t('notifications.panel.empty')}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                    No new notifications
                  </p>
                </div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => handleNotificationClick(notif)}
                    className={`p-4 border-b border-slate-100 dark:border-slate-700/50 cursor-pointer ${
                      !notif.read_at 
                        ? 'bg-blue-50/50 dark:bg-blue-900/10 border-l-4 border-l-blue-500 dark:border-l-blue-400' 
                        : 'bg-white dark:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${!notif.read_at ? 'font-semibold text-slate-800 dark:text-slate-200' : 'font-medium text-slate-600 dark:text-slate-400'}`}>
                          {notif.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-500 mt-0.5 line-clamp-2">
                          {notif.message}
                        </p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-600 mt-1.5">
                          {formatDateTime(notif.created_at)}
                        </p>
                      </div>
                      
                      <div className="flex-shrink-0 flex gap-1">
                        {!notif.read_at && (
                          <button
                            onClick={(e) => { e.stopPropagation(); handleRead(notif.id); }}
                            className="p-1.5 rounded bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-800"
                            title="Mark as read"
                          >
                            <Check size={14} />
                          </button>
                        )}
                        <button
                          onClick={(e) => { e.stopPropagation(); setDeleteModal({ show: true, id: notif.id }); }}
                          className="p-1.5 rounded bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer - View All Button */}
            <div className="p-3 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
              <Link
                to="/notifications"
                className="flex items-center justify-center w-full py-2 text-sm font-medium text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
                onClick={() => setShow(false)}
              >
                {t('notifications.view_all')}
              </Link>
            </div>
          </div>
        </>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-full">
                <Trash2 className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                Delete Notification
              </h3>
            </div>
            
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              Are you sure you want to delete this notification? This action cannot be undone.
            </p>
            
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteModal({ show: false, id: null })}
                className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteModal.id)}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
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