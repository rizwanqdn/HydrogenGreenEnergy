"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { display } from "@/lib/fonts";

/**
 * The Hydrogen Rainbow as one pinned, scroll-driven story.
 *
 * The section header scrolls normally (with the challenges illustration on the right);
 * below it a tall area pins a full-screen stage that walks the visitor through each
 * hydrogen colour one at a time. Visitors can also hover any wheel segment for a quick
 * description pop-up or click a segment to jump directly to that colour.
 */

type Item = {
  name: string;
  hex: string;
  impact: string;
  text: string;
  highlight?: boolean;
};

type RainbowCopy = {
  eyebrow: string;
  title: string;
  desc: string;
  emissionsLabel: string;
  items: Item[];
};

export type HeaderImage = {
  src: string;
  alt: string;
  caption?: string;
};

const DEFAULT_HEADER_IMAGE: Record<"en" | "ja", HeaderImage> = {
  en: {
    src: "/images/hydrogen-rainbow-challenges.jpg",
    alt: "Challenges of scaling zero-carbon green hydrogen production across the hydrogen rainbow",
    caption: "Scaling zero-emission production across global supply chains",
  },
  ja: {
    src: "/images/hydrogen-rainbow-challenges.jpg",
    alt: "水素のカラー分類とグリーン水素普及に向けた課題のイラスト",
    caption: "ゼロエミッション水素の量産と供給網の課題",
  },
};

/** Scroll length given to each step, in screen heights. Bigger = slower. */
const UNIT_VH = 55;
/** CO₂ level (0–5) for each colour, in the order the content lists them. */
const LEVELS = [4, 2, 1, 5, 0, 3, 1, 0];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Brown is too dark to read on the forest background. */
const vivid = (hex: string) =>
  hex.toLowerCase() === "#78350f" ? "#c2641a" : hex;

/* Motion for every colour change + the green-hydrogen focus. Switched off for
   reduced-motion users. Bubbles are deterministic so server and client match. */
const RW_CSS = `
@keyframes rw-up{from{opacity:0;transform:translate3d(var(--dx,0px),22px,0)}to{opacity:1;transform:none}}
@keyframes rw-grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes rw-ripple{from{opacity:.6;transform:scale(.55)}to{opacity:0;transform:scale(1.35)}}
@keyframes rw-wash{from{opacity:0}to{opacity:1}}
@keyframes rw-pulse{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes rw-bubble{0%{transform:translate3d(0,0,0) scale(.6);opacity:0}15%{opacity:.75}100%{transform:translate3d(var(--bx,0px),-110vh,0) scale(1.1);opacity:0}}
@keyframes rw-badge{0%,100%{box-shadow:0 0 0 0 rgba(74,222,128,.55)}60%{box-shadow:0 0 0 12px rgba(74,222,128,0)}}
.rw-up{animation:rw-up .7s cubic-bezier(.16,1,.3,1) var(--d,0ms) both}
.rw-grow{transform-origin:bottom;animation:rw-grow .6s cubic-bezier(.34,1.56,.64,1) both}
.rw-ripple{animation:rw-ripple 1.2s ease-out both}
.rw-wash{animation:rw-wash .9s ease-out both}
.rw-pulse{animation:rw-pulse 1.8s ease-in-out infinite}
.rw-bubble{animation:rw-bubble var(--bt,9s) linear var(--bd,0s) infinite}
.rw-badge{animation:rw-badge 2.2s ease-out infinite}
@media (prefers-reduced-motion:reduce){
.rw-up,.rw-grow,.rw-wash,.rw-pulse,.rw-badge,[style*="rw-wash"]{animation:none!important}
.rw-ripple,.rw-bubble{display:none}
}
`;

const BUBBLES = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 6 + ((i * 5) % 11),
  t: 8 + (i % 5) * 1.6,
  d: -(i * 0.9),
  bx: i % 2 ? 26 : -26,
}));

const R = 112;
const C = 2 * Math.PI * R;

export default function HydrogenRainbow({
  t,
  lang,
  header,
  headerImage,
}: {
  t: RainbowCopy;
  lang: "en" | "ja";
  header?: ReactNode;
  headerImage?: HeaderImage | null;
}) {
  const items = t.items;
  const n = items.length;

  const img =
    headerImage === undefined ? DEFAULT_HEADER_IMAGE[lang] : headerImage;

  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const unitRef = useRef(0);
  const dirRef = useRef(1); // 1 = moving forward, -1 = going back
  const [unit, setUnit] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    let raf = 0;

    // Let the browser pin the stage (no flicker) unless an ancestor clips it.
    const sticky = (() => {
      let el = section.parentElement;
      while (el && el !== document.body && el !== document.documentElement) {
        const cs = getComputedStyle(el);
        if (
          /(auto|scroll|hidden|overlay)/.test(`${cs.overflowX} ${cs.overflowY}`)
        )
          return false;
        el = el.parentElement;
      }
      return true;
    })();
    const menuActive = () =>
      document.body.dataset.menu === "open" ||
      document.body.style.getPropertyValue("--fm-sy") !== "";

    const update = () => {
      raf = 0;
      const r = section.getBoundingClientRect();
      const vh = window.innerHeight;
      if (sticky) {
        stage.style.position = "sticky";
        stage.style.top = "0px";
        stage.style.bottom = "auto";
      } else if (menuActive()) {
        stage.style.position = "absolute";
        stage.style.top = `${clamp(-r.top, 0, Math.max(r.height - vh, 0))}px`;
        stage.style.bottom = "auto";
      } else if (r.top > 0) {
        stage.style.position = "absolute";
        stage.style.top = "0px";
        stage.style.bottom = "auto";
      } else if (r.bottom < vh) {
        stage.style.position = "absolute";
        stage.style.top = "auto";
        stage.style.bottom = "0px";
      } else {
        stage.style.position = "fixed";
        stage.style.top = "0px";
        stage.style.bottom = "auto";
      }

      const p = clamp(-r.top / Math.max(r.height - vh, 1));
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      const u = Math.min(n - 1, Math.floor(p * n));
      if (u !== unitRef.current) {
        dirRef.current = u > unitRef.current ? 1 : -1;
        unitRef.current = u;
        setUnit(u);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("fm:menu", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("fm:menu", onScroll);
    };
  }, [n]);

  const goTo = (i: number) => {
    dirRef.current = i > unitRef.current ? 1 : -1;
    unitRef.current = i;
    setUnit(i);
    const el = sectionRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const total = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + total * ((i + 0.5) / n), behavior: "smooth" });
  };

  const ci = Math.min(unit, n - 1);
  const item = items[ci];
  const accent = vivid(item.hex);
  const level = LEVELS[ci] ?? (item.highlight ? 0 : 2);

  // The green (highlighted) colour is what the company builds toward
  const gi = items.findIndex((i) => i.highlight);
  const isGreen = gi >= 0 && ci === gi;
  const gAngle = ((-90 + ((gi + 0.5) * 360) / n) * Math.PI) / 180;
  const focusLabel = lang === "ja" ? "注力分野" : "Our focus";

  const hoveredItem = hoveredIdx !== null ? items[hoveredIdx] : null;
  const hoveredAccent = hoveredItem ? vivid(hoveredItem.hex) : "#10b981";

  // Position the hover pop-up next to the hovered segment's angular position
  const popoverPos = (() => {
    if (hoveredIdx === null) return null;
    const midDeg = -90 + ((hoveredIdx + 0.5) * 360) / n;
    const rad = (midDeg * Math.PI) / 180;
    const ux = Math.cos(rad);
    const uy = Math.sin(rad);
    return {
      isRight: ux >= 0,
      topPct: clamp(50 + uy * 28, 16, 76),
    };
  })();

  const hint = lang === "ja" ? "スクロールで次へ" : "Keep scrolling";
  const wheelHint =
    lang === "ja"
      ? "色をクリックまたはホバーして詳細を表示"
      : "Hover or click any colour on the wheel";
  const clickJumpLabel = lang === "ja" ? "クリックして選択" : "Click to select";
  const activeLabel = lang === "ja" ? "表示中" : "Active";
  const stepWord = lang === "ja" ? "ステップ" : "Step";

  return (
    <section id="rainbow" aria-label={t.title}>
      <style>{RW_CSS}</style>
      {/* Normal-scrolling split header on a light background */}
      <div className="hx-mint py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          {img ? (
            <div className="grid items-center gap-8 md:grid-cols-12 lg:gap-12">
              <div className="md:col-span-7">{header}</div>

              <div className="md:col-span-5">
                <figure className="hx-zoom overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
                  <div className="overflow-hidden bg-mist">
                    <img
                      src={img.src}
                      alt={img.alt}
                      className="block aspect-[4/3] w-full object-cover"
                    />
                  </div>
                  {img.caption && (
                    <figcaption className="border-t border-line px-4 py-2.5 text-xs text-ink/60">
                      {img.caption}
                    </figcaption>
                  )}
                </figure>
              </div>
            </div>
          ) : (
            header
          )}
        </div>
      </div>

      {/* Tall scroll area: the pinned stage inside walks through every colour */}
      <div
        ref={sectionRef}
        style={{ position: "relative", height: `${n * UNIT_VH + 100}vh` }}
      >
        <div
          ref={stageRef}
          className="hx-forest overflow-hidden text-white"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100dvh",
          }}
        >
          {/* colour wash: re-keyed on every change so the new colour floods in */}
          <div
            key={`wash-${ci}`}
            aria-hidden
            className="rw-wash pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(46rem 30rem at 72% 50%, ${accent}${isGreen ? "4d" : "26"}, transparent 70%), radial-gradient(30rem 20rem at 8% 92%, ${accent}1f, transparent 70%)`,
            }}
          />
          {/* green only: hydrogen bubbles rising through the stage */}
          {isGreen && (
            <div
              aria-hidden
              className="rw-wash pointer-events-none absolute inset-0 overflow-hidden"
            >
              {BUBBLES.map((b, i) => (
                <span
                  key={i}
                  className="rw-bubble absolute rounded-full border border-leaf/40"
                  style={
                    {
                      left: `${b.left}%`,
                      bottom: -24,
                      width: b.size,
                      height: b.size,
                      background:
                        "radial-gradient(circle at 30% 30%, rgba(255,255,255,.75), rgba(74,222,128,.22))",
                      "--bt": `${b.t}s`,
                      "--bd": `${b.d}s`,
                      "--bx": `${b.bx}px`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          )}

          {/* ------------------------- Colours stage ------------------------- */}
          <div className="absolute inset-0">
            <div className="mx-auto grid h-full max-w-7xl content-center items-center gap-6 px-5 pb-20 pt-24 sm:px-8 lg:grid-cols-2 lg:gap-14">
              <div
                key={ci}
                className="order-2 lg:order-1"
                style={{ "--dx": `${dirRef.current * 40}px` } as CSSProperties}
                aria-live="polite"
              >
                <p
                  className="rw-up inline-flex items-center gap-3 text-xs font-medium uppercase tracking-[0.22em] text-emerald-300"
                  style={{ "--d": "0ms" } as CSSProperties}
                >
                  <span className="hx-bar h-px w-8" aria-hidden />
                  {t.eyebrow} · {stepWord} {String(ci + 1).padStart(2, "0")}/
                  {String(n).padStart(2, "0")}
                </p>
                <h3
                  className={`rw-up ${display.className} mt-3 flex items-center gap-3 text-3xl font-semibold tracking-tight sm:text-5xl`}
                  style={{ "--d": "80ms" } as CSSProperties}
                >
                  <span
                    className="h-4 w-4 shrink-0 rounded-full sm:h-5 sm:w-5"
                    style={{
                      background: accent,
                      boxShadow: `0 0 24px ${accent}`,
                    }}
                    aria-hidden
                  />
                  <span
                    className={
                      isGreen
                        ? "bg-gradient-to-r from-sky to-leaf bg-clip-text text-transparent"
                        : undefined
                    }
                  >
                    {item.name}
                  </span>
                </h3>

                <div
                  className="rw-up mt-4 flex flex-wrap items-center gap-x-4 gap-y-2"
                  style={{ "--d": "160ms" } as CSSProperties}
                >
                  <span
                    className="rounded-full border px-3.5 py-1 text-xs font-medium sm:text-sm"
                    style={{
                      borderColor: `${accent}88`,
                      background: `${accent}22`,
                      color: "#f0fdf4",
                    }}
                  >
                    {t.emissionsLabel}: {item.impact}
                  </span>
                  <span className="flex items-end gap-1" aria-hidden>
                    {[1, 2, 3, 4, 5].map((b) => (
                      <span
                        key={b}
                        className="rw-grow w-2 rounded-sm transition-colors duration-500"
                        style={{
                          height: 6 + b * 4,
                          animationDelay: `${260 + b * 60}ms`,
                          background:
                            b <= level ? accent : "rgba(255,255,255,.14)",
                        }}
                      />
                    ))}
                  </span>
                </div>

                <p
                  className="rw-up mt-5 max-w-xl text-pretty text-[15px] leading-7 text-white/75 sm:text-lg sm:leading-8"
                  style={{ "--d": "240ms" } as CSSProperties}
                >
                  {item.text}
                </p>
                {item.highlight && (
                  <p
                    className="rw-up rw-badge mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky to-leaf px-5 py-2 text-sm font-semibold text-[#04201a] sm:text-base"
                    style={{ "--d": "340ms" } as CSSProperties}
                  >
                    {lang === "ja"
                      ? "私たちが目指す水素"
                      : "The one we build toward"}
                  </p>
                )}
              </div>

              {/* interactive colour wheel + hover pop-up */}
              <div className="relative order-1 mx-auto w-[min(58vw,22rem)] lg:order-2 lg:w-[min(36vw,30rem)]">
                <svg
                  viewBox="0 0 320 320"
                  className="w-full overflow-visible"
                  role="group"
                  aria-label={t.title}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  <circle
                    cx="160"
                    cy="160"
                    r="146"
                    fill="none"
                    stroke="rgba(255,255,255,.12)"
                    strokeWidth="1"
                    strokeDasharray="3 7"
                    className="pointer-events-none origin-center animate-spin motion-reduce:animate-none"
                    style={{ animationDuration: "50s" }}
                  />
                  {gi >= 0 && (
                    <g className="pointer-events-none" aria-hidden>
                      <circle
                        cx={160 + 158 * Math.cos(gAngle)}
                        cy={160 + 158 * Math.sin(gAngle)}
                        r="10"
                        fill="none"
                        stroke="#4ade80"
                        className="rw-pulse"
                      />
                      <circle
                        cx={160 + 158 * Math.cos(gAngle)}
                        cy={160 + 158 * Math.sin(gAngle)}
                        r="4.5"
                        fill="#4ade80"
                      />
                    </g>
                  )}
                  {items.map((it, i) => {
                    const gap = 9;
                    const len = C / n - gap;
                    const act = i === ci;
                    const hov = i === hoveredIdx;
                    const isG = i === gi;
                    const col = vivid(it.hex);
                    return (
                      <circle
                        key={it.name}
                        cx="160"
                        cy="160"
                        r={R}
                        fill="none"
                        stroke={col}
                        strokeLinecap="butt"
                        strokeDasharray={`${len} ${C - len}`}
                        transform={`rotate(${-90 + (i * 360) / n + (gap / C) * 180} 160 160)`}
                        pointerEvents="visibleStroke"
                        role="button"
                        tabIndex={0}
                        aria-label={`${it.name} (${t.emissionsLabel}: ${it.impact})`}
                        aria-pressed={act}
                        onClick={() => goTo(i)}
                        onMouseEnter={() => setHoveredIdx(i)}
                        onFocus={() => setHoveredIdx(i)}
                        onBlur={() =>
                          setHoveredIdx((prev) => (prev === i ? null : prev))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            goTo(i);
                          }
                        }}
                        className="cursor-pointer focus:outline-none"
                        style={{
                          strokeWidth: act ? 40 : hov ? 30 : isG ? 28 : 20,
                          opacity: act
                            ? 1
                            : hov
                              ? 0.92
                              : isG
                                ? 0.78
                                : i < ci
                                  ? 0.7
                                  : 0.32,
                          filter: act
                            ? `drop-shadow(0 0 14px ${col})`
                            : hov
                              ? `drop-shadow(0 0 10px ${col})`
                              : isG
                                ? `drop-shadow(0 0 8px ${col})`
                                : "none",
                          transition:
                            "stroke-width .35s cubic-bezier(.16,1,.3,1), opacity .3s ease, filter .3s ease",
                        }}
                      />
                    );
                  })}
                  <circle
                    key={`rp-${ci}`}
                    cx="160"
                    cy="160"
                    r={R}
                    fill="none"
                    stroke={accent}
                    strokeWidth="3"
                    className="rw-ripple pointer-events-none"
                    style={{
                      transformBox: "fill-box",
                      transformOrigin: "center",
                    }}
                  />
                  <circle
                    key={`rq-${ci}`}
                    cx="160"
                    cy="160"
                    r={R}
                    fill="none"
                    stroke={accent}
                    strokeWidth="2"
                    className="rw-ripple pointer-events-none"
                    style={{
                      transformBox: "fill-box",
                      transformOrigin: "center",
                      animationDelay: ".2s",
                    }}
                  />
                  <circle
                    cx="160"
                    cy="160"
                    r="78"
                    style={{
                      filter: isGreen
                        ? "drop-shadow(0 0 18px rgba(74,222,128,.65))"
                        : "none",
                      transition: "filter .6s ease",
                    }}
                    fill="#04201a"
                    stroke="rgba(255,255,255,.1)"
                    className="pointer-events-none"
                  />
                  <text
                    x="160"
                    y="170"
                    textAnchor="middle"
                    style={{
                      fill: isGreen ? "#4ade80" : "#fff",
                      transition: "fill .5s ease",
                    }}
                    fontSize="46"
                    fontWeight="700"
                    className={`${display.className} pointer-events-none`}
                  >
                    H₂
                  </text>
                  <text
                    x="160"
                    key={ci}
                    y="196"
                    textAnchor="middle"
                    fill={accent}
                    fontSize="11"
                    className="pointer-events-none"
                    style={{
                      letterSpacing: "0.18em",
                      animation: "rw-wash .6s ease-out both",
                      textTransform: "uppercase",
                    }}
                  >
                    {ci + 1} / {n}
                  </text>
                </svg>

                {/* Hover / focus description pop-up */}
                {hoveredItem && hoveredIdx !== null && popoverPos && (
                  <div
                    role="tooltip"
                    className={`pointer-events-none absolute z-20 w-64 -translate-y-1/2 rounded-2xl border bg-[#04201a]/95 p-4 text-left shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-md transition-all duration-200 sm:w-72 ${
                      popoverPos.isRight
                        ? "left-1/2 -translate-x-1/2 sm:left-auto sm:right-[-1rem] sm:translate-x-0"
                        : "left-1/2 -translate-x-1/2 sm:left-[-1rem] sm:translate-x-0"
                    }`}
                    style={{
                      top: `${popoverPos.topPct}%`,
                      borderColor: `${hoveredAccent}66`,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{
                            background: hoveredAccent,
                            boxShadow: `0 0 12px ${hoveredAccent}`,
                          }}
                          aria-hidden
                        />
                        <span
                          className={`${display.className} truncate text-sm font-semibold text-white sm:text-base`}
                        >
                          {hoveredItem.name}
                        </span>
                      </div>
                      <span
                        className="shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium"
                        style={{
                          borderColor: `${hoveredAccent}66`,
                          background: `${hoveredAccent}22`,
                          color: "#f0fdf4",
                        }}
                      >
                        {hoveredItem.impact}
                      </span>
                    </div>

                    <p className="mt-2 text-pretty text-xs leading-5 text-white/80 sm:text-[13px]">
                      {hoveredItem.text}
                    </p>

                    <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2 text-[11px] text-emerald-300/90">
                      <span>
                        {String(hoveredIdx + 1).padStart(2, "0")} /{" "}
                        {String(n).padStart(2, "0")}
                      </span>
                      <span>
                        {hoveredIdx === ci ? activeLabel : clickJumpLabel}
                      </span>
                    </div>
                  </div>
                )}

                <p className="mt-2 text-center text-[11px] tracking-wide text-emerald-200/60">
                  {wheelHint}
                </p>

                {gi >= 0 && (
                  <button
                    type="button"
                    onClick={() => goTo(gi)}
                    className={`mx-auto mt-3 flex min-h-9 items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold text-emerald-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf ${
                      isGreen
                        ? "border-leaf/60 bg-leaf/15"
                        : "border-white/25 hover:border-leaf/60 hover:bg-leaf/10"
                    }`}
                  >
                    <span
                      aria-hidden
                      className="h-2 w-2 rounded-full bg-leaf shadow-[0_0_10px_#4ade80]"
                    />
                    {focusLabel} · {items[gi].name}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* ------------------------ progress controls ------------------------ */}
          <nav
            aria-label={t.title}
            className="absolute inset-x-0 bottom-3 z-10 flex items-center justify-center sm:bottom-5"
          >
            {Array.from({ length: n }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() =>
                  setHoveredIdx((prev) => (prev === i ? null : prev))
                }
                aria-label={`${items[i].name} (${stepWord} ${i + 1})`}
                aria-current={unit === i}
                className="group grid h-7 w-5 place-items-center focus-visible:outline-none sm:w-6"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 group-focus-visible:ring-2 group-focus-visible:ring-emerald-300 ${
                    unit === i
                      ? i === gi
                        ? "w-6 bg-leaf"
                        : "w-5 bg-emerald-400"
                      : i < unit
                        ? i === gi
                          ? "w-2.5 bg-leaf ring-2 ring-leaf/30"
                          : "w-1.5 bg-emerald-400/60"
                        : i === gi
                          ? "w-2.5 bg-leaf/80 ring-2 ring-leaf/30"
                          : "w-1.5 bg-white/30 group-hover:bg-white/60"
                  }`}
                />
              </button>
            ))}
          </nav>
          <div
            className="pointer-events-none absolute bottom-12 right-5 hidden text-xs font-medium text-emerald-200/80 transition-opacity duration-500 sm:block"
            style={{ opacity: unit === 0 ? 1 : 0 }}
          >
            {hint} ↓
          </div>
          <div
            ref={barRef}
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-gradient-to-r from-sky via-emerald-500 to-leaf"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </section>
  );
}
