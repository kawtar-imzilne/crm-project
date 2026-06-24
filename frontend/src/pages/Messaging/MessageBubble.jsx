import { useState } from "react";
import { useSettings } from "../../context/SettingsContext";
import {
  Check,
  CheckCheck,
  File,
  Image,
  Video,
  Music,
  Download,
  X,
} from "lucide-react";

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

const typeIcons = {
  image: <Image size={20} />,
  video: <Video size={20} />,
  audio: <Music size={20} />,
  document: <File size={20} />,
};

function AttachmentPreview({ att, onClose }) {
  const isImage = att.file_type === "image";
  const isVideo = att.file_type === "video";
  const isAudio = att.file_type === "audio";

  return (
    <div
      className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-all"
      >
        <X size={24} />
      </button>
      <div className="max-w-[90vw] max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
        {isImage && (
          <img
            src={att.url}
            alt={att.file_name}
            className="max-w-full max-h-[90vh] rounded-2xl object-contain"
          />
        )}
        {isVideo && (
          <video
            src={att.url}
            controls
            autoPlay
            className="max-w-full max-h-[90vh] rounded-2xl"
          />
        )}
        {isAudio && (
          <div className="bg-gray-100 dark:bg-slate-800 p-8 rounded-2xl text-center">
            <Music size={64} className="text-blue-400 mx-auto mb-4" />
            <p className="text-gray-900 dark:text-white text-sm mb-4">{att.file_name}</p>
            <audio src={att.url} controls className="w-80" />
          </div>
        )}
      </div>
    </div>
  );
}

function AttachmentThumb({ att }) {
  const [preview, setPreview] = useState(null);

  if (att.file_type === "image") {
    return (
      <>
        <button
          onClick={() => setPreview(att)}
          className="block rounded-lg overflow-hidden border border-gray-200 dark:border-slate-700/50 hover:opacity-90 transition-opacity"
        >
          <img
            src={att.url}
            alt={att.file_name}
            className="max-w-[200px] max-h-[200px] object-cover"
          />
        </button>
        {preview && (
          <AttachmentPreview
            att={preview}
            onClose={() => setPreview(null)}
          />
        )}
      </>
    );
  }

  if (att.file_type === "video") {
    return (
      <>
        <button
          onClick={() => setPreview(att)}
          className="block rounded-lg overflow-hidden border border-gray-200 dark:border-slate-700/50 relative group"
        >
          <video
            src={att.url}
            className="max-w-[200px] max-h-[200px] object-cover"
            preload="metadata"
          />
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Video size={32} className="text-white" />
          </div>
        </button>
        {preview && (
          <AttachmentPreview
            att={preview}
            onClose={() => setPreview(null)}
          />
        )}
      </>
    );
  }

  if (att.file_type === "audio") {
    return (
      <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-100/50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/50 max-w-[200px]">
        <Music size={16} className="text-blue-400 shrink-0" />
        <audio src={att.url} controls className="h-8 w-full" />
      </div>
    );
  }

  return (
    <a
      href={att.url}
      download={att.file_name}
      className="flex items-center gap-2 p-2 rounded-lg bg-gray-100/50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/50 hover:bg-gray-200 dark:hover:bg-slate-700/50 transition-all group max-w-[220px]"
    >
      <div className="w-8 h-8 rounded-lg bg-gray-200 dark:bg-slate-700 flex items-center justify-center text-gray-500 dark:text-slate-400 shrink-0">
        {typeIcons.document}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-800 dark:text-slate-200 truncate">{att.file_name}</p>
        <p className="text-[10px] text-gray-400 dark:text-slate-500">{att.size_formatted}</p>
      </div>
      <Download
        size={14}
        className="text-gray-400 dark:text-slate-500 group-hover:text-blue-400 shrink-0"
      />
    </a>
  );
}

export default function MessageBubble({ message, isOwn }) {
  const { t, formatTime } = useSettings();
  const timeStr = formatTime(message.sent_at || message.created_at);

  const statusIcon = () => {
    if (message.status === "read") {
      return <CheckCheck size={12} className="text-blue-400" title={t('messaging.read')} />;
    }
    if (message.status === "delivered") {
      return <CheckCheck size={12} className="text-gray-400 dark:text-slate-500" title={t('messaging.delivered')} />;
    }
    return <Check size={12} className="text-gray-400 dark:text-slate-500" title={t('messaging.sent')} />;
  };

  const bubbleContent = (
    <div>
      {message.attachments?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-1.5">
          {message.attachments.map((att) => (
            <AttachmentThumb key={att.id} att={att} />
          ))}
        </div>
      )}
      {message.message && (
        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
          {message.message}
        </p>
      )}
    </div>
  );

  if (isOwn) {
    return (
      <div className="flex justify-end mb-2.5">
        <div className="max-w-[75%]">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl rounded-br-sm px-4 py-2.5 shadow-lg shadow-blue-500/20">
            {bubbleContent}
          </div>
          <div className="flex items-center justify-end gap-1 mt-1 mr-1">
            <span className="text-[10px] text-gray-400 dark:text-slate-500">{timeStr}</span>
            {statusIcon()}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex mb-2.5">
      <div className="flex gap-2 max-w-[75%]">
        <div
          className={`w-8 h-8 rounded-full bg-gradient-to-br ${getAvatarColor(
            message.sender_id
          )} flex items-center justify-center text-white text-xs font-semibold shrink-0 mt-1`}
        >
          {getInitials(message.sender?.name)}
        </div>
        <div>
          <div className="bg-gray-100/80 dark:bg-slate-800/80 dark:backdrop-blur-sm border border-gray-200 dark:border-slate-700/50 text-gray-800 dark:text-slate-200 rounded-2xl rounded-bl-sm px-4 py-2.5">
            {bubbleContent}
          </div>
          <div className="flex items-center gap-1 mt-1 ml-1">
            <span className="text-[10px] text-gray-400 dark:text-slate-500">{timeStr}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
