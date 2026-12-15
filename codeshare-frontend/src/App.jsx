
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, Copy, Info } from "lucide-react";

import CodeEditor from "./components/CodeEditor";
import TopBar from "./components/TopBar";
import SettingsPanel from "./components/SettingsPanel";
import RightToolbar from "./components/RightToolbar";

import { createSnippet, getCurrentUser } from "./services/api";

const getFileExtension = (language) => {
  const extensions = {
    javascript: "js",
    typescript: "ts",
    python: "py",
    java: "java",
    html: "html",
    css: "css",
    json: "json",
    markdown: "md",
    xml: "xml",
    plaintext: "txt",
  };

  return extensions[language] || "txt";
};

export default function App() {
  const navigate = useNavigate();

  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");

  const [fontSize, setFontSize] = useState(15);
  const [lineWrapping, setLineWrapping] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);

  const [shareMode, setShareMode] = useState("BASIC");
  const [shareUrl, setShareUrl] = useState("");
  const [shareExpiresAt, setShareExpiresAt] = useState("");
  const [shareLoading, setShareLoading] = useState(false);
  const [shareError, setShareError] = useState("");

  // Keep track of the original BASIC snippet.
  const [basicShareId, setBasicShareId] = useState("");
  const [basicShareUrl, setBasicShareUrl] = useState("");
  const [basicShareExpiresAt, setBasicShareExpiresAt] = useState("");

  const [toast, setToast] = useState("");

  const [isLoggedIn, setIsLoggedIn] = useState(
    () => Boolean(localStorage.getItem("token"))
  );

  const [authLoading, setAuthLoading] = useState(
    () => Boolean(localStorage.getItem("token"))
  );

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  // Display notifications.
  const showToast = (message) => {
    setToast(message);
  };

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  // Validate the saved JWT when the application loads.
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setIsLoggedIn(false);
      setUser(null);
      setAuthLoading(false);
      return;
    }

    let isActive = true;

    const validateSession = async () => {
      try {
        const currentUser = await getCurrentUser();

        if (!isActive) return;

        const userData = {
          id: currentUser.id,
          username: currentUser.username,
          email: currentUser.email,
        };

        localStorage.setItem("user", JSON.stringify(userData));

        setUser(userData);
        setIsLoggedIn(true);
      } catch (error) {
        if (!isActive) return;

        console.error("Session validation failed:", error);

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setUser(null);
        setIsLoggedIn(false);
        setShareMode("BASIC");
      } finally {
        if (isActive) {
          setAuthLoading(false);
        }
      }
    };

    validateSession();

    return () => {
      isActive = false;
    };
  }, []);

  // Invalidate all existing links when code or language changes.
  useEffect(() => {
    setShareUrl("");
    setShareExpiresAt("");
    setShareError("");

    setBasicShareId("");
    setBasicShareUrl("");
    setBasicShareExpiresAt("");
  }, [code, language]);

  // Save placeholder.
  const handleSave = () => {
    if (!code.trim()) {
      showToast("Please write some code first.");
      return;
    }

    showToast("Save functionality will be connected later.");
  };

  // Create a share link.
  const handleShare = async () => {
    if (authLoading) {
      showToast("Please wait while your session is being verified.");
      return;
    }

    if (!code.trim()) {
      showToast("Please write some code first.");
      return;
    }

    if (shareMode === "VIEW_ONLY" && !isLoggedIn) {
      showToast("Please log in to create a View Only link.");
      return;
    }

    setShareOpen(true);

    if (shareUrl || shareLoading) {
      return;
    }

    setShareLoading(true);
    setShareError("");

    try {
      let parentShareId = basicShareId;

      let currentBasicUrl = basicShareUrl;
      let currentBasicExpiresAt = basicShareExpiresAt;

      // Create the original BASIC snippet if it does not exist.
      if (!parentShareId) {
        const basicResponse = await createSnippet({
          title: "Untitled Snippet",
          code,
          language,
          shareMode: "BASIC",
        });

        parentShareId = basicResponse.shareId;
        currentBasicUrl = basicResponse.shareUrl;
        currentBasicExpiresAt = basicResponse.expiresAt || "";

        setBasicShareId(parentShareId);
        setBasicShareUrl(currentBasicUrl);
        setBasicShareExpiresAt(currentBasicExpiresAt);
      }

      // If BASIC mode is selected, use the original BASIC link.
      if (shareMode === "BASIC") {
        setShareUrl(currentBasicUrl);
        setShareExpiresAt(currentBasicExpiresAt);

        showToast("BASIC share link generated successfully!");
        return;
      }

      // Create a VIEW_ONLY link linked to the original BASIC snippet.
      const viewOnlyResponse = await createSnippet({
        title: "Untitled Snippet",
        code,
        language,
        shareMode: "VIEW_ONLY",
        parentShareId,
      });

      setShareUrl(viewOnlyResponse.shareUrl);
      setShareExpiresAt(viewOnlyResponse.expiresAt || "");

      showToast("VIEW_ONLY share link generated successfully!");
    } catch (error) {
      console.error("Snippet creation failed:", error);

      setShareError(
        error.message || "Unable to generate share link. Please try again."
      );
    } finally {
      setShareLoading(false);
    }
  };

  // Copy the generated share URL.
  const handleCopy = async () => {
    if (!shareUrl) return;

    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Share URL copied successfully!");
    } catch (error) {
      console.error("Clipboard error:", error);
      showToast("Unable to copy URL. Please copy it manually.");
    }
  };

  // Download code.
  const handleDownload = () => {
    const extension = getFileExtension(language);

    const blob = new Blob([code], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `codeshare.${extension}`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    showToast("Code downloaded successfully!");
  };

  // Create a new editor.
  const handleNew = () => {
    if (
      code.trim() &&
      !window.confirm("Are you sure? Your current code will be cleared.")
    ) {
      return;
    }

    setCode("");
    setLanguage("javascript");

    setShareUrl("");
    setShareExpiresAt("");
    setShareError("");

    setBasicShareId("");
    setBasicShareUrl("");
    setBasicShareExpiresAt("");

    setShareMode("BASIC");

    showToast("New code editor created!");
  };

  // Login.
  const handleLogin = () => {
    navigate("/login");
  };

  // Logout.
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setIsLoggedIn(false);
    setUser(null);

    setShareMode("BASIC");

    // Restore the original BASIC link if it exists.
    setShareUrl(basicShareUrl);
    setShareExpiresAt(basicShareExpiresAt);
    setShareError("");

    showToast("Logged out successfully.");
  };

  // Change sharing mode.
  const handleShareModeChange = (newMode) => {
    setShareMode(newMode);
    setShareError("");

    if (newMode === "BASIC") {
      // Reuse the original BASIC link.
      setShareUrl(basicShareUrl);
      setShareExpiresAt(basicShareExpiresAt);
    } else {
      // A new VIEW_ONLY link will be generated.
      setShareUrl("");
      setShareExpiresAt("");
    }
  };

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#252623]">
      <TopBar
        onSave={handleSave}
        onShare={handleShare}
        onLogin={handleLogin}
        onLogout={handleLogout}
        isLoggedIn={isLoggedIn}
        user={user}
        language={language}
        setLanguage={setLanguage}
      />

      <main className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Main code editor */}
        <section className="min-w-0 flex-1 overflow-hidden">
          <CodeEditor
            value={code}
            onChange={setCode}
            language={language}
            fontSize={fontSize}
            lineWrapping={lineWrapping}
          />
        </section>

        {/* Right toolbar */}
        <RightToolbar
          onSettings={() => setSettingsOpen(true)}
          onDownload={handleDownload}
          onNew={handleNew}
          onInfo={() => setInfoOpen(true)}
        />

        {/* Editor settings */}
        {settingsOpen && (
          <SettingsPanel
            onClose={() => setSettingsOpen(false)}
            fontSize={fontSize}
            setFontSize={setFontSize}
            lineWrapping={lineWrapping}
            setLineWrapping={setLineWrapping}
          />
        )}

        {/* Share dialog */}
        {shareOpen && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-lg rounded-xl border border-gray-700 bg-[#303640] p-6 text-white shadow-2xl">
              {/* Header */}
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-semibold">
                  Share Code
                </h2>

                <button
                  onClick={() => setShareOpen(false)}
                  className="rounded-md p-2 text-gray-400 hover:bg-gray-700 hover:text-white"
                  aria-label="Close"
                >
                  <X size={21} />
                </button>
              </div>

              <p className="mb-5 text-sm leading-6 text-gray-300">
                {shareMode === "VIEW_ONLY"
                  ? "Anyone with this URL can view and copy your code, but cannot edit it."
                  : "Anyone with this URL can view, edit and copy your code until the link expires."}
              </p>

              {/* Share URL */}
              <label className="mb-2 block text-sm font-medium text-gray-200">
                Share this URL
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={
                    shareLoading
                      ? "Generating share URL..."
                      : shareUrl || "Share URL will appear here"
                  }
                  className="min-w-0 flex-1 rounded-lg border border-gray-600 bg-[#252a32] px-3 py-3 text-sm text-gray-300 outline-none"
                  onFocus={(e) => e.target.select()}
                />

                <button
                  onClick={handleCopy}
                  disabled={!shareUrl || shareLoading}
                  className="flex items-center gap-2 rounded-lg bg-[#ed376e] px-4 text-sm font-semibold transition hover:bg-pink-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Copy size={16} />
                  Copy
                </button>
              </div>

              {!shareUrl && !shareLoading && (
                <button
                  onClick={handleShare}
                  className="mt-3 w-full rounded-lg bg-[#ed376e] px-4 py-3 text-sm font-semibold text-white transition hover:bg-pink-600"
                >
                  Generate Share Link
                </button>
              )}

              {shareExpiresAt && (
                <p className="mt-3 text-xs text-gray-400">
                  Link expires on{" "}
                  <span className="font-medium text-gray-200">
                    {new Date(shareExpiresAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </p>
              )}

              {/* Loading */}
              {shareLoading && (
                <p className="mt-3 text-sm text-pink-400">
                  Creating your share link...
                </p>
              )}

              {/* API error */}
              {shareError && (
                <div className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 p-3">
                  <p className="text-sm text-red-300">
                    {shareError}
                  </p>

                  <button
                    onClick={handleShare}
                    className="mt-2 text-sm font-semibold text-pink-400 hover:text-pink-300"
                  >
                    Try again
                  </button>
                </div>
              )}

              {/* View only */}
              <div className="mt-6 rounded-lg border border-gray-600 p-4">
                <div className="flex items-center gap-3">
                  <input
                    id="view-only"
                    type="checkbox"
                    checked={shareMode === "VIEW_ONLY"}
                    disabled={!isLoggedIn}
                    onChange={(e) => {
                      const newMode = e.target.checked
                        ? "VIEW_ONLY"
                        : "BASIC";

                      handleShareModeChange(newMode);
                    }}
                    className="h-4 w-4 accent-pink-500 disabled:cursor-not-allowed"
                  />

                  <label
                    htmlFor="view-only"
                    className="cursor-pointer font-medium"
                  >
                    View only
                  </label>

                  {!isLoggedIn && (
                    <span className="ml-auto text-xs text-pink-400">
                      Login required
                    </span>
                  )}
                </div>

                <p className="mt-2 text-sm leading-5 text-gray-400">
                  Advanced sharing permissions are available to registered
                  users.
                </p>

                {!isLoggedIn && (
                  <button
                    onClick={() => {
                      setShareOpen(false);
                      handleLogin();
                    }}
                    className="mt-3 text-sm font-medium text-pink-400 hover:text-pink-300"
                  >
                    Log in to enable this option
                  </button>
                )}
              </div>

              {/* Close */}
              <div className="mt-6 flex flex-wrap justify-between gap-3">
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-2 rounded-lg border border-gray-500 px-4 py-2.5 text-sm font-medium text-gray-200 transition hover:bg-gray-700"
                >
                  Download Code
                </button>

                <button
                  onClick={() => setShareOpen(false)}
                  className="rounded-lg border border-gray-500 px-6 py-2.5 text-sm font-medium text-gray-200 transition hover:bg-gray-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Information dialog */}
        {infoOpen && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-sm rounded-xl border border-gray-700 bg-[#303640] p-6 text-white shadow-2xl">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold">
                  About CodeShare
                </h2>

                <button
                  onClick={() => setInfoOpen(false)}
                  aria-label="Close information"
                  className="rounded-md p-2 hover:bg-gray-700"
                >
                  <X size={20} />
                </button>
              </div>

              <Info size={32} className="mb-4 text-pink-400" />

              <p className="text-sm leading-6 text-gray-300">
                CodeShare is a simple online code-sharing platform.
                Write, save and share code with other developers.
              </p>

              <p className="mt-4 text-xs text-gray-500">
                Built with React, Vite, Tailwind CSS and CodeMirror 6.
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Notifications */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-gray-600 bg-[#303640] px-5 py-3 text-sm text-white shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
