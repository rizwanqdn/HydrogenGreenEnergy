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

// Node (icon circle) height in px. Must match the h-10 class below.
const NODE = 40;
// A step counts as reached once its node passes this share of the viewport height.
const ANCHOR = 0.6;

const STEP_ICONS: ReactNode[] = [
  // 01 Produce: flask
  <>
    <path d="M10 2v7.53a2 2 0 0 1-.21.9L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.07-10.12a2 2 0 0 1-.21-.9V2" />
    <path d="M8.5 2h7M7 16h10" />
  </>,
  // 02 Store: cylinder / solid-state tank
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

const icon = (i: number) => STEP_ICONS[i] ?? STEP_ICONS[STEP_ICONS.length - 1];

function Svg({ i, className }: { i: number; className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {icon(i)}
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

  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  const hurdlesRef = useRef<HTMLDivElement>(null);

  const [reached, setReached] = useState(0); // how many steps are done
  const [fills, setFills] = useState<number[]>(() => Array(n).fill(0)); // line fill per step
  const [revealed, setRevealed] = useState(false); // hurdles shown (stays on once true)

  // Scroll-driven: the line fills down the timeline, each step lights up as it is
  // passed, and the hurdles block appears once the last step is complete.
  useEffect(() => {
    if (still || n === 0) return;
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

      const next = tops.map((top, i) => {
        const nextTop = tops[i + 1];
        if (nextTop === undefined || !Number.isFinite(nextTop)) return 0;
        const f = (anchor - top - NODE / 2) / Math.max(1, nextTop - top);
        return Math.round(Math.min(1, Math.max(0, f)) * 100) / 100;
      });

      setReached((prev) => (prev === count ? prev : count));
      setFills((prev) =>
        prev.length === next.length && prev.every((v, i) => v === next[i])
          ? prev
          : next,
      );

      // Reveal when the last step is done and the hurdles are entering the viewport,
      // so the animation is seen. Once shown, it stays shown.
      const hTop = hurdlesRef.current?.getBoundingClientRect().top;
      if (count === n && hTop !== undefined && hTop < vh * 0.92) {
        setRevealed(true);
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update(); // handles reloads mid-scroll
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [still, n]);

  if (n === 0) return null;

  // Reduced motion: show everything, no scroll effects.
  const doneCount = still ? n : reached;
  const showHurdles = still || revealed;

  return (
    <section
      id="end-to-end"
      aria-labelledby={`${uid}-title`}
      className="relative overflow-x-clip border-t border-line bg-[#e2f5ee] py-16 text-ink sm:py-24 lg:py-28"
    >
      {/* Ambient background */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(46rem 24rem at 10% 6%, rgba(16,185,129,0.16), transparent 65%), radial-gradient(44rem 24rem at 92% 12%, rgba(14,165,233,0.14), transparent 65%), radial-gradient(rgba(4,32,26,0.055) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 100% 100%, 24px 24px",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        {/* Section header */}
        <Reveal>
          <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
            <div>
              <p className="text-sm font-medium text-emerald-800">
                {t.eyebrow}
              </p>
              <h2
                id={`${uid}-title`}
                className={`${display.className} mt-2 text-balance text-[1.75rem] font-semibold leading-tight text-ink sm:text-4xl lg:text-5xl`}
              >
                {t.title}
              </h2>
            </div>
            <p className="text-pretty text-[15px] leading-7 text-ink/75 sm:text-base">
              {t.desc}
            </p>
          </div>
        </Reveal>

        {/* Vertical process: top to bottom, driven by scroll */}
        <ol className="mx-auto mt-10 max-w-3xl sm:mt-14">
          {t.chain.map((s, i) => {
            const on = i < doneCount;
            const isLast = i === n - 1;
            const fill = still ? 1 : (fills[i] ?? 0);

            return (
              <li
                key={s.title}
                ref={(el) => {
                  stepRefs.current[i] = el;
                }}
                aria-current={i === doneCount - 1 ? "step" : undefined}
                className="relative flex gap-4 pb-8 last:pb-0 sm:gap-6 sm:pb-10"
              >
                {/* Line to the next step: fills as you scroll */}
                {!isLast && (
                  <span
                    aria-hidden
                    className="absolute bottom-1 left-5 top-[44px] w-0.5 -translate-x-1/2 overflow-hidden rounded-full bg-ink/10"
                  >
                    <span
                      className="block h-full origin-top bg-emerald-600"
                      style={{ transform: `scaleY(${fill})` }}
                    />
                  </span>
                )}

                {/* Node */}
                <span
                  className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-colors duration-300 motion-reduce:transition-none ${
                    on
                      ? "border-emerald-700 bg-emerald-700 text-white"
                      : "border-ink/15 bg-white text-ink/45"
                  }`}
                >
                  <Svg i={i} className="h-[18px] w-[18px]" />
                </span>

                {/* Content */}
                <div
                  className={`min-w-0 flex-1 pt-1 transition-opacity duration-300 motion-reduce:transition-none ${
                    on ? "opacity-100" : "opacity-50"
                  }`}
                >
                  <p
                    className={`font-mono text-xs font-medium tabular-nums transition-colors duration-300 motion-reduce:transition-none ${
                      on ? "text-emerald-800" : "text-ink/55"
                    }`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3
                    className={`${display.className} mt-0.5 text-xl font-semibold leading-snug text-ink sm:text-2xl`}
                  >
                    {s.title}
                  </h3>
                  <p className="mt-1.5 max-w-xl text-pretty text-[15px] leading-7 text-ink/70">
                    {s.text}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Hurdles: appear with an animation once the whole process is done */}
        {t.hurdles.length > 0 && (
          <div
            ref={hurdlesRef}
            className={`mt-10 transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none sm:mt-14 ${
              showHurdles
                ? "translate-y-0 scale-100 opacity-100"
                : "translate-y-10 scale-[0.97] opacity-0"
            }`}
          >
            <div className="hx-forest relative overflow-clip rounded-2xl p-6 text-white shadow-[0_28px_68px_-18px_rgba(4,32,26,0.4)] sm:p-10 lg:p-12">
              <div className="relative grid gap-8 lg:grid-cols-[0.82fr_1.45fr] lg:gap-12">
                <div className="lg:sticky lg:top-24 lg:self-start">
                  <span className="font-mono text-xs font-medium tabular-nums text-emerald-300/85">
                    {t.hurdles[0]?.n} — {t.hurdles[t.hurdles.length - 1]?.n}
                  </span>
                  <h3
                    className={`${display.className} mt-3 text-pretty text-2xl font-semibold leading-snug text-white sm:text-3xl`}
                  >
                    {t.hurdlesTitle}
                  </h3>
                </div>

                <ol className="space-y-3 sm:space-y-4">
                  {t.hurdles.map((h, i) => (
                    <li
                      key={h.n}
                      style={{
                        transitionDelay: showHurdles
                          ? `${250 + i * 150}ms`
                          : "0ms",
                      }}
                      className={`group rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-[opacity,transform,background-color,border-color] duration-500 hover:border-emerald-400/30 hover:bg-white/[0.06] motion-reduce:transition-none sm:p-5 ${
                        showHurdles
                          ? "translate-y-0 opacity-100"
                          : "translate-y-4 opacity-0"
                      }`}
                    >
                      <div className="grid grid-cols-[auto_1fr] items-start gap-x-4 sm:gap-x-5">
                        <span
                          className={`${display.className} grid h-10 w-10 place-items-center rounded-lg border border-emerald-400/25 bg-emerald-400/10 text-base font-semibold tabular-nums text-emerald-300`}
                        >
                          {h.n}
                        </span>
                        <div className="min-w-0">
                          <h4
                            className={`${display.className} text-lg font-semibold leading-snug text-white`}
                          >
                            {h.title}
                          </h4>
                          <p className="mt-1.5 text-pretty text-sm leading-6 text-white/75 sm:text-[15px] sm:leading-7">
                            {h.text}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
