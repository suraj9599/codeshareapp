
import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Copy, Check, ArrowLeft, Code2 } from "lucide-react";

import CodeEditor from "../components/CodeEditor";
import { getPublicSnippet } from "../services/api";
import { connectToSnippet } from "../services/collaboration";

export default function SharedSnippet() {
  const { shareId } = useParams();

  const [snippet, setSnippet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState("connecting");

  const collaborationRef = useRef(null);

  const isViewOnly = snippet?.shareMode === "VIEW_ONLY";

  // Resolve the original BASIC snippet ID for collaboration.
  const collaborationShareId =
    snippet?.parentShareId || snippet?.shareId || shareId;

  // Fetch snippet.
  useEffect(() => {
    let active = true;

    const fetchSnippet = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getPublicSnippet(shareId);

        if (active) {
          setSnippet(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load shared code.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchSnippet();

    return () => {
      active = false;
    };
  }, [shareId]);

  // Connect BASIC and VIEW_ONLY pages to the original BASIC topic.
  useEffect(() => {
    if (!snippet || !collaborationShareId) return;

    const connection = connectToSnippet(
      collaborationShareId,
      (message) => {
        setSnippet((current) => {
          if (!current) return current;

          if (
            current.code === message.code &&
            current.language === message.language
          ) {
            return current;
          }

          return {
            ...current,
            code: message.code,
            language: message.language,
          };
        });
      },
      setConnectionStatus
    );

    collaborationRef.current = connection;

    return () => {
      collaborationRef.current = null;
      connection.disconnect();
    };
  }, [collaborationShareId, snippet?.shareMode]);

  // Handle editor changes.
  const handleCodeChange = (newCode) => {
    // VIEW_ONLY users cannot edit or publish changes.
    if (isViewOnly) return;

    setSnippet((current) => {
      if (!current) return current;

      return {
        ...current,
        code: newCode,
      };
    });

    collaborationRef.current?.sendCodeChange(
      newCode,
      snippet?.language
    );
  };

  // Copy code.
  const handleCopy = async () => {
    if (!snippet) return;

    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  // Connection status display.
  const getConnectionStatus = () => {
    switch (connectionStatus) {
      case "connected":
        return {
          label: "Connected",
          color: "bg-green-500",
        };

      case "reconnecting":
        return {
          label: "Reconnecting...",
          color: "bg-yellow-500",
        };

      case "disconnected":
        return {
          label: "Disconnected",
          color: "bg-gray-500",
        };

      default:
        return {
          label: "Connecting...",
          color: "bg-blue-500",
        };
    }
  };

  if (loading) {
    return (
      <div className="flex h-dvh items-center justify-center bg-[#252623] text-white">
        <p className="text-gray-400">Loading shared code...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-dvh flex-col items-center justify-center bg-[#252623] px-4 text-center text-white">
        <Code2 size={48} className="mb-5 text-pink-400" />

        <h1 className="text-2xl font-semibold">
          Unable to load snippet
        </h1>

        <p className="mt-3 max-w-md text-sm text-gray-400">
          {error}
        </p>

        <Link
          to="/"
          className="mt-6 flex items-center gap-2 rounded-lg bg-pink-600 px-5 py-3 text-sm font-medium hover:bg-pink-500"
        >
          <ArrowLeft size={16} />
          Back to CodeShare
        </Link>
      </div>
    );
  }

  const status = getConnectionStatus();

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#252623] text-white">
      {/* Header */}
      <header className="flex min-h-16 items-center justify-between gap-4 border-b border-gray-700 bg-[#303640] px-5">
        <Link to="/" className="flex items-center gap-2">
          <Code2 size={23} className="text-pink-400" />
          <span className="text-lg font-bold">CodeShare</span>
        </Link>

        <div className="hidden text-sm text-gray-400 sm:block">
          Shared code snippet
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-2 rounded-lg bg-pink-600 px-4 py-2 text-sm font-semibold transition hover:bg-pink-500"
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? "Copied!" : "Copy Code"}
        </button>
      </header>

      {/* Snippet information and connection status */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-700 bg-[#2b2d29] px-5 py-3">
        <div>
          <h1 className="font-semibold">{snippet.title}</h1>

          <p className="mt-1 text-xs text-gray-400">
            Language: {snippet.language}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span
              className={`h-2 w-2 rounded-full ${status.color}`}
            />

            <span className="text-gray-300">
              {status.label}
            </span>
          </div>

          <span className="rounded-md border border-gray-600 px-3 py-1 text-xs text-gray-300">
            {isViewOnly ? "View only" : "Collaborative editing"}
          </span>
        </div>
      </div>

      {/* Code editor */}
      <main className="min-h-0 flex-1 overflow-hidden">
        <CodeEditor
          value={snippet.code}
          language={snippet.language}
          fontSize={15}
          lineWrapping={false}
          readOnly={isViewOnly}
          onChange={handleCodeChange}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-700 bg-[#303640] px-5 py-3 text-center text-xs text-gray-500">
        {isViewOnly
          ? "Shared with CodeShare · Anyone with this link can view and copy this code."
          : "Shared with CodeShare · Anyone with this link can edit this code."}
      </footer>
    </div>
  );
}
