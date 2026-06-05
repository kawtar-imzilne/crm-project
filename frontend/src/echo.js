import Echo from "laravel-echo";
import Pusher from "pusher-js";

window.Pusher = Pusher;

const isHttps = import.meta.env.VITE_REVERB_SCHEME === "https";

const echo = new Echo({
  broadcaster: "pusher",
  key: import.meta.env.VITE_REVERB_APP_KEY || "9crmluxpurmessagingkey",
  cluster: import.meta.env.VITE_REVERB_APP_CLUSTER || "mt1",
  wsHost: import.meta.env.VITE_REVERB_HOST || window.location.hostname,
  wsPort: Number(import.meta.env.VITE_REVERB_PORT || 8080),
  wssPort: Number(import.meta.env.VITE_REVERB_PORT || 8080),
  forceTLS: isHttps,
  encrypted: isHttps,
  disableStats: true,
  enabledTransports: isHttps ? ["wss"] : ["ws"],
  disabledTransports: ["sockjs", "xhr_polling", "xhr_streaming", "jsonp"],
  authEndpoint: "/broadcasting/auth",
  auth: {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  },
});

export default echo;
