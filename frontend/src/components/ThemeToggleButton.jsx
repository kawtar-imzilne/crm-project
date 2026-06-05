import { Moon, Sun } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";

export default function ThemeToggleButton({ className = "" }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`flex items-center justify-center p-2 rounded-lg border transition-all duration-300 ${isDark ? "bg-slate-700/90 border-slate-600 text-slate-100 hover:bg-slate-600" : "bg-slate-100/90 border-slate-300 text-slate-700 hover:bg-slate-200"} ${className}`}
      aria-label="Changer le thème"
      title="Changer le thème"
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
