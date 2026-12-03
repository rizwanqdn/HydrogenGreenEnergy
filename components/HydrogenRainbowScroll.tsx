"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { display } from "@/lib/fonts";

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

const INTRO_COPY: Record<"en" | "ja", { title: string; body: string }> = {
  en: {
    title: "Challenges of the ‘Hydrogen Rainbow’",
    body: "When hydrogen emerged as a promising future energy source, researchers began exploring ways to produce and mobilize it on a global scale. The ultimate goal is to produce Green Hydrogen with zero carbon emissions, a journey that has proven far from easy. To distinguish between production methods and their environmental impacts, the energy industry categorizes hydrogen by colour.",
  },
  ja: {
    title: "「水素レインボー」が示す課題",
    body: "水素が次世代エネルギーとして注目され始めたとき、研究者たちは地球規模での製造と供給の道を模索しました。最終目標はCO₂を一切排出しないグリーン水素の実現ですが、その道のりは決して平坦ではありません。製造方法と環境負荷の違いを明確にするため、エネルギー業界では水素をカラーで分類しています。",
  },
};

const LEVELS = [4, 2, 1, 5, 0, 3, 1, 0];
const AUTOPLAY_MS = 4800;

const vivid = (hex: string) =>
  hex.toLowerCase() === "#78350f" ? "#c2641a" : hex;

const RW_CSS = `
@keyframes rw-enter{
  0%{opacity:0;transform:translate3d(0,14px,0) scale(.98);filter:blur(4px)}
  100%{opacity:1;transform:none;filter:blur(0)}
}
@keyframes rw-grow{
  0%{transform:scaleY(0)}
  100%{transform:scaleY(1)}
}
@keyframes rw-ripple{
  0%{opacity:.55;transform:scale(.68)}
  100%{opacity:0;transform:scale(1.28)}
}
@keyframes rw-wash{
  0%{opacity:0}
  100%{opacity:1}
}
@keyframes rw-progress{
  0%{transform:scaleX(0)}
  100%{transform:scaleX(1)}
}
@keyframes rw-bubble{
  0%{transform:translate3d(0,0,0) scale(.6);opacity:0}
  20%{opacity:.65}
  100%{transform:translate3d(var(--bx,0px),-560px,0) scale(1.1);opacity:0}
}
@keyframes rw-badge{
  0%,100%{box-shadow:0 0 0 0 rgba(74,222,128,.5)}
  60%{box-shadow:0 0 0 10px rgba(74,222,128,0)}
}
.rw-enter{animation:rw-enter .5s cubic-bezier(.16,1,.3,1) var(--d,0ms) both}
.rw-grow{transform-origin:bottom;animation:rw-grow .5s cubic-bezier(.34,1.56,.64,1) both}
.rw-ripple{animation:rw-ripple 1s ease-out both}
.rw-wash{animation:rw-wash .65s ease-out both}
.rw-bubble{animation:rw-bubble var(--bt,7s) linear var(--bd,0s) infinite}
.rw-badge{animation:rw-badge 2.2s ease-out infinite}
.rw-progress{
  transform-origin:left center;
  animation:rw-progress ${AUTOPLAY_MS}ms linear forwards;
}
.rw-paused{animation-play-state:paused}
.rw-no-scrollbar::-webkit-scrollbar{display:none}
.rw-no-scrollbar{-ms-overflow-style:none;scrollbar-width:none}
@media (prefers-reduced-motion:reduce){
  .rw-enter,.rw-grow,.rw-wash,.rw-badge,.rw-progress{animation:none!important}
  .rw-ripple,.rw-bubble{display:none}
}
`;

const BUBBLES = Array.from({ length: 12 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 5 + ((i * 5) % 9),
  t: 6 + (i % 4) * 1.4,
  d: -(i * 0.8),
  bx: i % 2 ? 20 : -20,
}));

const R = 108;
const C = 2 * Math.PI * R;

export default function HydrogenRainbow({
  t,
  lang,
}: {
  t: RainbowCopy;
  lang: "en" | "ja";
  header?: ReactNode;
  headerImage?: HeaderImage | null;
}) {
  const items = t.items;
  const n = items.length;
  const gi = items.findIndex((i) => i.highlight);
  const intro = INTRO_COPY[lang];

  const [active, setActive] = useState(gi >= 0 ? gi : 0);
  const [hovered, setHovered] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHoveringStage, setIsHoveringStage] = useState(false);

  useEffect(() => {
    if (!isPlaying || isHoveringStage || n <= 1) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % n);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [isPlaying, isHoveringStage, n]);

  const ci = hovered !== null ? hovered : active;
  const item = items[ci] ?? items[0];
  const accent = vivid(item.hex);
  const level = LEVELS[ci] ?? (item.highlight ? 0 : 2);
  const isGreen = gi >= 0 && ci === gi;
  const gAngle = ((-90 + ((gi + 0.5) * 360) / n) * Math.PI) / 180;

  const focusLabel = lang === "ja" ? "私たちが目指す水素" : "Our focus";
  const playLabel = lang === "ja" ? "自動再生" : "Auto-play";
  const pauseLabel = lang === "ja" ? "一時停止" : "Paused";
  const prevLabel = lang === "ja" ? "前へ" : "Previous";
  const nextLabel = lang === "ja" ? "次へ" : "Next";

  const selectIndex = (i: number) => {
    setActive(i);
    setHovered(null);
  };

  return (
    <section
      id="rainbow"
      aria-label={intro.title}
      className="hx-mint border-t border-ink/5 py-12 sm:py-24"
    >
      <style dangerouslySetInnerHTML={{ __html: RW_CSS }} />

      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Interactive Motion Stage */}
        <div
          onMouseEnter={() => setIsHoveringStage(true)}
          onMouseLeave={() => {
            setIsHoveringStage(false);
            setHovered(null);
          }}
          className="hx-forest relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-white/10 p-4 text-white shadow-[0_24px_60px_-24px_rgba(4,32,26,0.65)] sm:rounded-[28px] sm:p-9 lg:min-h-[760px] lg:p-12"
        >
          {/* Ambient Colour Wash */}
          <div
            key={`wash-${ci}`}
            aria-hidden
            className="rw-wash pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(36rem 24rem at 80% 55%, ${accent}${isGreen ? "40" : "24"}, transparent 70%), radial-gradient(24rem 18rem at 10% 90%, ${accent}1a, transparent 70%)`,
            }}
          />

          {/* Rising Bubbles for Green Hydrogen */}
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
                      bottom: -16,
                      width: b.size,
                      height: b.size,
                      background:
                        "radial-gradient(circle at 30% 30%, rgba(255,255,255,.7), rgba(74,222,128,.2))",
                      "--bt": `${b.t}s`,
                      "--bd": `${b.d}s`,
                      "--bx": `${b.bx}px`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          )}

          {/* Intro Text Inside the Rainbow Card */}
          <div className="relative z-10 max-w-3xl">
            <p className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-300 sm:gap-2.5 sm:text-xs">
              <span className="hx-bar h-px w-6 sm:w-7" aria-hidden />
              {t.eyebrow}
            </p>
            <h2
              className={`${display.className} mt-3 text-left text-balance text-[1.875rem] font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-[3rem]`}
            >
              {intro.title}
            </h2>
            <p className="mt-2.5 text-pretty text-xs leading-6 text-white/75 sm:mt-3 sm:text-[15px] sm:leading-7">
              {intro.body}
            </p>
          </div>

          {/* Top Bar: Mobile-Scrollable Pill Rail + Motion Controls */}
          <div className="relative z-10 mt-5 flex flex-col gap-3 border-y border-white/10 py-3.5 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:py-5">
            <div
              role="tablist"
              aria-label={intro.title}
              className="rw-no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0"
            >
              {items.map((it, i) => {
                const col = vivid(it.hex);
                const selected = i === ci;
                return (
                  <button
                    key={it.name}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => selectIndex(i)}
                    onMouseEnter={() => setHovered(i)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-300 sm:gap-2 ${
                      selected
                        ? "border-white/30 bg-white/15 text-white shadow-sm"
                        : "border-white/10 bg-white/[0.04] text-white/65 hover:border-white/20 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full transition-transform duration-300 sm:h-2.5 sm:w-2.5"
                      style={{
                        background: col,
                        boxShadow: selected ? `0 0 10px ${col}` : "none",
                        transform: selected ? "scale(1.15)" : "scale(1)",
                      }}
                      aria-hidden
                    />
                    <span>{it.name}</span>
                    {it.highlight && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-leaf"
                        aria-hidden
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Play/Pause + Prev/Next */}
            <div className="flex items-center justify-between gap-1.5 sm:justify-end">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? pauseLabel : playLabel}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 text-[11px] font-medium text-white/80 transition hover:border-leaf/50 hover:text-white"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isPlaying ? "animate-pulse bg-leaf" : "bg-white/40"
                  }`}
                />
                <span>{isPlaying ? playLabel : pauseLabel}</span>
              </button>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label={prevLabel}
                  onClick={() => selectIndex((active - 1 + n) % n)}
                  className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:bg-white/15 hover:text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
                <button
                  type="button"
                  aria-label={nextLabel}
                  onClick={() => selectIndex((active + 1) % n)}
                  className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:bg-white/15 hover:text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Main Two-Column Body */}
          <div className="relative z-10 mt-6 grid items-center gap-6 sm:mt-8 sm:gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left: Frosted Detail Card + Quick-Scan Emissions Legend */}
            <div
              key={ci}
              aria-live="polite"
              className="order-2 rounded-2xl border border-white/10 bg-[#04201a]/55 p-4 backdrop-blur-md sm:p-6 lg:order-1 lg:col-span-7"
            >
              <div
                className="rw-enter flex flex-wrap items-center justify-between gap-2"
                style={{ "--d": "0ms" } as CSSProperties}
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-emerald-300/90 sm:text-xs">
                  {String(ci + 1).padStart(2, "0")} /{" "}
                  {String(n).padStart(2, "0")} · {t.eyebrow}
                </span>

                {item.highlight && (
                  <span className="rw-badge inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-sky to-leaf px-2.5 py-0.5 text-[11px] font-semibold text-[#04201a] sm:px-3 sm:py-1 sm:text-xs">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#04201a]" />
                    {focusLabel}
                  </span>
                )}
              </div>

              <h3
                className={`rw-enter ${display.className} mt-2.5 flex items-center gap-2.5 text-2xl font-semibold tracking-tight sm:mt-3 sm:gap-3 sm:text-4xl`}
                style={{ "--d": "60ms" } as CSSProperties}
              >
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-full sm:h-4 sm:w-4"
                  style={{
                    background: accent,
                    boxShadow: `0 0 20px ${accent}`,
                  }}
                  aria-hidden
                />
                <span
                  className={
                    isGreen
                      ? "bg-gradient-to-r from-sky to-leaf bg-clip-text text-transparent"
                      : "text-white"
                  }
                >
                  {item.name}
                </span>
              </h3>

              {/* Emissions Badge + Animated 5-Bar Meter */}
              <div
                className="rw-enter mt-3 flex flex-wrap items-center gap-2.5 sm:mt-4 sm:gap-3"
                style={{ "--d": "120ms" } as CSSProperties}
              >
                <span
                  className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium sm:px-3 sm:py-1 sm:text-xs"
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
                      className="rw-grow w-1.5 rounded-sm transition-colors duration-300 sm:w-2"
                      style={{
                        height: 6 + b * 3.5,
                        animationDelay: `${160 + b * 45}ms`,
                        background:
                          b <= level ? accent : "rgba(255,255,255,.15)",
                      }}
                    />
                  ))}
                </span>
              </div>

              <p
                className="rw-enter mt-3.5 text-pretty text-xs leading-6 text-white/80 sm:mt-4 sm:text-base sm:leading-7"
                style={{ "--d": "180ms" } as CSSProperties}
              >
                {item.text}
              </p>

              {/* Quick-Scan Emissions Legend */}
              <div className="mt-4 grid grid-cols-2 gap-1.5 border-t border-white/10 pt-3.5 sm:mt-5 sm:grid-cols-4 sm:gap-2 sm:pt-4">
                {items.map((it, idx) => {
                  const col = vivid(it.hex);
                  const isCurr = idx === ci;
                  return (
                    <button
                      key={it.name}
                      type="button"
                      onClick={() => selectIndex(idx)}
                      onMouseEnter={() => setHovered(idx)}
                      className={`flex flex-col rounded-xl border px-2.5 py-1.5 text-left transition sm:py-2 ${
                        isCurr
                          ? "border-white/25 bg-white/10"
                          : "border-white/5 bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.06]"
                      }`}
                    >
                      <span className="flex items-center gap-1.5 text-[11px] font-semibold text-white/90">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ background: col }}
                        />
                        <span className="truncate">{it.name}</span>
                      </span>
                      <span className="mt-0.5 truncate text-[10px] text-white/55">
                        {it.impact}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Interactive SVG Wheel */}
            <div className="relative order-1 mx-auto w-[min(66vw,15rem)] sm:w-[19rem] lg:order-2 lg:col-span-5 lg:w-[22rem]">
              <svg
                viewBox="0 0 300 300"
                className="w-full overflow-visible"
                role="group"
                aria-label={intro.title}
                onMouseLeave={() => setHovered(null)}
              >
                <circle
                  cx="150"
                  cy="150"
                  r="138"
                  fill="none"
                  stroke="rgba(255,255,255,.12)"
                  strokeWidth="1"
                  strokeDasharray="3 7"
                  className="pointer-events-none origin-center animate-spin motion-reduce:animate-none"
                  style={{ animationDuration: "45s" }}
                />

                {gi >= 0 && (
                  <g className="pointer-events-none" aria-hidden>
                    <circle
                      cx={150 + 148 * Math.cos(gAngle)}
                      cy={150 + 148 * Math.sin(gAngle)}
                      r="4"
                      fill="#4ade80"
                    />
                  </g>
                )}

                {items.map((it, i) => {
                  const gap = 8;
                  const len = C / n - gap;
                  const act = i === ci;
                  const isG = i === gi;
                  const col = vivid(it.hex);
                  return (
                    <circle
                      key={it.name}
                      cx="150"
                      cy="150"
                      r={R}
                      fill="none"
                      stroke={col}
                      strokeLinecap="butt"
                      strokeDasharray={`${len} ${C - len}`}
                      transform={`rotate(${-90 + (i * 360) / n + (gap / C) * 180} 150 150)`}
                      pointerEvents="visibleStroke"
                      role="button"
                      tabIndex={0}
                      aria-label={`${it.name} (${t.emissionsLabel}: ${it.impact})`}
                      aria-pressed={act}
                      onClick={() => selectIndex(i)}
                      onMouseEnter={() => setHovered(i)}
                      onFocus={() => setHovered(i)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          selectIndex(i);
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                      style={{
                        strokeWidth: act ? 36 : isG ? 24 : 18,
                        opacity: act ? 1 : isG ? 0.78 : 0.42,
                        filter: act ? `drop-shadow(0 0 14px ${col})` : "none",
                        transition:
                          "stroke-width .35s cubic-bezier(.16,1,.3,1), opacity .25s ease, filter .3s ease",
                      }}
                    />
                  );
                })}

                <circle
                  key={`rp-${ci}`}
                  cx="150"
                  cy="150"
                  r={R}
                  fill="none"
                  stroke={accent}
                  strokeWidth="2.5"
                  className="rw-ripple pointer-events-none"
                  style={{
                    transformBox: "fill-box",
                    transformOrigin: "center",
                  }}
                />

                <circle
                  cx="150"
                  cy="150"
                  r="72"
                  fill="#04201a"
                  stroke="rgba(255,255,255,.12)"
                  className="pointer-events-none"
                  style={{
                    filter: isGreen
                      ? "drop-shadow(0 0 18px rgba(74,222,128,.6))"
                      : "none",
                    transition: "filter .4s ease",
                  }}
                />
                <text
                  x="150"
                  y="158"
                  textAnchor="middle"
                  fontSize="40"
                  fontWeight="700"
                  className={`${display.className} pointer-events-none`}
                  style={{
                    fill: isGreen ? "#4ade80" : "#ffffff",
                    transition: "fill .4s ease",
                  }}
                >
                  H₂
                </text>
                <text
                  x="150"
                  y="182"
                  textAnchor="middle"
                  fill={accent}
                  fontSize="11"
                  className="pointer-events-none font-mono uppercase tracking-[0.18em]"
                >
                  {ci + 1} / {n}
                </text>
              </svg>
            </div>
          </div>

          {/* Bottom Auto-Play Progress Bar */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/10">
            <div
              key={`prog-${active}-${isPlaying}`}
              className={`rw-progress h-full bg-gradient-to-r from-sky via-emerald-400 to-leaf ${
                !isPlaying || isHoveringStage ? "rw-paused" : ""
              }`}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
