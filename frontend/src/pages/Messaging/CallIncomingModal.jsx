import { useSettings } from "../../context/SettingsContext";
import { Phone, PhoneOff, Video } from "lucide-react";

const avatarColors = [
  "from-blue-600 to-indigo-600",
  "from-emerald-500 to-teal-600",
  "from-purple-500 to-pink-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-red-600",
  "from-cyan-500 to-blue-600",
];

function getAvatarColor(id) {
  return avatarColors[id % avatarColors.length];
}

function getInitials(name) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function CallIncomingModal({
  incomingCall,
  onAccept,
  onReject,
}) {
  const { t } = useSettings();
  if (!incomingCall) return null;

  return (
    <div className="fixed inset-0 bg-black/60 dark:bg-slate-900/60 backdrop-blur-xl flex items-center justify-center z-[100]">
      <div className="bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-3xl shadow-2xl p-8 w-full max-w-sm text-center transition-colors duration-300">
        <div
          className={`w-24 h-24 rounded-full bg-gradient-to-br ${getAvatarColor(
            incomingCall.callerId
          )} flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4`}
        >
          {getInitials(incomingCall.callerName)}
        </div>

        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
          {incomingCall.callerName}
        </h2>
        <p className="text-gray-500 dark:text-slate-400 text-sm mb-8">
          {incomingCall.callType === "video"
            ? t('messaging.call_incoming_video')
            : t('messaging.call_incoming_audio')}
        </p>

        <div className="flex items-center justify-center gap-6">
          <button
            onClick={onReject}
            className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 flex items-center justify-center transition-all hover:scale-105 shadow-lg shadow-red-600/30"
          >
            <PhoneOff size={24} className="text-white" />
          </button>

          <button
            onClick={onAccept}
            className="w-16 h-16 rounded-full bg-emerald-600 hover:bg-emerald-500 flex items-center justify-center transition-all hover:scale-105 shadow-lg shadow-emerald-600/30"
          >
            {incomingCall.callType === "video" ? (
              <Video size={24} className="text-white" />
            ) : (
              <Phone size={24} className="text-white" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
