"use client";

import Image, { type StaticImageData } from "next/image";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as RKeyboardEvent,
  type ReactNode,
} from "react";

type RainbowItem = {
  name: string;
  hex: string;
  impact: string;
  text: string;
  highlight?: boolean;
};

type RainbowContent = {
  emissionsLabel: string;
  items: RainbowItem[];
  endToEnd: {
    eyebrow: string;
    title: string;
    desc: string;
    chain: string[];
    hurdlesTitle: string;
    hurdles: { n: string; title: string; text: string }[];
  };
};

export type HeaderImage = {
  src: string | StaticImageData;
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

/** Order matches CONTENT.rainbow.items: gray, blue, turquoise, brown/black, pink, yellow, white, green */
const SOURCES = {
  en: [
    "Natural gas + steam",
    "Natural gas + CO₂ capture",
    "Natural gas pyrolysis",
    "Coal gasification",
    "Nuclear energy",
    "Grid electricity",
    "Underground reservoirs",
    "Water + solar & wind",
  ],
  ja: [
    "天然ガス＋水蒸気",
    "天然ガス＋CO₂回収",
    "天然ガスの熱分解",
    "石炭のガス化",
    "原子力",
    "系統電力",
    "地下の貯留層",
    "水＋太陽光・風力",
  ],
} as const;

const TONES = [
  "bad",
  "mid",
  "good",
  "bad",
  "mid",
  "mid",
  "neutral",
  "good",
] as const;
type Tone = (typeof TONES)[number];

const LEVEL_CLS: Record<Tone, string> = {
  bad: "bg-rose-500",
  mid: "bg-amber-500",
  good: "bg-emerald-500",
  neutral: "bg-slate-300",
};
const LEVEL_N: Record<Tone, number> = { bad: 3, mid: 2, good: 1, neutral: 3 };

const UI = {
  en: {
    hint: "Pick a colour to see how it is made",
    prev: "Previous colour",
    next: "Next colour",
    pause: "Pause auto-play",
    play: "Resume auto-play",
    of: "of",
    feed: "Feed",
    process: "Process",
    output: "Output",
    energy: "Energy",
    material: "Material",
    h2: "Hydrogen",
    notice: "What to notice",
  },
  ja: {
    hint: "色を選ぶと製造方法が表示されます",
    prev: "前の色",
    next: "次の色",
    pause: "自動再生を停止",
    play: "自動再生を再開",
    of: "/",
    feed: "原料",
    process: "プロセス",
    output: "生成物",
    energy: "エネルギー",
    material: "原料",
    h2: "水素",
    notice: "注目ポイント",
  },
} as const;

/* ------------------------------------------------------------------ */
/* Icons (24px grid, 1.6 stroke, lucide-style paths)                   */
/* ------------------------------------------------------------------ */

type IconKey =
  | "flame"
  | "drop"
  | "mountain"
  | "zap"
  | "atom"
  | "sun"
  | "db"
  | "flask"
  | "cloud"
  | "gem"
  | "wind";

const ICONS: Record<IconKey, ReactNode> = {
  flame: (
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  ),
  drop: (
    <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
  ),
  mountain: <path d="m8 3 4 8 5-5 5 15H2L8 3z" />,
  zap: <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />,
  atom: (
    <>
      <circle cx="12" cy="12" r="1" />
      <path d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z" />
      <path d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </>
  ),
  db: (
    <>
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5v14a9 3 0 0 0 18 0V5" />
      <path d="M3 12a9 3 0 0 0 18 0" />
    </>
  ),
  flask: (
    <>
      <path d="M10 2v7.53a2 2 0 0 1-.21.9L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.07-10.12a2 2 0 0 1-.21-.9V2" />
      <path d="M8.5 2h7M7 16h10" />
    </>
  ),
  cloud: <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />,
  gem: (
    <>
      <path d="M6 3h12l4 6-10 13L2 9Z" />
      <path d="M11 3 8 9l4 13 4-13-3-6M2 9h20" />
    </>
  ),
  wind: (
    <>
      <path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2" />
      <path d="M9.6 4.6A2 2 0 1 1 11 8H2" />
      <path d="M12.6 19.4A2 2 0 1 0 14 16H2" />
    </>
  ),
};

function Icon({
  k,
  className = "h-6 w-6",
}: {
  k: IconKey;
  className?: string;
}) {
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
      {ICONS[k]}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Process data                                                        */
/* ------------------------------------------------------------------ */

/** Inputs flagged `e` are energy (electricity), the rest are materials. */
type Mode = "emit" | "capture" | "solid" | "o2" | "none";
type In = { t: string; ic: IconKey; e?: boolean };
type Flow = {
  inputs: In[];
  process: string;
  by: { mode: Mode; label: string };
  note: string;
};

const FLOW: Record<"en" | "ja", Flow[]> = {
  en: [
    {
      inputs: [
        { t: "Natural gas", ic: "flame" },
        { t: "Steam", ic: "drop" },
      ],
      process: "Steam methane\nreforming",
      by: { mode: "emit", label: "CO₂ to air" },
      note: "All the CO₂ from the reaction is released to the air",
    },
    {
      inputs: [
        { t: "Natural gas", ic: "flame" },
        { t: "Steam", ic: "drop" },
      ],
      process: "Reforming\n+ CO₂ capture",
      by: { mode: "capture", label: "CO₂ stored\nunderground" },
      note: "Most CO₂ is caught and stored, but capture is never complete",
    },
    {
      inputs: [{ t: "Natural gas", ic: "flame" }],
      process: "Methane\npyrolysis",
      by: { mode: "solid", label: "Solid carbon" },
      note: "Carbon leaves as a solid instead of a gas",
    },
    {
      inputs: [
        { t: "Coal", ic: "mountain" },
        { t: "Steam + O₂", ic: "drop" },
      ],
      process: "Coal\ngasification",
      by: { mode: "emit", label: "CO₂ to air" },
      note: "Coal carries the most carbon, so it releases the most CO₂",
    },
    {
      inputs: [
        { t: "Nuclear power", ic: "atom", e: true },
        { t: "Water", ic: "drop" },
      ],
      process: "Electrolysis",
      by: { mode: "o2", label: "Oxygen" },
      note: "The reaction makes no CO₂, and the footprint depends on the power plant",
    },
    {
      inputs: [
        { t: "Grid power", ic: "zap", e: true },
        { t: "Water", ic: "drop" },
      ],
      process: "Electrolysis",
      by: { mode: "o2", label: "Oxygen" },
      note: "The reaction is clean, but the CO₂ depends on what powers the grid",
    },
    {
      inputs: [{ t: "Underground\nreservoir", ic: "db" }],
      process: "Drill and\nseparate",
      by: { mode: "none", label: "" },
      note: "The hydrogen already exists underground, so it is collected, not made",
    },
    {
      inputs: [
        { t: "Solar and wind", ic: "sun", e: true },
        { t: "Water", ic: "drop" },
      ],
      process: "Electrolysis",
      by: { mode: "o2", label: "Oxygen" },
      note: "Clean power splits water, and oxygen is the only by-product",
    },
  ],
  ja: [
    {
      inputs: [
        { t: "天然ガス", ic: "flame" },
        { t: "水蒸気", ic: "drop" },
      ],
      process: "水蒸気\n改質",
      by: { mode: "emit", label: "CO₂を大気へ" },
      note: "反応で出るCO₂はすべて大気へ放出されます",
    },
    {
      inputs: [
        { t: "天然ガス", ic: "flame" },
        { t: "水蒸気", ic: "drop" },
      ],
      process: "改質＋\nCO₂回収",
      by: { mode: "capture", label: "CO₂を地下に\n貯留" },
      note: "CO₂の大半は回収・貯留されますが、回収は完全ではありません",
    },
    {
      inputs: [{ t: "天然ガス", ic: "flame" }],
      process: "メタン\n熱分解",
      by: { mode: "solid", label: "固体炭素" },
      note: "炭素は気体ではなく固体として取り出されます",
    },
    {
      inputs: [
        { t: "石炭", ic: "mountain" },
        { t: "水蒸気＋O₂", ic: "drop" },
      ],
      process: "石炭\nガス化",
      by: { mode: "emit", label: "CO₂を大気へ" },
      note: "石炭は炭素が多く、CO₂の排出量が最も大きくなります",
    },
    {
      inputs: [
        { t: "原子力発電", ic: "atom", e: true },
        { t: "水", ic: "drop" },
      ],
      process: "水電解",
      by: { mode: "o2", label: "酸素" },
      note: "反応自体はCO₂を出さず、排出量は発電所によって決まります",
    },
    {
      inputs: [
        { t: "系統電力", ic: "zap", e: true },
        { t: "水", ic: "drop" },
      ],
      process: "水電解",
      by: { mode: "o2", label: "酸素" },
      note: "反応自体はクリーンですが、CO₂は系統電力の電源構成しだいです",
    },
    {
      inputs: [{ t: "地下の\n貯留層", ic: "db" }],
      process: "採掘・\n分離",
      by: { mode: "none", label: "" },
      note: "水素はすでに地下にあるため、作らずに採取します",
    },
    {
      inputs: [
        { t: "太陽光・風力", ic: "sun", e: true },
        { t: "水", ic: "drop" },
      ],
      process: "水電解",
      by: { mode: "o2", label: "酸素" },
      note: "クリーンな電力で水を分解し、副生成物は酸素だけです",
    },
  ],
};

const ENERGY = "#d97706";
const MATERIAL = "#64748b";
const H2C = "#0f766e";
const BY: Record<Mode, { c: string; ic: IconKey }> = {
  emit: { c: "#78716c", ic: "cloud" },
  capture: { c: "#059669", ic: "db" },
  solid: { c: "#44403c", ic: "gem" },
  o2: { c: "#0ea5e9", ic: "wind" },
  none: { c: "#78716c", ic: "cloud" },
};

/* ------------------------------------------------------------------ */
/* Animated beam diagram                                               */
/* ------------------------------------------------------------------ */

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

type Beam = { from: string; to: string; color: string; delay: number };
type Geo = Beam & { d: string; sx: number; ex: number };

function Node({
  reg,
  ring,
  size = "md",
  fill,
  children,
  label,
  strong,
  delay = 0,
  glow,
}: {
  reg: (el: HTMLDivElement | null) => void;
  ring: string;
  size?: "md" | "lg";
  fill?: string;
  children: ReactNode;
  label?: string;
  strong?: boolean;
  delay?: number;
  glow?: boolean;
}) {
  const dim =
    size === "lg" ? "h-20 w-20 sm:h-24 sm:w-24" : "h-14 w-14 sm:h-16 sm:w-16";
  return (
    <div
      className="rb-node flex flex-col items-center"
      style={{ "--d": `${delay}ms` } as CSSProperties}
    >
      <div
        ref={reg}
        className={`grid place-items-center rounded-full border-2 bg-white shadow-sm ${dim}${glow ? " rb-glow" : ""}`}
        style={{
          borderColor: ring,
          backgroundColor: fill ?? "#fff",
          color: ring,
        }}
      >
        {children}
      </div>
      {label && (
        <span
          className={`mt-2 max-w-[92px] whitespace-pre-line text-center text-xs leading-4 sm:max-w-[120px] sm:text-[13px] ${
            strong ? "font-semibold text-ink" : "font-medium text-ink/75"
          }`}
        >
          {label}
        </span>
      )}
    </div>
  );
}

function Stage({
  flow,
  hex,
  still,
  ui,
  label,
}: {
  flow: Flow;
  hex: string;
  still: boolean;
  ui: (typeof UI)[keyof typeof UI];
  label: string;
}) {
  const uid = useId().replace(/:/g, "");
  const boxRef = useRef<HTMLDivElement>(null);
  const nodes = useRef<Record<string, HTMLDivElement | null>>({});
  const reg = (k: string) => (el: HTMLDivElement | null) => {
    nodes.current[k] = el;
  };
  const hasBy = flow.by.mode !== "none";
  const by = BY[flow.by.mode];

  const specs = useMemo<Beam[]>(
    () => [
      ...flow.inputs.map((x, i) => ({
        from: `in${i}`,
        to: "rx",
        color: x.e ? ENERGY : MATERIAL,
        delay: i * 0.3,
      })),
      { from: "rx", to: "h2", color: H2C, delay: 1.2 },
      ...(hasBy ? [{ from: "rx", to: "by", color: by.c, delay: 1.2 }] : []),
    ],
    [flow, hasBy, by.c],
  );

  const [geo, setGeo] = useState<{ w: number; h: number; p: Geo[] }>({
    w: 0,
    h: 0,
    p: [],
  });

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const calc = () => {
      const b = box.getBoundingClientRect();
      const p = specs.flatMap((s): Geo[] => {
        const a = nodes.current[s.from]?.getBoundingClientRect();
        const z = nodes.current[s.to]?.getBoundingClientRect();
        if (!a || !z) return [];
        const sx = a.left + a.width / 2 - b.left;
        const sy = a.top + a.height / 2 - b.top;
        const ex = z.left + z.width / 2 - b.left;
        const ey = z.top + z.height / 2 - b.top;
        const mx = (sx + ex) / 2;
        return [
          {
            ...s,
            sx,
            ex,
            d: `M${sx},${sy} C${mx},${sy} ${mx},${ey} ${ex},${ey}`,
          },
        ];
      });
      setGeo({ w: b.width, h: b.height, p });
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(box);
    return () => ro.disconnect();
  }, [specs]);

  const BW = 70; // glow length in px
  const legend = [
    ...(flow.inputs.some((i) => !i.e) ? [{ c: MATERIAL, l: ui.material }] : []),
    ...(flow.inputs.some((i) => i.e) ? [{ c: ENERGY, l: ui.energy }] : []),
    { c: H2C, l: ui.h2 },
    ...(hasBy ? [{ c: by.c, l: flow.by.label.replace("\n", " ") }] : []),
  ];

  return (
    <div role="group" aria-label={label}>
      {/* column headings */}
      <div className="grid grid-cols-3 px-2 text-center text-xs text-ink/50 sm:px-8">
        {[ui.feed, ui.process, ui.output].map((h, i) => (
          <span key={h}>
            <span className="tabular-nums text-ink/35">{i + 1}</span> {h}
          </span>
        ))}
      </div>

      <div
        ref={boxRef}
        className="relative mt-4 grid min-h-[280px] grid-cols-3 items-center px-2 pb-2 sm:px-8"
      >
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0"
          width={geo.w}
          height={geo.h}
        >
          <defs>
            {geo.p.map((p, i) => (
              <linearGradient
                key={i}
                id={`bm-${uid}-${i}`}
                gradientUnits="userSpaceOnUse"
                x1={p.sx - BW}
                x2={p.sx}
                y1={0}
                y2={0}
              >
                <stop offset="0" stopColor={p.color} stopOpacity="0" />
                <stop offset="0.5" stopColor={p.color} stopOpacity="1" />
                <stop offset="1" stopColor={p.color} stopOpacity="0" />
                {!still && (
                  <>
                    <animate
                      attributeName="x1"
                      values={`${p.sx - BW};${p.ex}`}
                      dur="2.4s"
                      begin={`${p.delay}s`}
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="x2"
                      values={`${p.sx};${p.ex + BW}`}
                      dur="2.4s"
                      begin={`${p.delay}s`}
                      repeatCount="indefinite"
                    />
                  </>
                )}
              </linearGradient>
            ))}
          </defs>
          {geo.p.map((p, i) => (
            <g key={i} fill="none" strokeLinecap="round">
              <path
                d={p.d}
                strokeWidth={2}
                pathLength={1}
                className={`rb-draw ${still ? "stroke-ink/25" : "stroke-ink/10"}`}
                style={{ animationDelay: `${0.3 + p.delay * 0.5}s` }}
              />
              {!still && (
                <path
                  d={p.d}
                  strokeWidth={2.5}
                  stroke={`url(#bm-${uid}-${i})`}
                />
              )}
            </g>
          ))}
        </svg>

        {/* feed */}
        <div className="relative z-10 flex flex-col items-center gap-5">
          {flow.inputs.map((x, i) => (
            <Node
              key={x.t}
              reg={reg(`in${i}`)}
              delay={150 + i * 120}
              ring={x.e ? ENERGY : MATERIAL}
              label={x.t}
            >
              <Icon k={x.ic} />
            </Node>
          ))}
        </div>

        {/* process */}
        <div className="relative z-10 flex flex-col items-center">
          <Node
            reg={reg("rx")}
            delay={600}
            ring={hex}
            size="lg"
            fill={`color-mix(in srgb, ${hex} 16%, white)`}
            label={flow.process}
            strong
          >
            <span className="text-ink">
              <Icon k="flask" className="h-8 w-8 sm:h-10 sm:w-10" />
            </span>
          </Node>
        </div>

        {/* output */}
        <div className="relative z-10 flex flex-col items-center gap-5">
          <Node
            reg={reg("h2")}
            ring={H2C}
            fill={H2C}
            label={ui.h2}
            strong
            delay={1050}
            glow
          >
            <span className="text-xl font-semibold text-white sm:text-2xl">
              H₂
            </span>
          </Node>
          {hasBy && (
            <Node
              reg={reg("by")}
              ring={by.c}
              label={flow.by.label}
              delay={1200}
            >
              <Icon k={by.ic} />
            </Node>
          )}
        </div>
      </div>

      <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-ink/55">
        {legend.map((it) => (
          <li key={it.l} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: it.c }}
            />
            {it.l}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const AUTO_MS = 9000;

/* Entrance + selection animations. Everything is gated on [data-seen] (set once
   the section scrolls into view) and switched off for reduced-motion users.
   Nodes only scale/fade (never translate) so the beam geometry that is measured
   from their centres stays correct while they animate. */
const RB_CSS = `
@keyframes rb-rise{from{opacity:0;transform:translate3d(0,24px,0) scale(.97)}to{opacity:1;transform:none}}
@keyframes rb-slide{from{opacity:0;transform:translate3d(var(--x,64px),0,0)}to{opacity:1;transform:none}}
@keyframes rb-pop{0%{opacity:0;transform:scale(.4)}60%{opacity:1;transform:scale(1.1)}100%{opacity:1;transform:none}}
@keyframes rb-txt{from{opacity:0;transform:translate3d(0,8px,0)}to{opacity:1;transform:none}}
@keyframes rb-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes rb-glow{0%,100%{box-shadow:0 0 0 0 rgba(15,118,110,.45)}60%{box-shadow:0 0 0 14px rgba(15,118,110,0)}}
.rb-in,.rb-node{opacity:0}
.rb-draw{stroke-dasharray:1;stroke-dashoffset:1}
[data-seen="true"] .rb-in{animation:.85s cubic-bezier(.16,1,.3,1) var(--d,0ms) both}
[data-seen="true"] .rb-rise{animation-name:rb-rise}
[data-seen="true"] .rb-slide{animation-name:rb-slide}
[data-seen="true"] .rb-node{animation:rb-pop .7s cubic-bezier(.34,1.56,.64,1) var(--d,0ms) both}
[data-seen="true"] .rb-draw{animation:rb-draw .9s ease-out both}
.rb-tick{animation:rb-pop .55s cubic-bezier(.34,1.56,.64,1) both}
.rb-txt{animation:rb-txt .45s cubic-bezier(.16,1,.3,1) both}
.rb-glow{animation:rb-glow 2.4s ease-out 1.8s infinite}
@media (prefers-reduced-motion:reduce){
.rb-in,.rb-node{opacity:1;animation:none!important}
.rb-draw{stroke-dasharray:none;stroke-dashoffset:0;animation:none!important}
.rb-tick,.rb-txt,.rb-glow{animation:none}
}
`;

export default function HydrogenRainbow({
  t,
  lang,
  header,
  headerImage,
}: {
  t: RainbowContent;
  lang: "en" | "ja";
  header: ReactNode;
  headerImage?: HeaderImage | null;
}) {
  const ui = UI[lang];
  const n = t.items.length;
  const [sel, setSel] = useState(0);
  const [auto, setAuto] = useState(true);
  const still = useStill();
  const listRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);

  /* start the entrance animations once, when the section scrolls into view */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const img =
    headerImage === undefined ? DEFAULT_HEADER_IMAGE[lang] : headerImage;

  useEffect(() => {
    if (!auto || still) return;
    const id = setInterval(() => setSel((s) => (s + 1) % n), AUTO_MS);
    return () => clearInterval(id);
  }, [auto, still, n]);

  /* keep the active pill centred in the scrolling row, without moving the page */
  useEffect(() => {
    const l = listRef.current;
    const el = document.getElementById(`rb-tab-${sel}`);
    if (l && el)
      l.scrollTo({
        left: el.offsetLeft - (l.clientWidth - el.offsetWidth) / 2,
        behavior: still ? "auto" : "smooth",
      });
  }, [sel, still]);

  const pick = (i: number) => {
    setAuto(false);
    setSel(((i % n) + n) % n);
  };

  const onKey = (e: RKeyboardEvent) => {
    const d =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (!d) return;
    e.preventDefault();
    const i = (((sel + d) % n) + n) % n;
    pick(i);
    requestAnimationFrame(() =>
      document.getElementById(`rb-tab-${i}`)?.focus(),
    );
  };

  const c = t.items[sel];
  const tone = TONES[sel];
  const flow = FLOW[lang][sel];
  const flowLabel = `${flow.inputs
    .map((i) => i.t)
    .join(" + ")
    .replace(/\n/g, " ")} → ${flow.process.replace(/\n/g, " ")} → H₂${
    flow.by.label ? ` + ${flow.by.label.replace(/\n/g, " ")}` : ""
  }`;
  const iconBtn =
    "grid h-11 w-11 place-items-center rounded-full border border-line text-ink transition-[background-color,transform] duration-150 hover:bg-mist active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
  const ctl = (path: string) => (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={path} />
    </svg>
  );

  return (
    <section
      id="rainbow"
      ref={sectionRef}
      data-seen={seen}
      className="hx-mint py-16 sm:py-24 lg:py-32"
    >
      <style>{RB_CSS}</style>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Split header: copy on left, challenges illustration on right */}
        {img ? (
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">{header}</div>

            <div className="lg:col-span-5">
              <div>
                <figure
                  className="rb-in rb-slide overflow-hidden rounded-3xl border border-line bg-white"
                  style={{ "--d": "200ms" } as CSSProperties}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-mist sm:aspect-[16/10] lg:aspect-[4/3]">
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="(min-width: 1024px) 40vw, 100vw"
                      className="object-cover"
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
          </div>
        ) : (
          header
        )}

        {/* pill tabs */}
        <div>
          <p
            className="rb-in rb-rise mt-10 text-sm text-ink/50 sm:mt-14"
            style={{ "--d": "100ms" } as CSSProperties}
          >
            {ui.hint}
          </p>
          <div
            ref={listRef}
            role="tablist"
            aria-label={t.emissionsLabel}
            onKeyDown={onKey}
            className="relative -mx-5 mt-3 flex gap-1.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {t.items.map((it, i) => {
              const on = i === sel;
              return (
                <button
                  key={it.name}
                  id={`rb-tab-${i}`}
                  role="tab"
                  type="button"
                  tabIndex={on ? 0 : -1}
                  aria-selected={on}
                  aria-controls="rb-panel"
                  onClick={() => pick(i)}
                  style={{ "--d": `${150 + i * 55}ms` } as CSSProperties}
                  className={`rb-in rb-rise inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm transition-[background-color,border-color,color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                    on
                      ? "border-ink bg-ink font-medium text-white"
                      : "border-line bg-white/70 text-ink/70 hover:bg-white hover:text-ink"
                  }`}
                >
                  <span
                    aria-hidden
                    className="h-3 w-3 rounded-full ring-1 ring-black/15"
                    style={{ backgroundColor: it.hex }}
                  />
                  {it.name}
                </button>
              );
            })}
          </div>
        </div>

        <div
          id="rb-panel"
          role="tabpanel"
          aria-labelledby={`rb-tab-${sel}`}
          className="mt-5"
        >
          {/* stage card */}
          <div
            className="rb-in rb-rise relative overflow-hidden rounded-3xl border border-line bg-white"
            style={{ "--d": "250ms" } as CSSProperties}
          >
            {auto && !still && (
              <span
                key={`p-${sel}`}
                aria-hidden
                className="hx-fill absolute inset-x-0 top-0 h-0.5 bg-ink/50"
                style={{ animationDuration: `${AUTO_MS}ms` }}
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-7">
              <div className="flex min-w-0 items-center gap-3.5">
                <span
                  aria-hidden
                  key={sel}
                  className="rb-tick h-10 w-10 shrink-0 rounded-full ring-4 ring-black/5"
                  style={{ backgroundColor: c.hex }}
                />
                <div key={sel} className="rb-txt min-w-0">
                  <h3 className="text-balance text-xl font-semibold tracking-tight sm:text-2xl">
                    {c.name}
                  </h3>
                  <p className="text-sm text-ink/60">{SOURCES[lang][sel]}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="mr-1 text-xs font-medium tabular-nums tracking-widest text-ink/45">
                  {String(sel + 1).padStart(2, "0")} {ui.of}{" "}
                  {String(n).padStart(2, "0")}
                </span>
                {!still && (
                  <button
                    type="button"
                    aria-label={auto ? ui.pause : ui.play}
                    aria-pressed={!auto}
                    onClick={() => setAuto((a) => !a)}
                    className={iconBtn}
                  >
                    {ctl(auto ? "M9 5v14M15 5v14" : "M8 5l11 7-11 7z")}
                  </button>
                )}
                <button
                  type="button"
                  aria-label={ui.prev}
                  onClick={() => pick(sel - 1)}
                  className={iconBtn}
                >
                  {ctl("M15 5l-7 7 7 7")}
                </button>
                <button
                  type="button"
                  aria-label={ui.next}
                  onClick={() => pick(sel + 1)}
                  className={iconBtn}
                >
                  {ctl("M9 5l7 7-7 7")}
                </button>
              </div>
            </div>

            {/* dotted grid keeps the diagram area quiet and gives the beams depth */}
            <div
              key={sel}
              className="hx-swap border-t border-line pb-5 pt-5 sm:pb-6"
              style={{
                backgroundImage:
                  "radial-gradient(circle, rgba(15,23,42,0.08) 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            >
              <Stage
                flow={flow}
                hex={c.hex}
                still={still}
                ui={ui}
                label={flowLabel}
              />
            </div>
          </div>

          {/* bento */}
          <div
            key={`b-${sel}`}
            className="hx-swap mt-3 grid gap-3 md:grid-cols-3"
          >
            <div
              className="rb-in rb-slide rounded-3xl border border-line bg-white p-5 sm:p-7 md:col-span-2"
              style={{ "--x": "-36px", "--d": "60ms" } as CSSProperties}
            >
              <p className="text-sm text-ink/50">{ui.notice}</p>
              <p className="mt-2 text-pretty text-lg font-medium leading-7 sm:text-xl sm:leading-8">
                {flow.note}
              </p>
              <p className="mt-3 text-pretty text-[15px] leading-7 text-ink/70 sm:text-base sm:leading-8">
                {c.text}
              </p>
            </div>

            <div
              className="rb-in rb-slide rounded-3xl border border-line bg-white p-5 sm:p-7"
              style={{ "--x": "36px", "--d": "140ms" } as CSSProperties}
            >
              <p className="text-sm text-ink/50">{t.emissionsLabel}</p>
              <div className="mt-4 flex gap-1.5" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className={`h-2 flex-1 rounded-full ${
                      i < LEVEL_N[tone] ? LEVEL_CLS[tone] : "bg-ink/10"
                    }`}
                  />
                ))}
              </div>
              <p className="mt-4 text-balance text-xl font-semibold tracking-tight">
                {c.impact}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
