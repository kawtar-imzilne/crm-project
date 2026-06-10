import Echo from "laravel-echo";
import Pusher from "pusher-js";

window.Pusher = Pusher;

const isHttps = import.meta.env.VITE_REVERB_SCHEME === "https";
const appKey = import.meta.env.VITE_REVERB_APP_KEY;

// Stub Echo qui évite les crashs quand Reverb n'est pas configuré
const noopChannel = {
  listen: () => noopChannel,
  listenForWhisper: () => noopChannel,
  stopListening: () => noopChannel,
  whisper: () => noopChannel,
  here: () => noopChannel,
  joining: () => noopChannel,
  leaving: () => noopChannel,
  error: () => noopChannel,
  unsubscribe: () => noopChannel,
};

const stubEcho = {
  channel: () => noopChannel,
  private: () => noopChannel,
  join: () => noopChannel,
  leave: () => {},
  leaveChannel: () => {},
  connector: { pusher: null },
};

const echo = appKey
  ? new Echo({
      broadcaster: "pusher",
      key: appKey,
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
    })
  : stubEcho;

export default echo;
