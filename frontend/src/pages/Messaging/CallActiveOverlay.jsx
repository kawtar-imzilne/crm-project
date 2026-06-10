import { useRef, useEffect } from "react";
import { useSettings } from "../../context/SettingsContext";
import {
  PhoneOff,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Phone,
} from "lucide-react";

export default function CallActiveOverlay({
  callState,
  isMuted,
  isVideoOff,
  localStream,
  remoteStream,
  onEndCall,
  onToggleMute,
  onToggleVideo,
  calleeName,
}) {
  const { t } = useSettings();
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  const isConnecting = callState === "calling" || callState === "ringing";

  return (
    <div className="fixed inset-0 bg-gray-900 dark:bg-black z-[100] flex flex-col">
      {/* Remote video (full background) */}
      {remoteStream ? (
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950">
          <div className="text-center">
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white text-4xl font-bold mx-auto mb-4">
              {calleeName
                ?.split(" ")
                .map((w) => w[0])
                .join("")
                .toUpperCase()
                .slice(0, 2) || "?"}
            </div>
            <p className="text-white text-xl font-semibold mb-1">
              {calleeName || "..."}
            </p>
            <p className="text-slate-400 text-sm">
              {callState === "calling"
                ? t('messaging.call_calling')
                : callState === "ringing"
                ? t('messaging.call_ringing')
                : t('messaging.call_connecting')}
            </p>
          </div>
        </div>
      )}

      {/* Local video (picture-in-picture) */}
      {localStream && (
        <div className="absolute top-4 right-4 w-36 h-48 rounded-2xl overflow-hidden border-2 border-slate-700 shadow-xl z-10">
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* State label */}
      {isConnecting && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 bg-slate-900/80 backdrop-blur-sm px-4 py-2 rounded-full">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-slate-300 text-sm">
            {callState === "calling"
              ? t('messaging.call_calling')
              : t('messaging.call_ringing')}
          </span>
        </div>
      )}

      {/* Controls */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex items-center gap-6">
        <button
          onClick={onToggleMute}
          className={`w-14 h-14 rounded-full flex items-center justify-center transition-all hover:scale-105 ${
            isMuted
              ? "bg-red-600 text-white shadow-lg shadow-red-600/30"
              : "bg-slate-800 text-slate-300 hover:bg-slate-700"
          }`}
        >
          {isMuted ? <MicOff size={22} /> : <Mic size={22} />}
        </button>

        {remoteStream && (
          <button
            onClick={onToggleVideo}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all hover:scale-105 ${
              isVideoOff
                ? "bg-red-600 text-white shadow-lg shadow-red-600/30"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            {isVideoOff ? <VideoOff size={22} /> : <Video size={22} />}
          </button>
        )}

        <button
          onClick={onEndCall}
          className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 flex items-center justify-center transition-all hover:scale-105 shadow-lg shadow-red-600/30"
        >
          <PhoneOff size={26} className="text-white" />
        </button>
      </div>

      {/* Connecting spinner/caller info */}
      {isConnecting && !remoteStream && (
        <div className="absolute bottom-32 left-1/2 -translate-x-1/2 z-10">
          <div className="w-16 h-16 rounded-full border-4 border-slate-700 border-t-emerald-500 animate-spin" />
        </div>
      )}
    </div>
  );
}
