"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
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
  <path d="M20 6 9 17l-5-5" />,
];

const icon = (i: number) => STEP_ICONS[i] ?? STEP_ICONS[STEP_ICONS.length - 1];

function Svg({ i, className }: { i: number; className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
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
  const total = String(n).padStart(2, "0");

  const [sel, setSel] = useState(0);
  const touched = useRef(false); // true once the visitor takes control
  const stageRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // One-time, ~4s intro walk through the chain when the stepper first enters
  // view. Stops the moment the visitor interacts; never runs for reduced motion.
  useEffect(() => {
    if (still) return;
    const el = stageRef.current;
    if (!el) return;
    let timer: number | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        let i = 0;
        timer = window.setInterval(() => {
          i += 1;
          if (touched.current || i >= n) {
            window.clearInterval(timer);
            return;
          }
          setSel(i);
        }, 1300);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer) window.clearInterval(timer);
    };
  }, [still, n]);

  const go = (i: number, focus = false) => {
    const next = Math.min(n - 1, Math.max(0, i));
    touched.current = true;
    setSel(next);
    if (focus) tabRefs.current[next]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, number> = {
      ArrowRight: sel + 1,
      ArrowDown: sel + 1,
      ArrowLeft: sel - 1,
      ArrowUp: sel - 1,
      Home: 0,
      End: n - 1,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    go(map[e.key], true);
  };

  const step = t.chain[sel];
  const prev = t.chain[sel - 1];
  const next = t.chain[sel + 1];
  const num = String(sel + 1).padStart(2, "0");
  const lastSel = sel === n - 1;
  const edge = 50 / n; // % inset so the rail runs centre-to-centre of end nodes

  return (
    <section
      id="end-to-end"
      aria-labelledby={`${uid}-title`}
      className="relative overflow-x-clip border-t border-line bg-[#e2f5ee] py-20 text-ink sm:py-28 lg:py-36"
    >
      <style>{`
        @keyframes hx-e2e-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
        @keyframes hx-e2e-ring{0%{transform:scale(.9);opacity:.55}100%{transform:scale(1.18);opacity:0}}
        .hx-e2e-in{animation:hx-e2e-in .45s cubic-bezier(.22,1,.36,1) both}
        .hx-e2e-ring{animation:hx-e2e-ring 2.8s ease-out infinite}
        @media (prefers-reduced-motion:reduce){.hx-e2e-in,.hx-e2e-ring{animation:none}}
      `}</style>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(46rem 24rem at 10% 6%, rgba(16,185,129,0.16), transparent 65%), radial-gradient(44rem 24rem at 92% 12%, rgba(14,165,233,0.14), transparent 65%), radial-gradient(42rem 22rem at 80% 72%, rgba(45,212,191,0.14), transparent 65%), radial-gradient(rgba(4,32,26,0.06) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 100% 100%, 100% 100%, 24px 24px",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        {/* Header: title left, description right */}
        <Reveal>
          <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
            <div>
              <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-800">
                <span className="hx-bar h-px w-8" aria-hidden />
                {t.eyebrow}
              </p>
              <h2
                id={`${uid}-title`}
                className={`${display.className} mt-4 text-balance text-3xl font-semibold tracking-tight text-ink sm:text-5xl`}
              >
                {t.title}
              </h2>
            </div>
            <p className="text-pretty text-base leading-7 text-ink/75 sm:text-lg sm:leading-8">
              {t.desc}
            </p>
          </div>
        </Reveal>

        {/* Stage selector + detail panel */}
        <div ref={stageRef} className="mt-12 sm:mt-16">
          {/* Rail */}
          <div
            role="tablist"
            aria-orientation="horizontal"
            onKeyDown={onKeyDown}
            className="relative grid"
            style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
          >
            <span
              aria-hidden
              className="absolute top-7 h-[2px] rounded-full bg-ink/10"
              style={{ left: `${edge}%`, right: `${edge}%` }}
            />
            <span
              aria-hidden
              className="absolute top-7 h-[2px] origin-left rounded-full bg-gradient-to-r from-sky via-emerald-500 to-leaf transition-transform duration-700 ease-out motion-reduce:transition-none"
              style={{
                left: `${edge}%`,
                right: `${edge}%`,
                transform: `scaleX(${n > 1 ? sel / (n - 1) : 1})`,
              }}
            />

            {t.chain.map((s, i) => {
              const selected = i === sel;
              const done = i < sel;
              const final = i === n - 1;
              return (
                <button
                  key={s.title}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${uid}-tab-${i}`}
                  aria-selected={selected}
                  aria-controls={`${uid}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => go(i)}
                  className="group relative z-10 flex flex-col items-center gap-3 rounded-2xl px-1 pb-2 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                >
                  <span
                    className={`grid h-14 w-14 place-items-center rounded-full border transition-[transform,background-color,border-color,color,box-shadow] duration-300 motion-reduce:transition-none ${
                      selected
                        ? final
                          ? "scale-110 border-transparent bg-gradient-to-br from-sky to-leaf text-[#04201a] shadow-[0_14px_30px_-6px_rgba(16,185,129,0.5)]"
                          : "scale-110 border-emerald-700 bg-emerald-700 text-white shadow-[0_14px_30px_-8px_rgba(4,120,87,0.55)]"
                        : done
                          ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                          : "border-ink/15 bg-white text-ink/55 group-hover:border-emerald-500/60 group-hover:text-ink/80"
                    }`}
                  >
                    <Svg i={i} className="h-6 w-6" />
                  </span>
                  <span
                    className={`text-[13px] font-semibold leading-tight transition-colors motion-reduce:transition-none sm:text-sm ${
                      selected
                        ? "text-ink"
                        : "text-ink/65 group-hover:text-ink/90"
                    }`}
                  >
                    {s.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Panel */}
          <div
            role="tabpanel"
            id={`${uid}-panel`}
            aria-labelledby={`${uid}-tab-${sel}`}
            tabIndex={0}
            className="mt-8 overflow-hidden rounded-[2rem] border border-emerald-900/10 bg-white shadow-[0_24px_56px_-24px_rgba(4,120,87,0.22)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 sm:mt-10"
          >
            <div
              key={sel}
              className="hx-e2e-in grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14 lg:p-14"
            >
              <div>
                <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-medium tabular-nums tracking-wider text-emerald-800 ring-1 ring-emerald-500/25">
                  {num} / {total}
                </span>
                <h3
                  className={`${display.className} mt-4 text-3xl font-semibold tracking-tight text-ink sm:text-4xl`}
                >
                  {step.title}
                </h3>
                <p className="mt-4 max-w-xl text-pretty text-base leading-7 text-ink/75 sm:text-lg sm:leading-8">
                  {step.text}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => go(sel - 1, true)}
                    disabled={!prev}
                    aria-label={prev?.title}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-emerald-500/60 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:pointer-events-none disabled:opacity-0 motion-reduce:transition-none"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                    >
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                    {prev?.title}
                  </button>
                  <button
                    type="button"
                    onClick={() => go(sel + 1, true)}
                    disabled={!next}
                    aria-label={next?.title}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:pointer-events-none disabled:opacity-0 motion-reduce:transition-none"
                  >
                    {next?.title}
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                    >
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Stage emblem (decorative) */}
              <div
                aria-hidden
                className="relative mx-auto hidden aspect-square w-full max-w-[18rem] place-items-center lg:grid"
              >
                <span className="hx-e2e-ring absolute inset-6 rounded-full border border-emerald-500/40" />
                <span className="absolute inset-0 rounded-full border border-ink/10" />
                <span className="absolute inset-10 rounded-full border border-dashed border-ink/15" />
                <span
                  className={`relative grid h-32 w-32 place-items-center rounded-full ${
                    lastSel
                      ? "bg-gradient-to-br from-sky to-leaf text-[#04201a]"
                      : "bg-gradient-to-br from-emerald-600 to-teal-700 text-white"
                  } shadow-[0_24px_48px_-16px_rgba(4,120,87,0.55)]`}
                >
                  <Svg i={sel} className="h-14 w-14" />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Hurdles: editorial list on a dark block */}
        <Reveal>
          <div className="hx-forest relative mt-20 overflow-hidden rounded-[2rem] p-7 text-white shadow-[0_24px_60px_-15px_rgba(4,32,26,0.35)] sm:mt-28 sm:p-10 lg:p-14">
            <span
              aria-hidden
              className="hx-bar absolute inset-x-0 top-0 h-[3px]"
            />
            <div className="grid gap-10 lg:grid-cols-[0.85fr_1.4fr] lg:gap-16">
              <h3
                className={`${display.className} text-pretty text-2xl font-medium leading-snug text-white sm:text-3xl lg:sticky lg:top-24 lg:self-start`}
              >
                {t.hurdlesTitle}
              </h3>

              <ol className="divide-y divide-white/15 border-y border-white/15">
                {t.hurdles.map((h) => (
                  <li
                    key={h.n}
                    className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 py-6 sm:gap-x-8 sm:py-7"
                  >
                    <span
                      className={`${display.className} row-span-2 text-3xl font-semibold tabular-nums text-emerald-300 sm:text-4xl`}
                    >
                      {h.n}
                    </span>
                    <h4
                      className={`${display.className} text-lg font-semibold text-white sm:text-xl`}
                    >
                      {h.title}
                    </h4>
                    <p className="text-sm leading-6 text-white/80 sm:text-[15px] sm:leading-7">
                      {h.text}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
