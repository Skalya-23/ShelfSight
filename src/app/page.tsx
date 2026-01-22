"use client";

import { useEffect, useMemo, useState } from "react";
import VoiceInput from "@/components/VoiceInput";
import UploadPanel from "@/components/UploadPanel";
import ResultsPanel from "@/components/ResultsPanel";
import { speak } from "@/lib/tts";
import { describeLocation } from "@/lib/location";

export default function Home() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<any | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [speechOn, setSpeechOn] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  // ✅ NEW: track original image dimensions (naturalWidth/Height)
  const [imgSize, setImgSize] = useState<{ w: number; h: number } | null>(null);

  // ✅ NEW: compute location guidance (best box + img size)
  const locationText = useMemo(() => {
    if (!result?.found) return "";
    const best = result?.matches?.[0];
    if (!best || !imgSize) return "";
    const loc = describeLocation(best, imgSize.w, imgSize.h);

    // Example: "middle left, shelf area 2"
    return `${loc.phrase}, ${loc.shelf}`;

  }, [result, imgSize]);

  // Your base announcement
  const announcement = useMemo(() => {
    if (!result || result.error) return "";
    const brand = (query || result.query || "that brand").trim();
    if (result.found) return `Yes. I can see ${brand} in front of you.`;
    return `No. I cannot find ${brand} in front of you.`;
  }, [result, query]);

  // ✅ NEW: include location in the spoken announcement when found
  const fullAnnouncement = useMemo(() => {
    if (!announcement) return "";
    if (!result?.found) return announcement;

    const brand = (query || result.query || "that brand").trim();
    const count = result?.matchCount ?? result?.matches?.length ?? 1;
    const many = count > 1 ? `I found ${count} of them.` : `I found one.`;

    if (locationText) {
      return `Yes. I can see ${brand}. It is ${locationText}. ${many}`;
    }
    return `${announcement} ${many}`;
  }, [announcement, locationText, result, query]);

  // Speak automatically when results change
  useEffect(() => {
    if (!speechOn) return;
    if (!fullAnnouncement) return;
    speak(fullAnnouncement, { rate: 1 });
  }, [fullAnnouncement, speechOn]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 text-zinc-100">
      {/* Enhanced animated background */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(16,185,129,0.15),transparent_50%)] animate-pulse"
          style={{ animationDuration: "4s" }}
        />
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.12),transparent_50%)] animate-pulse"
          style={{ animationDuration: "5s", animationDelay: "1s" }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.05),transparent_70%)]" />
      </div>

      {/* Top bar with glassmorphism */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-zinc-950/80 backdrop-blur-xl shadow-lg shadow-black/20">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
          <div className="flex items-center gap-4">
            <div className="relative grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 ring-1 ring-emerald-500/30 shadow-lg shadow-emerald-500/10">
              <span className="text-2xl">👁️</span>
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-transparent blur-md" />
            </div>
            <div>
              <div className="text-lg font-bold tracking-tight bg-gradient-to-r from-emerald-200 to-emerald-400 bg-clip-text text-transparent">
                ShelfSight
              </div>
              <div className="text-xs text-zinc-400">AI-Powered Accessibility Vision</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSpeechOn(v => !v)}
              className={`group relative overflow-hidden rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-300 active:scale-95
                ${speechOn
                  ? "bg-gradient-to-r from-emerald-500/20 to-emerald-600/20 text-emerald-100 ring-1 ring-emerald-500/40 hover:ring-emerald-500/60 shadow-lg shadow-emerald-500/10"
                  : "bg-zinc-900/80 text-zinc-300 ring-1 ring-zinc-800 hover:bg-zinc-800/80 hover:ring-zinc-700"}
              `}
              aria-pressed={speechOn}
            >
              <span className="relative z-10 flex items-center gap-2">
                {speechOn ? "🔊 Speaker On" : "🔇 Speaker Off"}
              </span>
            </button>

            <button
              onClick={() => fullAnnouncement && speak(fullAnnouncement)}
              disabled={!fullAnnouncement || !speechOn}
              className="group rounded-xl bg-zinc-900/80 px-4 py-2.5 text-sm font-semibold text-zinc-100 ring-1 ring-zinc-800 transition-all duration-300 hover:bg-zinc-800/80 hover:ring-zinc-700 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg"
            >
              <span className="flex items-center gap-2">🔄 Replay</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10 lg:px-8 lg:py-16">
        {/* Hero section with enhanced typography */}
        <section className="mb-12">
          <div className="relative">
            <h1 className="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
              Speak a brand. Upload a shelf photo.{" "}
              <span
                className="bg-gradient-to-r from-emerald-300 via-emerald-200 to-emerald-400 bg-clip-text text-transparent animate-pulse"
                style={{ animationDuration: "3s" }}
              >
                We'll tell you if it's there.
              </span>
            </h1>
            <div className="absolute -inset-4 bg-gradient-to-r from-emerald-500/10 to-transparent blur-3xl -z-10" />
          </div>

          <p className="mt-6 max-w-3xl text-lg text-zinc-300 leading-relaxed">
            Designed for accessibility: the app announces results with voice feedback and provides visual guidance
            to help you locate products on shelves instantly.
          </p>

          {/* Enhanced status bar with animations */}
          <div className="mt-8 grid gap-4 rounded-2xl border border-white/5 bg-gradient-to-br from-zinc-900/60 to-zinc-900/40 p-6 backdrop-blur-sm shadow-2xl md:grid-cols-3">
            <StatusChip label="Mode" value="Image Detection" icon="🖼️" />
            <StatusChip
              label="Query"
              value={query?.trim() ? query.trim() : "Not set"}
              icon="🔍"
              highlight={!!query?.trim()}
            />
            <StatusChip
              label="Result"
              value={
                result?.error
                  ? "Error"
                  : result
                    ? result.found
                      ? "✓ Detected"
                      : "Not found"
                    : "Pending"
              }
              tone={result?.error ? "bad" : result ? (result.found ? "good" : "neutral") : "neutral"}
              icon={result?.found ? "✓" : result?.error ? "⚠️" : "⏳"}
            />
          </div>
        </section>

        {/* Main content layout */}
        <section className="grid gap-8 lg:grid-cols-[480px_1fr]">
          {/* Left column: controls */}
          <div className="space-y-6">
            <Card title="1️⃣ Say what you want" subtitle="Use your voice or type a brand name to search" glowColor="emerald">
              <VoiceInput value={query} onChange={setQuery} />
            </Card>

            <Card title="2️⃣ Upload shelf photo" subtitle="We'll analyze the image and announce results" glowColor="indigo">
              <UploadPanel
                query={query}
                onResult={(r) => {
                  setResult(r);
                  setIsProcessing(false);
                }}
                onImageSelected={(_, url) => {
                  setImageUrl(url);
                  setResult(null);
                  setIsProcessing(true);

                  // ✅ NEW: load natural image size for location guidance
                  if (url) {
                    const img = new Image();
                    img.onload = () => setImgSize({ w: img.naturalWidth, h: img.naturalHeight });
                    img.src = url;
                  } else {
                    setImgSize(null);
                  }
                }}
              />
            </Card>

            <Card title="📢 Voice Announcement" subtitle="What you'll hear when results are ready" glowColor="purple">
              <div className="rounded-2xl border border-white/5 bg-gradient-to-br from-zinc-950/80 to-zinc-900/80 p-5 backdrop-blur-sm">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">💬</span>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-zinc-100 leading-relaxed">
                      {fullAnnouncement ? fullAnnouncement : "Upload an image to generate an announcement."}
                    </p>

                    {/* ✅ NEW: show location hint too (helps during testing) */}
                    {result?.found && locationText && (
                      <p className="mt-3 text-sm text-emerald-200">
                        Location hint: <span className="font-semibold">{locationText}</span>
                      </p>
                    )}

                    <p className="mt-3 flex items-center gap-2 text-xs text-zinc-500">
                      <span>💡</span>
                      <span>Turn on Speaker, then hit Replay anytime to hear results again</span>
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Right column: preview/results */}
          <div className="space-y-6">
            <Card
              title="🎯 Preview & Detections"
              subtitle="Green boxes highlight matching products in your image"
              glowColor="emerald"
              right={
                result && !result.error ? (
                  <span
                    className={`rounded-xl px-4 py-2 text-sm font-bold shadow-lg transition-all duration-500 ${
                      result.found
                        ? "bg-gradient-to-r from-emerald-500/20 to-emerald-600/20 text-emerald-100 ring-1 ring-emerald-500/40 animate-pulse shadow-emerald-500/20"
                        : "bg-zinc-900/60 text-zinc-300 ring-1 ring-zinc-700/50"
                    }`}
                    style={{ animationDuration: result.found ? "2s" : "none" }}
                  >
                    {result.found ? "✓ Detected!" : "Not Found"}
                  </span>
                ) : isProcessing ? (
                  <span className="rounded-xl bg-indigo-500/20 px-4 py-2 text-sm font-bold text-indigo-200 ring-1 ring-indigo-500/40 animate-pulse">
                    Processing...
                  </span>
                ) : null
              }
            >
              <ResultsPanel result={result} imageUrl={imageUrl} />
            </Card>
          </div>
        </section>
      </main>

      <footer className="mt-20 border-t border-white/5 bg-zinc-950/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="text-sm text-zinc-400">
              <span className="font-semibold text-zinc-300">ShelfSight</span> • Accessibility-first vision assistant powered by AI
            </div>
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <span>Made with</span>
              <span className="text-red-400">❤️</span>
              <span>for accessibility</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// --- your existing Card + StatusChip components unchanged below ---

function Card({
  title,
  subtitle,
  right,
  children,
  glowColor = "emerald",
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
  glowColor?: "emerald" | "indigo" | "purple";
}) {
  const glowColors = {
    emerald: "from-emerald-500/10",
    indigo: "from-indigo-500/10",
    purple: "from-purple-500/10",
  };

  return (
    <div className="group relative rounded-3xl border border-white/5 bg-gradient-to-br from-zinc-900/60 to-zinc-900/40 p-6 backdrop-blur-sm shadow-2xl transition-all duration-500 hover:border-white/10 hover:shadow-3xl">
      <div
        className={`absolute -inset-px rounded-3xl bg-gradient-to-br ${glowColors[glowColor]} to-transparent opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-100 -z-10`}
      />
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="flex-1">
          <h2 className="text-lg font-bold tracking-tight text-zinc-100">{title}</h2>
          {subtitle ? <p className="mt-1.5 text-sm text-zinc-400 leading-relaxed">{subtitle}</p> : null}
        </div>
        {right}
      </div>
      {children}
    </div>
  );
}

function StatusChip({
  label,
  value,
  tone = "neutral",
  icon,
  highlight = false,
}: {
  label: string;
  value: string;
  tone?: "neutral" | "good" | "bad";
  icon?: string;
  highlight?: boolean;
}) {
  const cls =
    tone === "good"
      ? "bg-gradient-to-br from-emerald-500/15 to-emerald-600/10 text-emerald-100 ring-1 ring-emerald-500/30 shadow-lg shadow-emerald-500/10"
      : tone === "bad"
      ? "bg-gradient-to-br from-red-500/15 to-red-600/10 text-red-100 ring-1 ring-red-500/30 shadow-lg shadow-red-500/10"
      : highlight
      ? "bg-gradient-to-br from-indigo-500/15 to-indigo-600/10 text-indigo-100 ring-1 ring-indigo-500/30"
      : "bg-gradient-to-br from-zinc-900/80 to-zinc-900/60 text-zinc-200 ring-1 ring-zinc-800";

  return (
    <div className={`group relative overflow-hidden rounded-2xl px-5 py-4 transition-all duration-300 hover:scale-[1.02] ${cls}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1">
          <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">{label}</div>
          <div className="mt-1.5 flex items-center gap-2 text-base font-bold">
            {icon && <span className="text-lg">{icon}</span>}
            <span className="truncate">{value}</span>
          </div>
        </div>
      </div>

      {tone === "good" && (
        <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
      )}
    </div>
  );
}
