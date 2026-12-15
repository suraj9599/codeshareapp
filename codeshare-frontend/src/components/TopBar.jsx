
import {
  Code2,
  Users,
  LogIn,
  LogOut,
  Save,
  LayoutDashboard,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

export default function TopBar({
  onSave,
  onShare,
  onLogin,
  onLogout,
  isLoggedIn,
  user,
  language,
  setLanguage,
}) {
  const navigate = useNavigate();

  const languages = [
    ["plaintext", "Plain Text"],
    ["javascript", "JavaScript"],
    ["typescript", "TypeScript"],
    ["python", "Python"],
    ["java", "Java"],
    ["html", "HTML"],
    ["css", "CSS"],
    ["json", "JSON"],
    ["markdown", "Markdown"],
    ["xml", "XML"],
  ];

  return (
    <header className="z-20 flex h-16 shrink-0 items-center justify-between border-b border-[#45464b] bg-[#303640] px-5 text-white shadow-lg">
      <button
        onClick={() => navigate("/")}
        className="flex items-center gap-2"
      >
        <Code2 size={29} className="text-[#f04b83]" />
        <span className="text-2xl font-bold tracking-tight">
          codeshare
        </span>
      </button>

      <div className="flex items-center gap-3">
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="hidden max-w-36 cursor-pointer rounded-md border border-[#626873] bg-[#303640] px-2 py-2 text-sm text-gray-200 outline-none hover:bg-[#414854] sm:block"
          aria-label="Select programming language"
        >
          {languages.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <span className="hidden whitespace-nowrap text-sm text-gray-200 lg:block">
          Expires in 24 hours
        </span>

        <button
          onClick={onSave}
          className="flex items-center gap-2 rounded-md bg-[#ed376e] px-4 py-2.5 text-sm font-semibold transition hover:bg-[#d92760]"
        >
          <Save size={17} />
          <span className="hidden sm:inline">Save Codeshare</span>
        </button>

        <button
          onClick={onShare}
          className="flex items-center gap-2 rounded-md border border-gray-400 px-4 py-2.5 text-sm transition hover:bg-[#414854]"
        >
          <Users size={18} />
          Share
        </button>

        {isLoggedIn ? (
          <>
            <button
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-2 rounded-md border border-gray-400 px-3 py-2.5 text-sm transition hover:bg-[#414854]"
            >
              <LayoutDashboard size={17} />
              <span className="hidden md:inline">My Snippets</span>
            </button>

            <span className="hidden max-w-32 truncate text-sm font-medium text-gray-200 sm:block">
              {user?.username || "Account"}
            </span>

            <button
              onClick={onLogout}
              className="flex items-center gap-2 rounded-md border border-gray-400 px-3 py-2.5 text-sm transition hover:bg-[#414854]"
            >
              <LogOut size={17} />
              <span className="hidden md:inline">Log Out</span>
            </button>
          </>
        ) : (
          <button
            onClick={() => {
              onLogin?.();
              navigate("/login");
            }}
            className="flex items-center gap-2 rounded-md border border-gray-400 px-4 py-2.5 text-sm transition hover:bg-[#414854]"
          >
            <LogIn size={17} />
            Log In
          </button>
        )}
      </div>
    </header>
  );
}
