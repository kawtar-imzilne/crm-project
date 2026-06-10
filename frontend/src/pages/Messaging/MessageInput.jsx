import { useState, useRef, useCallback } from "react";
import { useSettings } from "../../context/SettingsContext";
import { Send, Paperclip, X, File, Image, Video, Music } from "lucide-react";

const fileIcons = {
  image: <Image size={16} />,
  video: <Video size={16} />,
  audio: <Music size={16} />,
  document: <File size={16} />,
};

function classifyFile(mime) {
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("audio/")) return "audio";
  return "document";
}

export default function MessageInput({ onSend, disabled }) {
  const { t } = useSettings();
  const [text, setText] = useState("");
  const [files, setFiles] = useState([]);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      if (disabled) return;

      if (files.length > 0) {
        const formData = new FormData();
        if (text.trim()) {
          formData.append("message", text.trim());
        }
        files.forEach((file) => {
          formData.append("attachments[]", file);
        });
        onSend(formData);
        setText("");
        setFiles([]);
        return;
      }

      const trimmed = text.trim();
      if (!trimmed) return;
      onSend(trimmed);
      setText("");
      inputRef.current?.focus();
    },
    [text, files, onSend, disabled]
  );

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleFileSelect = (e) => {
    const selected = Array.from(e.target.files || []);
    setFiles((prev) => [...prev, ...selected]);
    e.target.value = "";
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="border-t border-gray-200 dark:border-slate-800 bg-gray-100/80 dark:bg-slate-900/80 dark:backdrop-blur-sm transition-colors duration-200">
      {files.length > 0 && (
        <div className="flex gap-2 p-3 pb-0 overflow-x-auto">
          {files.map((file, i) => {
            const type = classifyFile(file.type);
            const url = type === "image" ? URL.createObjectURL(file) : null;
            return (
              <div
                key={i}
                className="relative group shrink-0"
              >
                {type === "image" ? (
                  <img
                    src={url}
                    alt={file.name}
                    className="w-16 h-16 rounded-lg object-cover border border-gray-200 dark:border-slate-700"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 flex flex-col items-center justify-center text-gray-500 dark:text-slate-400">
                    {fileIcons[type] || <File size={16} />}
                    <span className="text-[8px] mt-1 truncate max-w-[56px] px-1">
                      {file.name.split(".").pop()}
                    </span>
                  </div>
                )}
                <button
                  onClick={() => removeFile(i)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={10} />
                </button>
              </div>
            );
          })}
        </div>
      )}
      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-2 p-4"
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.zip,.rar,.txt,.csv"
          onChange={handleFileSelect}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="p-2 rounded-lg text-gray-500 dark:text-slate-400 hover:text-gray-600 dark:hover:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-all duration-200"
          title={t('messaging.attach_files')}
        >
          <Paperclip size={18} />
        </button>
        <div className="flex-1 relative">
          <textarea
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('messaging.type_message')}
            rows={1}
            disabled={disabled}
            className="w-full resize-none bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-gray-800 dark:text-slate-200 text-sm placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent disabled:opacity-50"
            style={{ minHeight: "42px", maxHeight: "120px" }}
            onInput={(e) => {
              e.target.style.height = "auto";
              e.target.style.height =
                Math.min(e.target.scrollHeight, 120) + "px";
            }}
          />
        </div>
        <button
          type="submit"
          disabled={(!text.trim() && files.length === 0) || disabled}
          className="p-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
