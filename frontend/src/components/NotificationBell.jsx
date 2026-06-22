import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Check, Trash2 } from 'lucide-react';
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
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [show, setShow] = useState(false);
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
            <span>Notifications</span>
            <button onClick={handleMarkAllRead} className="text-xs text-blue-600 hover:underline">
              Tout marquer lu
            </button>
          </div>
          {notifications.length === 0 ? (
            <div className="p-4 text-center text-gray-500">Aucune notification</div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => handleNotificationClick(notif)}
                className={`p-3 border-b hover:bg-gray-50 cursor-pointer ${!notif.read_at ? 'bg-blue-50' : ''}`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{notif.title}</p>
                    <p className="text-xs text-gray-600">{notif.message}</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(notif.created_at).toLocaleString()}</p>
                  </div>
                  <div className="flex gap-1">
                    {!notif.read_at && (
                      <button onClick={(e) => { e.stopPropagation(); handleRead(notif.id); }} className="p-1 text-green-600 hover:bg-green-50 rounded">
                        <Check size={14} />
                      </button>
                    )}
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(notif.id); }} className="p-1 text-red-600 hover:bg-red-50 rounded">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
          <div className="px-3 py-2 text-sm text-blue-600 border-t">
            <Link to="/notifications">Voir toutes les notifications</Link>
          </div>
        </div>
      )}
    </div>
  );
}
