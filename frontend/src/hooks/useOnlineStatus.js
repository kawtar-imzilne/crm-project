import { useEffect, useRef } from "react";
import api from "../services/api";

export default function useOnlineStatus() {
  const intervalRef = useRef(null);

  useEffect(() => {
    const sendHeartbeat = () => {
      api.post("/online/heartbeat").catch(() => {});
    };

    sendHeartbeat();
    intervalRef.current = setInterval(sendHeartbeat, 60000);

    const handleBeforeUnload = () => {
      api.post("/online/offline").catch(() => {});
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      clearInterval(intervalRef.current);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);
}
