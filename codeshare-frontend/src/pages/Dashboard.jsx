
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Code2,
  Plus,
  Copy,
  ExternalLink,
  Trash2,
  RefreshCw,
  Clock,
  FileCode2,
  LogOut,
  CalendarDays,
  Layers3,
  Search,
  X,
  Eye,
} from "lucide-react";

import { getMySnippets, deleteSnippet } from "../services/api";

const PAGE_SIZE = 6;

export default function Dashboard() {
  const navigate = useNavigate();

  const [snippets, setSnippets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState("ALL");
  const [sortOrder, setSortOrder] = useState("NEWEST");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const fetchSnippets = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await getMySnippets();
      setSnippets(Array.isArray(data) ? data : []);
      setVisibleCount(PAGE_SIZE);
    } catch (err) {
      setError(err.message || "Unable to load your snippets.");

      if (
        err.message?.toLowerCase().includes("unauthorized") ||
        err.message?.toLowerCase().includes("session")
      ) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchSnippets();
  }, [fetchSnippets]);

  // Reset pagination when search, filter, or sorting changes.
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchQuery, filterMode, sortOrder]);

  const handleCopy = async (shareUrl) => {
    if (!shareUrl) {
      alert("Share URL is unavailable.");
      return;
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      alert("Share link copied successfully!");
    } catch {
      alert("Unable to copy the link.");
    }
  };

  const handleDelete = async (snippet) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${snippet.title || "Untitled Snippet"}"?`
    );

    if (!confirmed) return;

    setDeletingId(snippet.shareId);
    setError("");

    try {
      await deleteSnippet(snippet.shareId);

      setSnippets((previous) =>
        previous.filter((item) => item.shareId !== snippet.shareId)
      );
    } catch (err) {
      setError(err.message || "Unable to delete snippet.");
    } finally {
      setDeletingId("");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getCodePreview = (code) => {
    if (!code || !code.trim()) return null;

    const lines = code.split(/\r?\n/);
    const preview = lines.slice(0, 6).join("\n");

    return {
      text: preview,
      hasMore: lines.length > 6,
    };
  };

  // Search and filter snippets.
  const filteredSnippets = snippets.filter((snippet) => {
    const query = searchQuery.trim().toLowerCase();

    const matchesSearch =
      (snippet.title || "Untitled Snippet").toLowerCase().includes(query) ||
      (snippet.language || "").toLowerCase().includes(query) ||
      (snippet.shareId || "").toLowerCase().includes(query);

    const matchesMode =
      filterMode === "ALL" || snippet.shareMode === filterMode;

    return matchesSearch && matchesMode;
  });

  // Sort the filtered snippets.
  const sortedSnippets = [...filteredSnippets].sort((a, b) => {
    switch (sortOrder) {
      case "OLDEST":
        return (
          new Date(a.createdAt || 0).getTime() -
          new Date(b.createdAt || 0).getTime()
        );

      case "TITLE":
        return (a.title || "Untitled Snippet").localeCompare(
          b.title || "Untitled Snippet"
        );

      case "NEWEST":
      default:
        return (
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
        );
    }
  });

  // Apply pagination after sorting.
  const visibleSnippets = sortedSnippets.slice(0, visibleCount);

  const basicCount = snippets.filter(
    (item) => item.shareMode !== "VIEW_ONLY"
  ).length;

  const viewOnlyCount = snippets.filter(
    (item) => item.shareMode === "VIEW_ONLY"
  ).length;

  const clearFilters = () => {
    setSearchQuery("");
    setFilterMode("ALL");
  };

  const handleLoadMore = () => {
    setVisibleCount((previous) =>
      Math.min(previous + PAGE_SIZE, sortedSnippets.length)
    );
  };

  return (
    <div className="h-dvh overflow-y-auto bg-[#202127] text-white">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#292c35]/95 shadow-lg backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 sm:px-8">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2.5"
          >
            <div className="rounded-xl bg-pink-500/10 p-2">
              <Code2 size={25} className="text-pink-400" />
            </div>

            <span className="text-xl font-bold tracking-tight sm:text-2xl">
              codeshare
            </span>
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-2 rounded-lg bg-pink-500 px-3 py-2.5 text-sm font-semibold transition hover:bg-pink-600 sm:px-4"
            >
              <Plus size={17} />
              <span>New Snippet</span>
            </button>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2.5 text-sm text-gray-300 transition hover:border-white/30 hover:bg-white/5"
            >
              <LogOut size={17} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-5 py-9 sm:px-8 sm:py-12">
        {/* Page heading */}
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-pink-400">
              <Layers3 size={16} />
              YOUR WORKSPACE
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              My Snippets
            </h1>

            <p className="mt-2 text-sm text-gray-400 sm:text-base">
              Manage and organize your shared code in one place.
            </p>
          </div>

          <button
            onClick={fetchSnippets}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-white/15 bg-[#292c35] px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-pink-400/50 hover:text-white disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            <span>{error}</span>

            <button
              onClick={fetchSnippets}
              className="font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Summary cards */}
        {!loading && !error && (
          <div className="dashboard-summary-grid mb-9">
            <div className="rounded-xl border border-white/10 bg-[#292c35] p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">
                  Total Snippets
                </span>
                <FileCode2 size={21} className="text-pink-400" />
              </div>

              <p className="mt-3 text-3xl font-bold">{snippets.length}</p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#292c35] p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Basic Links</span>
                <Code2 size={21} className="text-green-400" />
              </div>

              <p className="mt-3 text-3xl font-bold">{basicCount}</p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#292c35] p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">
                  View Only Links
                </span>
                <Layers3 size={21} className="text-blue-400" />
              </div>

              <p className="mt-3 text-3xl font-bold">{viewOnlyCount}</p>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-white/10 bg-[#292c35]">
            <RefreshCw
              size={30}
              className="mb-4 animate-spin text-pink-400"
            />

            <p className="text-sm text-gray-400">
              Loading your snippets...
            </p>
          </div>
        ) : snippets.length === 0 ? (
          /* Empty state */
          <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#292c35]/60 px-6 text-center">
            <div className="mb-5 rounded-2xl bg-pink-500/10 p-5">
              <FileCode2 size={42} className="text-pink-400" />
            </div>

            <h2 className="text-xl font-semibold">No snippets yet</h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-gray-400">
              Your saved snippets will appear here. Create your first snippet
              and start sharing code with other developers.
            </p>

            <button
              onClick={() => navigate("/")}
              className="mt-6 flex items-center gap-2 rounded-lg bg-pink-500 px-5 py-3 text-sm font-semibold transition hover:bg-pink-600"
            >
              <Plus size={18} />
              Create Your First Snippet
            </button>
          </div>
        ) : (
          <section>
            {/* Search, filter and sorting */}
            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-semibold">All Snippets</h2>

                <p className="mt-1 text-xs text-gray-400">
                  Showing {Math.min(visibleCount, sortedSnippets.length)} of{" "}
                  {sortedSnippets.length} matching snippets
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                {/* Search */}
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search snippets..."
                    className="w-full rounded-lg border border-white/10 bg-[#292c35] py-2.5 pl-10 pr-10 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-pink-400 sm:w-64"
                  />

                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                      aria-label="Clear search"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                {/* Filter */}
                <select
                  value={filterMode}
                  onChange={(e) => setFilterMode(e.target.value)}
                  className="rounded-lg border border-white/10 bg-[#292c35] px-4 py-2.5 text-sm text-gray-300 outline-none focus:border-pink-400"
                >
                  <option value="ALL">All Snippets</option>
                  <option value="BASIC">Basic</option>
                  <option value="VIEW_ONLY">View Only</option>
                </select>

                {/* Sort */}
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="rounded-lg border border-white/10 bg-[#292c35] px-4 py-2.5 text-sm text-gray-300 outline-none focus:border-pink-400"
                >
                  <option value="NEWEST">Newest First</option>
                  <option value="OLDEST">Oldest First</option>
                  <option value="TITLE">Title A–Z</option>
                </select>
              </div>
            </div>

            {/* Snippet cards */}
            {sortedSnippets.length > 0 ? (
              <>
                <div className="dashboard-snippets-grid">
                  {visibleSnippets.map((snippet) => {
                    const isViewOnly = snippet.shareMode === "VIEW_ONLY";
                    const preview = getCodePreview(snippet.code);

                    return (
                      <article
                        key={snippet.shareId}
                        className="group flex min-w-0 flex-col rounded-xl border border-white/10 bg-[#292c35] p-5 transition duration-200 hover:-translate-y-1 hover:border-pink-400/40 hover:shadow-xl hover:shadow-black/20"
                      >
                        {/* Card heading */}
                        <div className="mb-4 flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="rounded-lg bg-pink-500/10 p-2.5">
                              <Code2
                                size={21}
                                className="text-pink-400"
                              />
                            </div>

                            <div className="min-w-0">
                              <h3 className="truncate font-semibold text-white">
                                {snippet.title || "Untitled Snippet"}
                              </h3>

                              <p className="mt-1 text-xs capitalize text-gray-400">
                                {snippet.language || "plaintext"}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wide ${
                              isViewOnly
                                ? "bg-blue-500/10 text-blue-400"
                                : "bg-green-500/10 text-green-400"
                            }`}
                          >
                            {isViewOnly ? "VIEW ONLY" : "BASIC"}
                          </span>
                        </div>

                        {/* Code preview */}
                        <div className="mb-5 overflow-hidden rounded-lg border border-white/10 bg-[#191a20]">
                          <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
                            <div className="flex items-center gap-1.5">
                              <span className="h-2 w-2 rounded-full bg-red-400/80" />
                              <span className="h-2 w-2 rounded-full bg-yellow-400/80" />
                              <span className="h-2 w-2 rounded-full bg-green-400/80" />
                            </div>

                            <span className="text-[10px] uppercase tracking-wider text-gray-500">
                              {snippet.language || "plaintext"}
                            </span>
                          </div>

                          <div className="relative min-h-[132px] px-3 py-3">
                            {preview ? (
                              <>
                                <pre className="overflow-hidden whitespace-pre-wrap break-all font-mono text-xs leading-6 text-gray-300">
                                  {preview.text}
                                </pre>

                                {preview.hasMore && (
                                  <div className="mt-1 text-[10px] text-gray-500">
                                    More code...
                                  </div>
                                )}
                              </>
                            ) : (
                              <div className="flex min-h-[108px] flex-col items-center justify-center gap-2 text-gray-500">
                                <Eye size={18} />

                                <span className="text-xs">
                                  Code preview unavailable
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Dates */}
                        <div className="mb-5 space-y-3 border-t border-white/10 pt-4">
                          <div className="flex items-center gap-2 text-xs text-gray-400">
                            <CalendarDays size={14} className="shrink-0" />
                            <span>
                              Created {formatDate(snippet.createdAt)}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-xs text-gray-400">
                            <Clock size={14} className="shrink-0" />
                            <span>
                              Expires {formatDate(snippet.expiresAt)}
                            </span>
                          </div>
                        </div>

                        {/* Share ID */}
                        <div className="mb-5 rounded-lg border border-white/5 bg-[#202127] px-3 py-2.5">
                          <p className="truncate font-mono text-xs text-gray-400">
                            {snippet.shareId}
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="mt-auto grid grid-cols-3 gap-2">
                          <button
                            onClick={() =>
                              navigate(
                                `/s/${encodeURIComponent(snippet.shareId)}`
                              )
                            }
                            className="flex items-center justify-center gap-1.5 rounded-lg bg-pink-500 px-2 py-2.5 text-xs font-semibold text-white transition hover:bg-pink-600"
                          >
                            <ExternalLink size={14} />
                            Open
                          </button>

                          <button
                            onClick={() => handleCopy(snippet.shareUrl)}
                            className="flex items-center justify-center gap-1.5 rounded-lg border border-white/15 px-2 py-2.5 text-xs font-semibold text-gray-300 transition hover:border-white/30 hover:bg-white/5"
                          >
                            <Copy size={14} />
                            Copy
                          </button>

                          <button
                            onClick={() => handleDelete(snippet)}
                            disabled={deletingId === snippet.shareId}
                            className="flex items-center justify-center gap-1.5 rounded-lg border border-red-400/20 px-2 py-2.5 text-xs font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                          >
                            <Trash2 size={14} />
                            {deletingId === snippet.shareId
                              ? "Wait"
                              : "Delete"}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Load More */}
                {visibleCount < sortedSnippets.length && (
                  <div className="mt-8 flex justify-center">
                    <button
                      onClick={handleLoadMore}
                      className="flex items-center gap-2 rounded-lg border border-white/15 bg-[#292c35] px-6 py-3 text-sm font-semibold text-gray-300 transition hover:border-pink-400/50 hover:bg-white/5 hover:text-white"
                    >
                      <Plus size={17} />
                      Load More (
                      {Math.min(
                        PAGE_SIZE,
                        sortedSnippets.length - visibleCount
                      )}{" "}
                      more)
                    </button>
                  </div>
                )}
              </>
            ) : (
              /* No search results */
              <div className="rounded-xl border border-dashed border-white/15 bg-[#292c35] px-6 py-12 text-center">
                <Search
                  size={30}
                  className="mx-auto mb-3 text-gray-500"
                />

                <h3 className="font-semibold text-white">
                  No snippets found
                </h3>

                <p className="mt-2 text-sm text-gray-400">
                  Try another search term or change your filter.
                </p>

                <button
                  onClick={clearFilters}
                  className="mt-4 text-sm font-semibold text-pink-400 hover:text-pink-300"
                >
                  Clear filters
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="border-t border-white/5 py-6 text-center text-xs text-gray-500">
        CodeShare · Write, share and collaborate.
      </footer>
    </div>
  );
}
