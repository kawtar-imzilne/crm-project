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
      className="relative p-2 rounded-lg"
    >
      <MessageCircle className="h-5 w-5 text-slate-600 dark:text-slate-300" />
      {unread > 0 && (
        <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[20px] h-[20px] px-1.5 text-[10px] font-bold text-white bg-red-500 rounded-full ring-2 ring-white dark:ring-slate-800">
          {unread > 99 ? "99+" : unread}
        </span>
      )}
    </button>
  );
}