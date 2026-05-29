"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  slides: { node: React.ReactNode; durationSeconds?: number }[];
  defaultLoopSeconds: number;
  transitionMs: number;
};

const STAGE_WIDTH = 1600;
const STAGE_HEIGHT = 900;

// Ambient looping slideshow: auto-advances, supports keyboard nav, smooth crossfade.
export function Slideshow({ slides, defaultLoopSeconds, transitionMs }: Props) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [exportMode, setExportMode] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [stageScale, setStageScale] = useState(1);
  const tick = useRef<number | null>(null);
  const startedAt = useRef<number>(0);

  const advance = useCallback(
    (dir: 1 | -1) => {
      setIndex((i) => (i + dir + slides.length) % slides.length);
      startedAt.current = Date.now();
      setProgress(0);
    },
    [slides.length]
  );

  useEffect(() => {
    setHydrated(true);
  }, []);

  // Screenshot export mode: /?export=1&slide=12 renders one stable slide
  // without the ambient progress UI, while leaving the normal deck unchanged.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const isExport = params.get("export") === "1";
    const slideParam = params.get("slide");
    setExportMode(isExport);

    if (slideParam != null) {
      const nextIndex = Number.parseInt(slideParam, 10);
      if (Number.isFinite(nextIndex)) {
        setIndex(Math.max(0, Math.min(slides.length - 1, nextIndex)));
      }
      setPaused(true);
      setProgress(0);
    }
  }, [slides.length]);

  // Keep a true 16:9 presentation canvas and scale the whole stage as one unit.
  useEffect(() => {
    function updateScale() {
      setStageScale(
        Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT)
      );
    }

    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  // Auto-advance loop
  useEffect(() => {
    if (!hydrated) return;
    if (paused) return;
    startedAt.current = Date.now();
    setProgress(0);
    const slideSeconds = slides[index]?.durationSeconds ?? defaultLoopSeconds;
    const loopMs = slideSeconds * 1000;
    const id = window.setInterval(() => {
      const elapsed = Date.now() - startedAt.current;
      const pct = Math.min(100, (elapsed / loopMs) * 100);
      setProgress(pct);
      if (elapsed >= loopMs) {
        setIndex((i) => (i + 1) % slides.length);
        startedAt.current = Date.now();
        setProgress(0);
      }
    }, 80);
    tick.current = id;
    return () => window.clearInterval(id);
  }, [hydrated, paused, defaultLoopSeconds, slides, slides.length, index]);

  // Keyboard nav
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        advance(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        advance(-1);
      } else if (e.key === "p" || e.key === "P") {
        setPaused((p) => !p);
      } else if (e.key === "f" || e.key === "F") {
        const el = document.documentElement;
        if (!document.fullscreenElement) el.requestFullscreen?.();
        else document.exitFullscreen?.();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [advance]);

  return (
    <main
      className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-ink"
      data-slide-index={index}
      data-slide-count={slides.length}
      data-export-mode={exportMode ? "true" : "false"}
      suppressHydrationWarning
    >
      <div
        className="slide-shell relative"
        style={{
          width: STAGE_WIDTH * stageScale,
          height: STAGE_HEIGHT * stageScale,
        }}
      >
        <div
          className="slide-stage relative overflow-hidden bg-cream shadow-[0_20px_80px_rgba(0,0,0,0.22)]"
          style={{
            width: STAGE_WIDTH,
            height: STAGE_HEIGHT,
            transform: `scale(${stageScale})`,
            transformOrigin: "top left",
          }}
        >
          {hydrated && slides.map((s, i) => {
            if (exportMode && i !== index) return null;
            return (
              <div
                key={i}
                aria-hidden={i !== index}
                className="absolute inset-0"
                style={{
                  opacity: i === index ? 1 : 0,
                  transition: exportMode ? "none" : `opacity ${transitionMs}ms ease`,
                  pointerEvents: i === index ? "auto" : "none",
                }}
              >
                {s.node}
              </div>
            );
          })}
        </div>
      </div>
      {!exportMode && <div className="progress-bar" style={{ width: `${progress}%` }} />}
      {paused && !exportMode && (
        <div
          className="fixed bottom-4 left-1/2 -translate-x-1/2 px-3 py-1 text-xs font-sans uppercase tracking-eyebrow bg-ink/80 text-cream rounded-full z-50"
        >
          Paused · press P to resume
        </div>
      )}
    </main>
  );
}
