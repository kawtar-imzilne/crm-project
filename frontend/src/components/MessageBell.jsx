import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { getUnreadCount } from "../services/messageService";

export default function MessageBell() {
  const [unread, setUnread] = useState(0);
  const intervalRef = useRef(null);
  const navigate = useNavigate();

  const fetchUnread = useCallback(async () => {
    try {
      const res = await getUnreadCount();
      setUnread(res.data.data?.unread_count || 0);
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    fetchUnread();
    intervalRef.current = setInterval(fetchUnread, 30000);
    return () => clearInterval(intervalRef.current);
  }, [fetchUnread]);

  return (
    <button
      onClick={() => navigate("/messaging")}
      className="relative p-2 rounded-lg text-gray-400 hover:text-sky-500 hover:bg-sky-50 dark:text-slate-400 dark:hover:text-sky-400 dark:hover:bg-sky-500/10 transition-all duration-200 group"
    >
      <MessageCircle className="h-4 w-4" />
      {unread > 0 && (
        <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-rose-500 rounded-full shadow-lg shadow-rose-500/30 ring-2 ring-white dark:ring-slate-900">
          {unread > 99 ? "99+" : unread}
        </span>
      )}
      <span className="absolute inset-0 rounded-lg group-hover:bg-sky-500/5 transition-all" />
    </button>
  );
}
