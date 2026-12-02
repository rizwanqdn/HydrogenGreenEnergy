"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Reveal from "@/components/Reveal";
import { display } from "@/lib/fonts";

export type EndToEndContent = {
  eyebrow: string;
  title: string;
  desc: string;
  chain: { title: string; text: string }[]; // Produce, Store, Transport, Deliver
  hurdlesTitle: string;
  hurdles: { n: string; title: string; text: string }[];
};

const NODE = 44; // Matches h-11 (44px)
const ANCHOR = 0.62;
const HURDLE_AUTOPLAY_MS = 4200;

const STEP_ICONS: ReactNode[] = [
  // 01 Produce: flask
  <>
    <path d="M10 2v7.53a2 2 0 0 1-.21.9L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.07-10.12a2 2 0 0 1-.21-.9V2" />
    <path d="M8.5 2h7M7 16h10" />
  </>,
  // 02 Store: solid-state tank
  <>
    <ellipse cx="12" cy="5" rx="9" ry="3" />
    <path d="M3 5v14a9 3 0 0 0 18 0V5" />
    <path d="M3 12a9 3 0 0 0 18 0" />
  </>,
  // 03 Transport: freight carrier
  <>
    <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
    <path d="M15 18H9" />
    <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
    <circle cx="17" cy="18" r="2" />
    <circle cx="7" cy="18" r="2" />
  </>,
  // 04 Deliver: check
  <path key="check" d="M20 6 9 17l-5-5" />,
];

const HURDLE_ICONS: ReactNode[] = [
  // 01 Cheaper: downward cost trend
  <>
    <path d="m22 17-8.5-8.5-5 5L2 7" />
    <path d="M16 17h6v-6" />
  </>,
  // 02 Infrastructure: connected network
  <>
    <circle cx="12" cy="5" r="2.5" />
    <circle cx="5" cy="19" r="2.5" />
    <circle cx="19" cy="19" r="2.5" />
    <path d="M10.8 7.2 6.2 16.8M13.2 7.2l4.6 9.6M7.5 19h9" />
  </>,
  // 03 Scale: stacked layers
  <>
    <path d="m12 2 9 4.5-9 4.5-9-4.5Z" />
    <path d="m3 12 9 4.5 9-4.5" />
    <path d="m3 17.5 9 4.5 9-4.5" />
  </>,
];

const HURDLE_CSS = `
@keyframes he-hurdle-bar{
  from{transform:scaleX(0)}
  to{transform:scaleX(1)}
}
.he-hurdle-bar{
  transform-origin:left center;
  animation:he-hurdle-bar ${HURDLE_AUTOPLAY_MS}ms linear forwards;
}
.he-hurdle-paused{
  animation-play-state:paused;
}
@media (prefers-reduced-motion:reduce){
  .he-hurdle-bar{animation:none!important;transform:scaleX(1)!important}
}
`;

function StepIcon({ i, className }: { i: number; className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {STEP_ICONS[i] ?? STEP_ICONS[STEP_ICONS.length - 1]}
    </svg>
  );
}

function HurdleIcon({ i, className }: { i: number; className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {HURDLE_ICONS[i] ?? HURDLE_ICONS[HURDLE_ICONS.length - 1]}
    </svg>
  );
}

function useStill() {
  const [still, setStill] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setStill(m.matches);
    const h = () => setStill(m.matches);
    m.addEventListener("change", h);
    return () => m.removeEventListener("change", h);
  }, []);
  return still;
}

export default function HydrogenEndToEnd({ t }: { t: EndToEndContent }) {
  const still = useStill();
  const uid = useId();
  const n = t.chain.length;
  const hCount = t.hurdles.length;

  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const hurdlesRef = useRef<HTMLDivElement>(null);

  const [reached, setReached] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [activeHurdle, setActiveHurdle] = useState(0);
  const [hurdleHover, setHurdleHover] = useState(false);

  // Direct DOM updates for the vertical progress lines (zero React re-renders per scroll frame)
  useEffect(() => {
    if (still || n === 0) {
      lineRefs.current.forEach((line) => {
        if (line) line.style.transform = "scaleY(1)";
      });
      return;
    }

    let raf = 0;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const anchor = vh * ANCHOR;
      const tops = stepRefs.current.map((el) =>
        el ? el.getBoundingClientRect().top : Infinity,
      );

      let count = 0;
      for (let i = 0; i < n; i++) {
        if (tops[i] + NODE / 2 <= anchor) count = i + 1;
        else break;
      }

      for (let i = 0; i < n - 1; i++) {
        const line = lineRefs.current[i];
        const nextTop = tops[i + 1];
        if (!line || nextTop === undefined || !Number.isFinite(nextTop))
          continue;
        const f =
          (anchor - tops[i] - NODE / 2) / Math.max(1, nextTop - tops[i]);
        const clamped = Math.min(1, Math.max(0, f));
        line.style.transform = `scaleY(${clamped})`;
      }

      setReached((prev) => (prev === count ? prev : count));

      const hTop = hurdlesRef.current?.getBoundingClientRect().top;
      if (count === n && hTop !== undefined && hTop < vh * 0.92) {
        setRevealed(true);
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [still, n]);

  // Auto-cycle active hurdle smoothly once revealed (pauses on hover)
  useEffect(() => {
    if (still || !revealed || hurdleHover || hCount <= 1) return;
    const id = window.setInterval(() => {
      setActiveHurdle((prev) => (prev + 1) % hCount);
    }, HURDLE_AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [still, revealed, hurdleHover, hCount]);

  if (n === 0) return null;

  const doneCount = still ? n : reached;
  const activeDisplay = Math.max(1, doneCount);
  const showHurdles = still || revealed;

  return (
    <section
      id="end-to-end"
      aria-labelledby={`${uid}-title`}
      className="relative overflow-x-clip border-t border-emerald-900/10 bg-[#eef9f3] py-16 text-ink sm:py-24 lg:py-28"
    >
      <style dangerouslySetInnerHTML={{ __html: HURDLE_CSS }} />

      {/* Static ambient gradient + subtle dot grid (low-GPU) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(46rem 24rem at 10% 6%, rgba(16,185,129,0.14), transparent 65%), radial-gradient(44rem 24rem at 92% 12%, rgba(14,165,233,0.11), transparent 65%), radial-gradient(rgba(4,32,26,0.05) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 100% 100%, 24px 24px",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8">
        {/* Split Layout: Sticky Intro on Left, Vertical Scroll Timeline on Right */}
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Column (Sticky on Desktop) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
            <Reveal>
              <p className="inline-flex items-center gap-2 rounded-full border border-emerald-700/15 bg-white/85 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800 shadow-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {t.eyebrow}
              </p>

              <h2
                id={`${uid}-title`}
                className={`${display.className} mt-4 text-balance text-2xl font-semibold leading-tight text-ink sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]`}
              >
                {t.title}
              </h2>

              <p className="mt-4 text-pretty text-sm leading-7 text-ink/75 sm:text-base">
                {t.desc}
              </p>

              {/* Live Step Progress Pill */}
              <div className="mt-7 hidden items-center gap-3 rounded-2xl border border-emerald-900/10 bg-white/80 p-3.5 shadow-sm lg:inline-flex">
                <span className="font-mono text-xs font-semibold tabular-nums text-emerald-800">
                  {String(activeDisplay).padStart(2, "0")} /{" "}
                  {String(n).padStart(2, "0")}
                </span>
                <div className="flex items-center gap-1.5" aria-hidden>
                  {t.chain.map((step, idx) => (
                    <span
                      key={step.title}
                      className={`h-1.5 rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        idx < doneCount
                          ? "w-6 bg-gradient-to-r from-sky to-emerald-500"
                          : "w-2 bg-emerald-950/15"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right Column: Vertical Scroll-Driven Timeline */}
          <div className="lg:col-span-7">
            <ol className="relative">
              {t.chain.map((s, i) => {
                const on = i < doneCount;
                const isCurrent = i === doneCount - 1;
                const isLast = i === n - 1;
                const isDeliverActive = isLast && on;

                return (
                  <li
                    key={s.title}
                    ref={(el) => {
                      stepRefs.current[i] = el;
                    }}
                    aria-current={isCurrent ? "step" : undefined}
                    className="relative flex gap-4 pb-6 last:pb-0 sm:gap-6 sm:pb-8"
                  >
                    {/* Vertical Track + Scroll-Filled Line */}
                    {!isLast && (
                      <span
                        aria-hidden
                        className="absolute bottom-0 left-[22px] top-[48px] w-[2px] -translate-x-1/2 overflow-hidden rounded-full bg-emerald-950/10"
                      >
                        <span
                          ref={(el) => {
                            lineRefs.current[i] = el;
                          }}
                          className="block h-full origin-top bg-gradient-to-b from-sky via-emerald-500 to-leaf will-change-transform"
                          style={{
                            transform: still ? "scaleY(1)" : "scaleY(0)",
                          }}
                        />
                      </span>
                    )}

                    {/* Timeline Node */}
                    <div className="relative z-10 shrink-0 pt-1">
                      <span
                        className={`grid h-11 w-11 place-items-center rounded-2xl border transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                          isDeliverActive
                            ? "scale-105 border-leaf/70 bg-emerald-500 text-[#04201a] shadow-[0_12px_28px_-6px_rgba(16,185,129,0.55)] ring-4 ring-emerald-400/25"
                            : on
                              ? "scale-100 border-emerald-700 bg-[#04201a] text-leaf shadow-[0_10px_24px_-6px_rgba(4,32,26,0.45)] ring-4 ring-emerald-500/15"
                              : "scale-95 border-emerald-900/15 bg-white text-emerald-900/45 shadow-sm"
                        }`}
                      >
                        <StepIcon i={i} className="h-5 w-5" />
                      </span>
                    </div>

                    {/* Elevated Step Card */}
                    <div
                      className={`relative min-w-0 flex-1 overflow-hidden rounded-2xl border p-5 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none sm:p-6 ${
                        isDeliverActive
                          ? "translate-y-0 scale-[1.01] border-emerald-400/40 bg-[#04201a] shadow-[0_24px_54px_-20px_rgba(4,32,26,0.65)] ring-1 ring-emerald-400/25"
                          : isCurrent
                            ? "translate-y-0 scale-[1.01] border-emerald-500/45 bg-white shadow-[0_20px_44px_-22px_rgba(4,32,26,0.22)] ring-1 ring-emerald-500/15"
                            : on
                              ? "translate-y-0 scale-100 border-emerald-900/15 bg-white/95 shadow-sm"
                              : "translate-y-1.5 scale-[0.99] border-emerald-900/10 bg-white/60 opacity-65"
                      }`}
                    >
                      {/* Smooth Cross-Fade Emerald Gradient Layer for 04 Deliver */}
                      {isLast && (
                        <div
                          aria-hidden
                          className={`hx-forest pointer-events-none absolute inset-0 transition-opacity duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                            isDeliverActive ? "opacity-100" : "opacity-0"
                          }`}
                        />
                      )}

                      <div className="relative z-10">
                        <div className="flex items-center justify-between gap-3">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums transition-colors duration-500 ${
                              isDeliverActive
                                ? "border-emerald-400/30 bg-emerald-400/15 text-leaf"
                                : on
                                  ? "border-transparent bg-emerald-100 text-emerald-900"
                                  : "border-transparent bg-emerald-950/5 text-ink/50"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full transition-colors duration-500 ${
                                isDeliverActive
                                  ? "bg-leaf shadow-[0_0_8px_#4ade80]"
                                  : on
                                    ? "bg-emerald-500"
                                    : "bg-ink/25"
                              }`}
                            />
                            {String(i + 1).padStart(2, "0")}
                          </span>

                          <span
                            aria-hidden
                            className={`h-1.5 w-8 rounded-full bg-gradient-to-r from-sky to-leaf transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                              isCurrent
                                ? "scale-x-100 opacity-100"
                                : "scale-x-50 opacity-0"
                            }`}
                          />
                        </div>

                        <h3
                          className={`${display.className} mt-3 text-lg font-semibold leading-snug transition-colors duration-500 sm:text-2xl ${
                            isDeliverActive ? "text-emerald-100" : "text-ink"
                          }`}
                        >
                          {s.title}
                        </h3>
                        <p
                          className={`mt-1.5 text-pretty text-sm leading-6 transition-colors duration-500 sm:text-[15px] sm:leading-7 ${
                            isDeliverActive ? "text-white/80" : "text-ink/75"
                          }`}
                        >
                          {s.text}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
        {/* Interactive Three Final Hurdles Showcase (Compact) */}
        {hCount > 0 && (
          <div
            ref={hurdlesRef}
            onMouseEnter={() => setHurdleHover(true)}
            onMouseLeave={() => setHurdleHover(false)}
            className={`mt-10 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none sm:mt-14 ${
              showHurdles
                ? "translate-y-0 scale-100 opacity-100"
                : "translate-y-8 scale-[0.98] opacity-0"
            }`}
          >
            <div className="hx-forest relative overflow-hidden rounded-2xl border border-white/10 p-5 text-white shadow-[0_24px_56px_-20px_rgba(4,32,26,0.45)] sm:rounded-[24px] sm:p-7 lg:p-8">
              {/* Compact Header + Stepper */}
              <div className="flex flex-col justify-between gap-3.5 border-b border-white/10 pb-4 sm:flex-row sm:items-end sm:pb-5">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-300/90">
                    <span className="h-1.5 w-1.5 rounded-full bg-leaf" />
                    {t.hurdles[0]?.n} — {t.hurdles[hCount - 1]?.n}
                  </span>
                  <h3
                    className={`${display.className} mt-1.5 text-pretty text-lg font-semibold leading-snug text-white sm:text-2xl`}
                  >
                    {t.hurdlesTitle}
                  </h3>
                </div>

                {/* Clickable Progress Pills */}
                <div
                  className="flex items-center gap-1.5"
                  role="tablist"
                  aria-label={t.hurdlesTitle}
                >
                  {t.hurdles.map((h, i) => {
                    const selected = i === activeHurdle;
                    return (
                      <button
                        key={h.n}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        aria-label={`${h.n} ${h.title}`}
                        onClick={() => setActiveHurdle(i)}
                        className={`inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 font-mono text-[11px] font-semibold tabular-nums transition-all duration-300 ${
                          selected
                            ? "border-leaf/60 bg-emerald-400/15 text-leaf"
                            : "border-white/10 bg-white/[0.04] text-white/55 hover:border-white/25 hover:text-white"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full transition-colors ${
                            selected ? "bg-leaf" : "bg-white/30"
                          }`}
                        />
                        {h.n}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Compact 3-Column Interactive Hurdle Cards */}
              <ol className="mt-4 grid grid-cols-1 gap-3 sm:mt-5 md:grid-cols-3 md:gap-4">
                {t.hurdles.map((h, i) => {
                  const isFocused = i === activeHurdle;
                  return (
                    <li
                      key={h.n}
                      style={{
                        transitionDelay: showHurdles
                          ? `${120 + i * 90}ms`
                          : "0ms",
                      }}
                      className={`transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                        showHurdles
                          ? "translate-y-0 opacity-100"
                          : "translate-y-4 opacity-0"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveHurdle(i)}
                        onMouseEnter={() => setActiveHurdle(i)}
                        aria-pressed={isFocused}
                        className={`group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-xl border p-4 text-left transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf sm:p-5 ${
                          isFocused
                            ? "-translate-y-0.5 border-emerald-400/45 bg-[#083329] shadow-[0_16px_38px_-16px_rgba(0,0,0,0.6)] ring-1 ring-emerald-400/20"
                            : "border-white/10 bg-[#062a22]/70 opacity-75 hover:border-white/20 hover:opacity-100"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2.5">
                            <span
                              className={`inline-grid h-9 w-9 place-items-center rounded-lg border transition-all duration-300 ${
                                isFocused
                                  ? "border-leaf/50 bg-emerald-400/15 text-leaf"
                                  : "border-white/10 bg-white/5 text-white/60 group-hover:text-white/90"
                              }`}
                            >
                              <HurdleIcon i={i} className="h-4 w-4" />
                            </span>

                            <span
                              className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums transition-colors duration-300 ${
                                isFocused
                                  ? "bg-emerald-400/15 text-leaf"
                                  : "bg-white/5 text-white/45"
                              }`}
                            >
                              {h.n}
                            </span>
                          </div>

                          <h4
                            className={`${display.className} mt-3.5 text-base font-semibold leading-snug transition-colors duration-300 sm:text-lg ${
                              isFocused ? "text-white" : "text-white/85"
                            }`}
                          >
                            {h.title}
                          </h4>
                          <p
                            className={`mt-1 text-pretty text-xs leading-5 transition-colors duration-300 sm:text-sm sm:leading-6 ${
                              isFocused ? "text-white/85" : "text-white/60"
                            }`}
                          >
                            {h.text}
                          </p>
                        </div>

                        {/* Bottom Auto-Play Progress Bar on Active Card */}
                        <div className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
                          {isFocused && (
                            <span
                              key={`hb-${activeHurdle}-${showHurdles}`}
                              className={`he-hurdle-bar block h-full bg-gradient-to-r from-sky via-emerald-400 to-leaf ${
                                hurdleHover || !showHurdles
                                  ? "he-hurdle-paused"
                                  : ""
                              }`}
                            />
                          )}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
