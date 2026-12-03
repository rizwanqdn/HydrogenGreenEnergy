"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type TouchEvent as ReactTouchEvent,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import SectionHeader from "@/components/SectionHeader";
import { display } from "@/lib/fonts";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";
type Category = "all" | "road" | "rail-sea";

type PhotoItem = {
  id: string;
  src: string;
  alt: string;
  category: Exclude<Category, "all">;
  categoryLabel: string;
  badge: string;
  location: string;
  title: string;
  text: string;
  detail: string;
  stat: string;
  span: string;
};

type BusCopy = {
  eyebrow: string;
  title: string;
  desc: string;
  specs: readonly { value: string; label: string }[];
  hint: string;
};

type GridCopy = {
  eyebrow: string;
  title: string;
  desc: string;
  bus: BusCopy;
  galleryEyebrow: string;
  filters: { id: Category; label: string }[];
  inspect: string;
  close: string;
  prev: string;
  next: string;
  play: string;
  pause: string;
  featuredLabel: string;
  photos: PhotoItem[];
};

const AUTOPLAY_MS = 6000;

const COPY: Record<"en" | "ja", GridCopy> = {
  en: {
    eyebrow: "Applications in motion",
    title: "Where green hydrogen is already at work",
    desc: "From urban fuel-cell sedans and hydrogen motorcycles to off-road buggies, regional hybrid rail, and autonomous ocean vessels—explore clean hydrogen across every terrain.",
    bus: {
      eyebrow: "Toyota Fuel Cell Bus",
      title: "Toyota's hydrogen bus: public transit with zero emissions.",
      desc: "Fuel-cell buses refuel in minutes, run silently all day, and emit nothing but water vapour—bringing green hydrogen from production plants straight to city streets.",
      specs: [
        { value: "0 g", label: "Tailpipe CO₂" },
        { value: "~15 min", label: "Refuelling time" },
        { value: "400+ km", label: "Daily range" },
      ],
      hint: "Scroll to drive",
    },
    galleryEyebrow: "More sectors in motion",
    filters: [
      { id: "all", label: "All sectors" },
      { id: "road", label: "Road & off-road" },
      { id: "rail-sea", label: "Rail & marine" },
    ],
    inspect: "Inspect photo",
    close: "Close preview",
    prev: "Previous photo",
    next: "Next photo",
    play: "Resume motion",
    pause: "Pause motion",
    featuredLabel: "Live Motion Spotlight",
    photos: [
      {
        id: "fcv-sedan",
        src: "/images/hydrogen-fcv-sedan.jpg",
        alt: "Blue Toyota Mirai hydrogen fuel-cell sedan parked on a modern Japanese city street at dusk",
        category: "road",
        categoryLabel: "Urban Mobility",
        badge: "Zero CO₂",
        location: "Tokyo · City Streets",
        title: "Fuel-cell passenger sedan",
        text: "Whisper-quiet zero-emission driving with rapid 3-minute refuelling.",
        detail:
          "Modern fuel-cell electric vehicles (FCVs) like the Toyota Mirai combine long-distance cruising range with only pure water vapour at the tailpipe, ideal for dense metropolitan commutes.",
        stat: "3 min fill · 650+ km",
        span: "lg:col-span-7 lg:min-h-[420px]",
      },
      {
        id: "motorcycle",
        src: "/images/hydrogen-motorcycle.jpg",
        alt: "Kawasaki hydrogen-powered sport touring motorcycle riding along a scenic mountain road",
        category: "road",
        categoryLabel: "Two-Wheeler",
        badge: "H₂ Combustion",
        location: "Mountain Touring",
        title: "Hydrogen sport motorcycle",
        text: "Next-generation hydrogen internal combustion engineered for spirited riding.",
        detail:
          "Developed under Japan's HySE initiative, Kawasaki's hydrogen-powered motorcycle preserves the mechanical feel and sound of combustion while eliminating carbon emissions.",
        stat: "Supercharged H₂ ICE",
        span: "lg:col-span-5 lg:min-h-[420px]",
      },
      {
        id: "offroad-buggy",
        src: "/images/hydrogen-offroad-buggy.jpg",
        alt: "Kawasaki hydrogen-powered off-road UTV buggy tackling a rugged mountain dirt trail",
        category: "road",
        categoryLabel: "Off-Road & Utility",
        badge: "All-Terrain H₂",
        location: "Endurance Trails",
        title: "Hydrogen off-road buggy",
        text: "High-torque hydrogen propulsion proven in rugged off-road environments.",
        detail:
          "Built to test compact hydrogen engines under extreme dust, incline, and endurance conditions, proving clean mobility beyond paved highways.",
        stat: "Compact H₂ Powertrain",
        span: "lg:col-span-4 lg:min-h-[380px]",
      },
      {
        id: "hybrid-train",
        src: "/images/hydrogen-hybrid-train.jpg",
        alt: "JR East HYBARI blue and white hydrogen hybrid commuter train on rail tracks",
        category: "rail-sea",
        categoryLabel: "Regional Rail",
        badge: "H₂ + Battery",
        location: "Japan Rail Network",
        title: "Hydrogen hybrid rail",
        text: "Decarbonising non-electrified regional train lines without overhead wires.",
        detail:
          "JR East's HYBARI (Hydrogen-Hybrid Advanced Rail Vehicle for Innovation) pairs hydrogen fuel cells with high-output storage batteries to replace diesel railcars cleanly.",
        stat: "Zero Overhead Catenary",
        span: "lg:col-span-4 lg:min-h-[380px]",
      },
      {
        id: "energy-observer",
        src: "/images/hydrogen-energy-observer.jpg",
        alt: "Energy Observer autonomous hydrogen catamaran with solar panels and wind turbines sailing at sunset",
        category: "rail-sea",
        categoryLabel: "Ocean Marine",
        badge: "100% Autonomous",
        location: "Global Oceans",
        title: "Autonomous hydrogen vessel",
        text: "Self-sufficient maritime navigation generating green hydrogen directly from seawater.",
        detail:
          "Energy Observer combines solar arrays, vertical wind turbines, and onboard electrolysis to produce and store its own zero-emission hydrogen fuel across global voyages.",
        stat: "Solar · Wind · H₂",
        span: "lg:col-span-4 lg:min-h-[380px]",
      },
    ],
  },
  ja: {
    eyebrow: "活用事例ギャラリー",
    title: "すでに動き出しているグリーン水素の現場",
    desc: "都市部を走る燃料電池セダンや水素モーターサイクル、オフロードバギー、水素ハイブリッド鉄道、自律型水素船舶まで。あらゆる領域で進む水素モビリティをご覧ください。",
    bus: {
      eyebrow: "トヨタ 燃料電池バス",
      title: "トヨタの水素バスが、都市の公共交通をゼロエミッションに。",
      desc: "燃料電池バスはわずか数分で充填を完了し、静かに一日中走行。排出するのは水蒸気だけです。グリーン水素を製造拠点からそのまま街の日常へ届けます。",
      specs: [
        { value: "0 g", label: "走行時CO₂排出" },
        { value: "約15分", label: "水素充填時間" },
        { value: "400 km+", label: "航続距離" },
      ],
      hint: "スクロールして表示",
    },
    galleryEyebrow: "その他の水素モビリティ",
    filters: [
      { id: "all", label: "すべて" },
      { id: "road", label: "ロード・オフロード" },
      { id: "rail-sea", label: "鉄道・海運" },
    ],
    inspect: "写真を拡大",
    close: "プレビューを閉じる",
    prev: "前の写真",
    next: "次の写真",
    play: "再生",
    pause: "一時停止",
    featuredLabel: "モーション・スポットライト",
    photos: [
      {
        id: "fcv-sedan",
        src: "/images/hydrogen-fcv-sedan.jpg",
        alt: "夕暮れの日本の都市街路に停車する青いトヨタMIRAI燃料電池セダン",
        category: "road",
        categoryLabel: "都市モビリティ",
        badge: "CO₂ ゼロ",
        location: "東京 · 都市街路",
        title: "燃料電池乗用車（FCV）",
        text: "約3分の急速充填と静粛性を両立するゼロエミッション・セダン。",
        detail:
          "トヨタMIRAIをはじめとする燃料電池自動車は、長い航続距離と短い充填時間を実現し、走行時に排出するのは水蒸気のみです。",
        stat: "充填3分 · 航続650km+",
        span: "lg:col-span-7 lg:min-h-[420px]",
      },
      {
        id: "motorcycle",
        src: "/images/hydrogen-motorcycle.jpg",
        alt: "山岳ワインディングロードを走行するカワサキ水素エンジン・モーターサイクル",
        category: "road",
        categoryLabel: "二輪モビリティ",
        badge: "水素エンジン",
        location: "マウンテン・ツーリング",
        title: "水素スポーツバイク",
        text: "走る歓びと脱炭素を両立する次世代の水素内燃機関モーターサイクル。",
        detail:
          "HySEプロジェクトのもとで開発された水素エンジン二輪車は、内燃機関ならではの鼓動感と操作性を維持しながらCO₂排出を大幅に削減します。",
        stat: "過給水素エンジン",
        span: "lg:col-span-5 lg:min-h-[420px]",
      },
      {
        id: "offroad-buggy",
        src: "/images/hydrogen-offroad-buggy.jpg",
        alt: "山岳ダートコースを走破するカワサキ水素オフロードバギー",
        category: "road",
        categoryLabel: "オフロード",
        badge: "全地形対応 H₂",
        location: "エンデュランス・トレイル",
        title: "水素オフロードバギー",
        text: "過酷な未舗装路で実証される高トルクな小型水素パワートレイン。",
        detail:
          "急勾配や悪路といった過酷な環境下での耐久試験を通じて、舗装路を超えたあらゆるフィールドでの水素モビリティの可能性を実証しています。",
        stat: "小型高出力 H₂エンジン",
        span: "lg:col-span-4 lg:min-h-[380px]",
      },
      {
        id: "hybrid-train",
        src: "/images/hydrogen-hybrid-train.jpg",
        alt: "青と白のカラーリングをまとったJR東日本の水素ハイブリッド電車HYBARI",
        category: "rail-sea",
        categoryLabel: "地域鉄道",
        badge: "水素＋蓄電池",
        location: "国内鉄道路線",
        title: "水素ハイブリッド車両",
        text: "架線のない非電化路線をクリーンに走行する次世代の鉄道車両。",
        detail:
          "JR東日本のHYBARIは、水素燃料電池と大容量蓄電池を組み合わせることで、従来のディーゼル気動車に代わるゼロエミッション輸送を実現します。",
        stat: "非電化路線の脱炭素化",
        span: "lg:col-span-4 lg:min-h-[380px]",
      },
      {
        id: "energy-observer",
        src: "/images/hydrogen-energy-observer.jpg",
        alt: "夕焼けの海を航行する太陽光パネルと風力タービン搭載の水素実験船エナジー・オブザーバー",
        category: "rail-sea",
        categoryLabel: "外航海運",
        badge: "完全自律航行",
        location: "グローバル航路",
        title: "自律型グリーン水素船舶",
        text: "海水と自然エネルギーから船上で水素を自給する次世代カタマラン。",
        detail:
          "太陽光発電・垂直軸風力タービン・船上水電解装置を統合し、航行しながらグリーン水素を生成・貯蔵するゼロエミッション海洋実証船です。",
        stat: "太陽光・風力・水素",
        span: "lg:col-span-4 lg:min-h-[380px]",
      },
    ],
  },
};
function BusScrollShowcase({ bus }: { bus: BusCopy }) {
  const sectionRef = useRef<HTMLDivElement>(null);

  const reduceMotion = useReducedMotion();

  // Starts while the section is still entering, so there is no blank screen
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.8", "end end"],
  });

  const spring = useSpring(scrollYProgress, {
    stiffness: 70,
    damping: 22,
    mass: 0.5,
    restDelta: 0.0005,
  });
  // Reduced motion: show the finished state
  const smooth = useTransform(spring, (v) => (reduceMotion ? 1 : v));

  // Bus approaches from the distance: small and far, then large, driving in from the left
  const busScale = useTransform(smooth, [0, 0.75], [0.25, 1]);
  const busX = useTransform(smooth, [0, 0.75], ["-35%", "0%"]);
  const busY = useTransform(smooth, [0, 0.75], ["-18%", "0%"]);
  const busOpacity = useTransform(smooth, [0, 0.18], [0, 1]);

  // Right-side title, description and specs
  const copyOpacity = useTransform(smooth, [0.35, 0.65], [0, 1]);
  const copyX = useTransform(smooth, [0.35, 0.65], [44, 0]);
  const specsOpacity = useTransform(smooth, [0.55, 0.8], [0, 1]);
  const specsY = useTransform(smooth, [0.55, 0.8], [22, 0]);

  return (
    <div
      id="hydrogen-buses"
      ref={sectionRef}
      className="relative h-[200vh] bg-[#04201a] text-white sm:h-[240vh]"
      aria-label={bus.eyebrow}
    >
      <div className="sticky top-0 flex h-[100dvh] w-full items-center overflow-hidden">
        {/* Ambient emerald glow behind the bus */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-[-10%] top-1/2 h-[420px] w-[520px] -translate-y-1/2 rounded-full bg-emerald-400/15 blur-[110px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#04201a] to-transparent sm:h-32"
        />

        {/* 2-Column Layout: Left = Scroll-Driven Bus, Right = Title & Description */}
        <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-4 pb-12 sm:px-8 sm:pb-0 lg:grid-cols-12 lg:gap-10">
          {/* RIGHT SIDE (desktop): Titles, Description & Specs */}
          <div className="lg:col-span-5">
            <motion.div
              style={{ opacity: copyOpacity, x: copyX }}
              className="will-change-transform"
            >
              <p className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-emerald-300 backdrop-blur-sm sm:px-3.5 sm:text-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {bus.eyebrow}
              </p>

              <h3 className="mt-4 text-balance text-2xl font-semibold tracking-tight text-white sm:mt-5 sm:text-5xl sm:leading-[1.1]">
                {bus.title}
              </h3>

              <p className="mt-3 text-pretty text-sm leading-6 text-white/80 sm:mt-4 sm:text-base sm:leading-7">
                {bus.desc}
              </p>
            </motion.div>

            {/* Compact Specs */}
            <motion.dl
              style={{ opacity: specsOpacity, y: specsY }}
              className="mt-6 grid grid-cols-3 gap-2.5 border-t border-white/15 pt-5 will-change-transform sm:mt-8 sm:gap-4 sm:pt-6"
            >
              {bus.specs.map((s) => (
                <div key={s.label}>
                  <dt className="bg-gradient-to-r from-sky to-leaf bg-clip-text text-lg font-semibold tabular-nums text-transparent sm:text-2xl">
                    {s.value}
                  </dt>
                  <dd className="mt-0.5 text-[11px] leading-tight text-white/70 sm:mt-1 sm:text-sm">
                    {s.label}
                  </dd>
                </div>
              ))}
            </motion.dl>
          </div>

          {/* LEFT SIDE (desktop): Bus grows in on scroll */}
          <div className="relative flex items-center justify-center lg:order-first lg:col-span-7 lg:justify-start">
            <motion.div
              style={{ x: busX, y: busY, scale: busScale, opacity: busOpacity }}
              className="relative w-full max-w-[760px] origin-bottom will-change-transform"
            >
              {/* Lit floor, so the photo shadow reads on the dark background */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-[-5%] bottom-[-8%] h-1/2 bg-[radial-gradient(closest-side,rgba(52,211,153,0.4),transparent)]"
              />
              <Image
                src="/images/hydrogen-bus-shadow.webp"
                alt={bus.eyebrow}
                width={1594}
                height={1001}
                priority
                sizes="(max-width: 1024px) 100vw, 760px"
                className="relative h-auto w-full select-none object-contain"
              />
            </motion.div>
          </div>
        </div>

        {/* Bottom Scroll Progress Indicator */}
        <div className="pointer-events-none absolute bottom-5 left-4 right-4 z-10 mx-auto flex max-w-7xl items-center gap-3 sm:bottom-6 sm:left-8 sm:right-8 sm:gap-4">
          <span className="shrink-0 text-[10px] font-medium uppercase tracking-[0.2em] text-emerald-200/75 sm:text-[11px]">
            {bus.hint}
          </span>
          <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/15">
            <motion.div
              style={{ scaleX: smooth }}
              className="h-full origin-left bg-gradient-to-r from-sky via-emerald-400 to-leaf"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
const layerTransform = (p: number) =>
  `translate3d(${(1 - Math.min(1, p * 1.35)) * 12}%, 0, 0) scale(${1.02 + p * 0.06})`;

const PHOTO_GRID_CSS = `
@keyframes pg-card-in{
  0%{opacity:0;transform:translate3d(0,30px,0) scale(.96);filter:blur(6px)}
  100%{opacity:1;transform:none;filter:blur(0)}
}
@keyframes pg-ken-burns{
  0%{transform:scale(1.02) translate3d(0,0,0)}
  100%{transform:scale(1.11) translate3d(-1.5%,-1%,0)}
}
@keyframes pg-stage-enter{
  0%{opacity:0;transform:scale(1.03);filter:blur(4px)}
  100%{opacity:1;transform:scale(1);filter:blur(0)}
}
@keyframes pg-text-rise{
  0%{opacity:0;transform:translate3d(0,14px,0)}
  100%{opacity:1;transform:none}
}
@keyframes pg-progress{
  0%{transform:scaleX(0)}
  100%{transform:scaleX(1)}
}
@keyframes pg-modal-in{
  0%{opacity:0;transform:scale(.96) translate3d(0,10px,0)}
  100%{opacity:1;transform:none}
}
@keyframes pg-backdrop-in{
  0%{opacity:0}
  100%{opacity:1}
}
.pg-card{
  opacity:0;
  --mx:50%;
  --my:50%;
  --rx:0deg;
  --ry:0deg;
  transform-style:preserve-3d;
}
.pg-grid[data-seen="true"] .pg-card{
  animation:pg-card-in .78s cubic-bezier(.16,1,.3,1) var(--pg-delay,0ms) both;
}
.pg-card-tilt{
  transition:transform .35s cubic-bezier(.22,1,.36,1);
  will-change:transform;
}
@media (hover: hover) and (pointer: fine){
  .pg-card:hover .pg-card-tilt{
    transform:perspective(1100px) rotateX(var(--rx)) rotateY(var(--ry)) translate3d(0,-3px,0);
  }
}
.pg-card-glow{
  background:radial-gradient(460px circle at var(--mx) var(--my),rgba(52,211,153,.42),rgba(56,189,248,.2) 32%,transparent 62%);
}
.pg-card-sheen{
  background:radial-gradient(380px circle at var(--mx) var(--my),rgba(255,255,255,.16),transparent 58%);
}
.pg-ken-burns{
  animation:pg-ken-burns 8s ease-out forwards;
  will-change:transform;
}
.pg-stage-enter{
  animation:pg-stage-enter .65s cubic-bezier(.16,1,.3,1) both;
}
.pg-text-rise{
  animation:pg-text-rise .55s cubic-bezier(.16,1,.3,1) both;
}
.pg-progress-bar{
  transform-origin:left center;
  animation:pg-progress ${AUTOPLAY_MS}ms linear forwards;
}
.pg-progress-paused{
  animation-play-state:paused;
}
.pg-modal{animation:pg-modal-in .35s cubic-bezier(.16,1,.3,1) both}
.pg-backdrop{animation:pg-backdrop-in .25s ease-out both}
.pg-no-scrollbar::-webkit-scrollbar{display:none}
.pg-no-scrollbar{-ms-overflow-style:none;scrollbar-width:none}
@media (prefers-reduced-motion:reduce){
  .pg-card{opacity:1!important;filter:none!important;transform:none!important}
  .pg-grid[data-seen="true"] .pg-card,.pg-ken-burns,.pg-stage-enter,.pg-text-rise,.pg-progress-bar,.pg-modal,.pg-backdrop{animation:none!important}
  .pg-card:hover .pg-card-tilt{transform:none!important}
}
`;

export default function HydrogenPhotoGrid({ lang }: { lang: "en" | "ja" }) {
  const t = COPY[lang];
  const [mounted, setMounted] = useState(false);
  const [filter, setFilter] = useState<Category>("all");
  const [seen, setSeen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [spotIndex, setSpotIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHoveringStage, setIsHoveringStage] = useState(false);

  const gridRef = useRef<HTMLDivElement>(null);
  const busSectionRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const visiblePhotos = useMemo(() => {
    if (filter === "all") return t.photos;
    return t.photos.filter((p) => p.category === filter);
  }, [filter, t.photos]);

  const safeSpotIndex = spotIndex % Math.max(visiblePhotos.length, 1);
  const spotlightPhoto = visiblePhotos[safeSpotIndex] ?? visiblePhotos[0];

  const activeIndex = useMemo(
    () => (activeId ? visiblePhotos.findIndex((p) => p.id === activeId) : -1),
    [activeId, visiblePhotos],
  );
  const activePhoto = activeIndex >= 0 ? visiblePhotos[activeIndex] : null;

  // Scroll-scrubbed Toyota Fuel Cell Bus animation
  useEffect(() => {
    const section = busSectionRef.current;
    const video = videoRef.current;
    const layer = layerRef.current;
    const bar = barRef.current;
    if (!section || !video || !layer || !bar) return;

    const items = Array.from(
      section.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    const STEP = 0.06;
    const SPAN = 0.14;
    const ease = (x: number) => x * x * (3 - 2 * x);

    const paint = (p: number) => {
      layer.style.transform = layerTransform(p);
      bar.style.transform = `scaleX(${p})`;
      items.forEach((el, i) => {
        const k = ease(Math.min(1, Math.max(0, (p - i * STEP) / SPAN)));
        el.style.opacity = String(k);
        el.style.transform = `translate3d(${(1 - k) * -40}px, 0, 0)`;
      });
    };

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reducedMotion) {
      paint(1);
      return;
    }

    let targetProgress = 0;
    let currentProgress = 0;
    let rafId = 0;

    const updateTarget = () => {
      const rect = section.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) return;
      targetProgress = Math.min(1, Math.max(0, -rect.top / scrollable));
    };

    const tick = () => {
      currentProgress += (targetProgress - currentProgress) * 0.1;
      if (Math.abs(targetProgress - currentProgress) < 0.0005) {
        currentProgress = targetProgress;
      }

      paint(currentProgress);

      if (
        !video.seeking &&
        video.readyState >= 2 &&
        Number.isFinite(video.duration)
      ) {
        const targetTime = currentProgress * video.duration;
        if (Math.abs(video.currentTime - targetTime) > 0.008) {
          video.currentTime = targetTime;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    video.load();
    updateTarget();
    paint(0);
    rafId = requestAnimationFrame(tick);

    window.addEventListener("scroll", updateTarget, { passive: true });
    window.addEventListener("resize", updateTarget);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateTarget);
      window.removeEventListener("resize", updateTarget);
    };
  }, []);

  useEffect(() => {
    setSpotIndex(0);
  }, [filter]);

  useEffect(() => {
    if (
      !isPlaying ||
      isHoveringStage ||
      activePhoto ||
      visiblePhotos.length <= 1
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setSpotIndex((prev) => (prev + 1) % visiblePhotos.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [isPlaying, isHoveringStage, activePhoto, visiblePhotos.length]);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -30px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const stepPhoto = useCallback(
    (dir: -1 | 1) => {
      if (activeIndex < 0 || visiblePhotos.length === 0) return;
      const next =
        (activeIndex + dir + visiblePhotos.length) % visiblePhotos.length;
      setActiveId(visiblePhotos[next].id);
    },
    [activeIndex, visiblePhotos],
  );

  useEffect(() => {
    if (!activePhoto) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveId(null);
      else if (e.key === "ArrowRight") stepPhoto(1);
      else if (e.key === "ArrowLeft") stepPhoto(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [activePhoto, stepPhoto]);

  const handleCardPointer = (e: ReactMouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * 6;
    const ry = (px - 0.5) * 6;
    e.currentTarget.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    e.currentTarget.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
  };

  const handleCardLeave = (e: ReactMouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  const handleTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 45) {
      stepPhoto(dx < 0 ? 1 : -1);
    }
  };

  return (
    <section
      id="applications"
      className="relative overflow-x-clip border-t border-ink/5 bg-gradient-to-b from-white via-[#f5fbf8] to-[#eef9f3]"
      aria-label={t.eyebrow}
    >
      <style dangerouslySetInnerHTML={{ __html: PHOTO_GRID_CSS }} />

      {/* Subtle atmospheric glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 top-16 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl sm:h-96 sm:w-96"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 bottom-20 h-72 w-72 rounded-full bg-sky/10 blur-3xl sm:h-96 sm:w-96"
      />

      {/* 02 Section Heading */}
      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-14 sm:px-8 sm:pb-12 sm:pt-24 lg:pt-28">
        <SectionHeader index="02" eyebrow={t.eyebrow} title={t.title}>
          {t.desc}
        </SectionHeader>
      </div>

      {/* Scroll-Scrubbed Toyota Fuel Cell Bus Showcase */}
      <div
        id="hydrogen-buses"
        ref={busSectionRef}
        className="relative h-[220vh] bg-[#04201a] text-white sm:h-[260vh]"
        aria-label={t.bus.eyebrow}
      >
        <div className="sticky top-0 flex h-[100dvh] w-full items-center overflow-hidden">
          {/* Scrubbed Video Layer */}
          <div
            ref={layerRef}
            className="absolute inset-y-0 -left-[15%] right-0 will-change-transform"
          >
            <video
              ref={videoRef}
              src="/videos/hydrogen-bus-scroll.mp4"
              muted
              playsInline
              preload="auto"
              className="h-full w-full object-cover object-center"
            />
          </div>

          {/* Mobile-safe dark emerald scrim */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04201a] via-[#04201a]/75 to-[#04201a]/35 lg:bg-gradient-to-r lg:from-[#04201a] lg:via-[#04201a]/60 lg:to-transparent"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#04201a] to-transparent sm:h-32"
          />

          <BusScrollShowcase bus={t.bus} />

          {/* Bottom Scroll Progress Indicator */}
          <div className="pointer-events-none absolute bottom-5 left-4 right-4 z-10 mx-auto flex max-w-7xl items-center gap-3 sm:bottom-6 sm:left-8 sm:right-8 sm:gap-4">
            <span className="shrink-0 text-[10px] font-medium uppercase tracking-[0.2em] text-emerald-200/75 sm:text-[11px]">
              {t.bus.hint}
            </span>
            <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/15">
              <div
                ref={barRef}
                className="h-full origin-left bg-gradient-to-r from-sky via-emerald-400 to-leaf"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Motion Spotlight & Filterable Photo Showcase */}
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-24 lg:py-28">
        {/* Sub-bar + Mobile-Scrollable Filter Pills */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-emerald-800/80">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {t.galleryEyebrow}
          </p>

          <div
            role="tablist"
            aria-label={t.eyebrow}
            className="pg-no-scrollbar flex w-full items-center gap-1.5 overflow-x-auto rounded-2xl border border-emerald-900/10 bg-white/85 p-1.5 shadow-sm backdrop-blur-md sm:w-fit"
          >
            {t.filters.map((f) => {
              const selected = filter === f.id;
              const count =
                f.id === "all"
                  ? t.photos.length
                  : t.photos.filter((p) => p.category === f.id).length;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setFilter(f.id)}
                  className={`hx-press inline-flex min-h-9 shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-300 sm:min-h-10 sm:px-4 sm:text-[13px] ${
                    selected
                      ? "bg-[#04201a] text-white shadow-[0_8px_20px_-6px_rgba(4,32,26,0.45)]"
                      : "text-ink/65 hover:bg-emerald-950/5 hover:text-ink"
                  }`}
                >
                  <span>{f.label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      selected ? "text-leaf" : "text-ink/40"
                    }`}
                  >
                    {String(count).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Cinematic Auto-Playing Motion Spotlight Stage */}
        {spotlightPhoto && (
          <div
            onMouseEnter={() => setIsHoveringStage(true)}
            onMouseLeave={() => setIsHoveringStage(false)}
            className="relative mt-6 overflow-hidden rounded-[24px] border border-emerald-900/15 bg-[#04201a] shadow-[0_24px_60px_-24px_rgba(4,32,26,0.55)] sm:mt-8 sm:rounded-[30px]"
          >
            <div className="relative flex min-h-[450px] w-full flex-col justify-between overflow-hidden sm:aspect-[21/9] sm:min-h-[440px]">
              {/* Ken Burns Animated Image */}
              <div
                key={`${filter}-${spotlightPhoto.id}`}
                className="pg-stage-enter absolute inset-0"
              >
                <Image
                  src={spotlightPhoto.src}
                  alt={spotlightPhoto.alt}
                  fill
                  priority
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  className="pg-ken-burns object-cover object-center"
                />
              </div>

              {/* Scrims */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04201a] via-[#04201a]/60 to-[#04201a]/45 lg:bg-gradient-to-r lg:from-[#04201a]/90 lg:via-[#04201a]/45 lg:to-transparent"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04201a]/95 via-transparent to-[#04201a]/40"
              />

              {/* Top HUD */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 p-4 sm:p-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#04201a]/65 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white/90 backdrop-blur-md">
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-leaf opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-leaf" />
                  </span>
                  <span className="truncate">{t.featuredLabel}</span>
                  <span className="h-3 w-px bg-white/20" aria-hidden />
                  <span className="font-mono text-leaf tabular-nums">
                    {String(safeSpotIndex + 1).padStart(2, "0")}/
                    {String(visiblePhotos.length).padStart(2, "0")}
                  </span>
                </div>

                {/* Play/Pause & Expand */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    aria-label={isPlaying ? t.pause : t.play}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-[#04201a]/65 px-3 text-xs font-medium text-white/85 backdrop-blur-md transition hover:border-leaf/50 hover:text-white sm:h-9 sm:px-3.5"
                  >
                    {isPlaying ? (
                      <svg
                        viewBox="0 0 24 24"
                        className="h-3.5 w-3.5 fill-current"
                      >
                        <rect x="6" y="5" width="4" height="14" rx="1" />
                        <rect x="14" y="5" width="4" height="14" rx="1" />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        className="h-3.5 w-3.5 fill-current"
                      >
                        <path d="M8 5.14v14l11-7-11-7z" />
                      </svg>
                    )}
                    <span className="hidden sm:inline">
                      {isPlaying ? t.pause : t.play}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveId(spotlightPhoto.id)}
                    aria-label={`${spotlightPhoto.title} — ${t.inspect}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/15 px-3 text-xs font-semibold text-emerald-100 backdrop-blur-md transition hover:bg-emerald-400/25 sm:h-9 sm:px-3.5"
                  >
                    <span>{t.inspect}</span>
                    <svg
                      viewBox="0 0 24 24"
                      className="h-3.5 w-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M7 17 17 7" />
                      <path d="M8 7h9v9" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Bottom Content Overlay (Flex flow prevents overlap on mobile) */}
              <div className="relative z-10 mt-auto flex flex-col justify-end gap-4 p-4 pt-10 sm:gap-5 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
                <div
                  key={`copy-${spotlightPhoto.id}`}
                  className="pg-text-rise max-w-xl"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-400/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-200 sm:text-[11px]">
                      {spotlightPhoto.badge}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/75 sm:text-[11px]">
                      {spotlightPhoto.location} · {spotlightPhoto.stat}
                    </span>
                  </div>
                  <h3
                    className={`${display.className} mt-2 text-xl font-semibold leading-tight text-white sm:mt-2.5 sm:text-4xl`}
                  >
                    {spotlightPhoto.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-3 text-pretty text-xs leading-5 text-white/80 sm:mt-2 sm:line-clamp-none sm:text-base sm:leading-6">
                    {spotlightPhoto.detail}
                  </p>
                </div>

                {/* Interactive Filmstrip Selector */}
                <div className="pg-no-scrollbar flex max-w-full items-center gap-2 overflow-x-auto pb-1">
                  {visiblePhotos.map((item, idx) => {
                    const isCurrent = idx === safeSpotIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSpotIndex(idx)}
                        aria-label={item.title}
                        aria-current={isCurrent ? "true" : undefined}
                        className={`group/thumb relative h-10 w-16 shrink-0 overflow-hidden rounded-lg border transition-all duration-300 sm:h-12 sm:w-20 sm:rounded-xl ${
                          isCurrent
                            ? "scale-105 border-leaf ring-2 ring-leaf/40"
                            : "border-white/20 opacity-60 hover:opacity-100"
                        }`}
                      >
                        <Image
                          src={item.src}
                          alt={item.alt}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                        {isCurrent && (
                          <span
                            key={`prog-${filter}-${safeSpotIndex}-${isPlaying}`}
                            className={`pg-progress-bar absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-sky to-leaf ${
                              !isPlaying || isHoveringStage
                                ? "pg-progress-paused"
                                : ""
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bento / 3D-Tilt Motion Photo Grid */}
        <div
          key={filter}
          ref={gridRef}
          data-seen={seen}
          className="pg-grid mt-5 grid grid-cols-1 gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-5 lg:grid-cols-12 lg:gap-6"
        >
          {visiblePhotos.map((item, i) => {
            const spanClass =
              filter === "all"
                ? item.span
                : visiblePhotos.length === 2
                  ? "lg:col-span-6 lg:min-h-[400px]"
                  : "lg:col-span-4 lg:min-h-[390px]";

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                onMouseMove={handleCardPointer}
                onMouseLeave={handleCardLeave}
                style={{ "--pg-delay": `${i * 80}ms` } as CSSProperties}
                aria-label={`${item.title} — ${t.inspect}`}
                className={`pg-card group relative flex min-h-[290px] w-full flex-col justify-between overflow-hidden rounded-[22px] bg-[#04201a] p-[1px] text-left shadow-[0_22px_50px_-24px_rgba(4,32,26,0.42)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600 sm:min-h-[360px] sm:rounded-[26px] ${spanClass}`}
              >
                <span
                  aria-hidden
                  className="pg-card-glow pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />

                <div className="pg-card-tilt relative flex h-full w-full flex-1 flex-col justify-between overflow-hidden rounded-[21px] bg-[#04201a] sm:rounded-[25px]">
                  <div className="absolute inset-0 overflow-hidden">
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 58vw"
                      className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-[1.07] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  </div>

                  <div
                    aria-hidden
                    className="pg-card-sheen pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />

                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#04201a]/55 via-transparent to-[#04201a]/95"
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#04201a]/90 via-[#04201a]/45 to-transparent transition-opacity duration-500 group-hover:opacity-95"
                  />

                  {/* Top HUD pills */}
                  <div className="relative z-10 flex items-start justify-between gap-2 p-4 sm:gap-3 sm:p-6">
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#04201a]/60 px-2.5 py-1 text-[10px] font-medium text-white/90 backdrop-blur-md sm:gap-2 sm:px-3 sm:py-1.5 sm:text-[11px]">
                      <span className="font-mono text-leaf tabular-nums">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="h-3 w-px bg-white/20" aria-hidden />
                      <span className="tracking-wide">
                        {item.categoryLabel}
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-[#04201a]/60 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-emerald-200 backdrop-blur-md sm:px-3 sm:py-1.5 sm:text-[11px]">
                      <span
                        aria-hidden
                        className="h-1.5 w-1.5 rounded-full bg-leaf shadow-[0_0_8px_#4ade80]"
                      />
                      {item.badge}
                    </div>
                  </div>

                  {/* Bottom Frosted Content Dock */}
                  <div className="relative z-10 mt-auto p-4 sm:p-6">
                    <div className="flex items-end justify-between gap-3 rounded-2xl border border-white/10 bg-[#04201a]/60 p-3.5 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:border-emerald-400/30 group-hover:bg-[#04201a]/75 sm:gap-4 sm:p-5">
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-emerald-300/90 sm:text-[11px]">
                          {item.location}
                        </p>
                        <h3
                          className={`${display.className} mt-1 text-lg font-semibold leading-snug text-white sm:text-2xl`}
                        >
                          {item.title}
                        </h3>
                        <p className="mt-1 text-pretty text-xs leading-5 text-white/75 sm:mt-1.5 sm:text-sm sm:leading-6">
                          {item.text}
                        </p>
                      </div>

                      <span
                        aria-hidden
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/20 bg-white/10 text-white transition-all duration-300 group-hover:scale-105 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-sky group-hover:to-leaf group-hover:text-[#04201a] sm:h-10 sm:w-10"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M7 17 17 7" />
                          <path d="M8 7h9v9" />
                        </svg>
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Photo Lightbox Modal via Portal (with Mobile Swipe) */}
      {mounted &&
        activePhoto &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            className="pg-backdrop fixed inset-0 z-[9999] flex items-center justify-center bg-[#04201a]/90 p-3 backdrop-blur-xl sm:p-6"
            onClick={() => setActiveId(null)}
          >
            <div
              className="pg-modal relative max-h-[92dvh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-white/15 bg-[#062a22] text-white shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85)] sm:rounded-3xl"
              onClick={(e) => e.stopPropagation()}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {/* Top Bar */}
              <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-white/10 bg-[#062a22]/95 px-4 py-3 backdrop-blur-md sm:px-6 sm:py-3.5">
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <span className="shrink-0 font-mono text-xs text-leaf tabular-nums">
                    {String(activeIndex + 1).padStart(2, "0")} /{" "}
                    {String(visiblePhotos.length).padStart(2, "0")}
                  </span>
                  <span
                    className="h-3.5 w-px shrink-0 bg-white/15"
                    aria-hidden
                  />
                  <span className="truncate text-xs font-medium text-white/75">
                    {activePhoto.categoryLabel} · {activePhoto.location}
                  </span>
                </div>

                <button
                  type="button"
                  aria-label={t.close}
                  onClick={() => setActiveId(null)}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf sm:h-9 sm:w-9"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Image Stage */}
              <div className="relative aspect-[16/10] max-h-[50dvh] w-full bg-[#04201a] sm:max-h-[60vh]">
                <Image
                  key={activePhoto.id}
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 1024px"
                  className="object-cover object-center"
                />

                {visiblePhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label={t.prev}
                      onClick={() => stepPhoto(-1)}
                      className="absolute left-2.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-[#04201a]/70 text-white backdrop-blur-md transition hover:border-leaf/60 hover:bg-[#04201a]/90 sm:left-5 sm:h-11 sm:w-11"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4 sm:h-5 sm:w-5"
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
                      aria-label={t.next}
                      onClick={() => stepPhoto(1)}
                      className="absolute right-2.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-[#04201a]/70 text-white backdrop-blur-md transition hover:border-leaf/60 hover:bg-[#04201a]/90 sm:right-5 sm:h-11 sm:w-11"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4 sm:h-5 sm:w-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m9 18 6-6-6-6" />
                      </svg>
                    </button>
                  </>
                )}
              </div>

              {/* Caption + Thumbnails */}
              <div className="space-y-4 p-4 sm:p-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start sm:gap-4">
                  <div>
                    <h3
                      className={`${display.className} text-lg font-semibold text-white sm:text-2xl`}
                    >
                      {activePhoto.title}
                    </h3>
                    <p className="mt-1 max-w-2xl text-pretty text-xs leading-5 text-white/75 sm:mt-1.5 sm:text-sm sm:leading-6">
                      {activePhoto.detail}
                    </p>
                  </div>

                  <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-200">
                    <span
                      aria-hidden
                      className="h-1.5 w-1.5 rounded-full bg-leaf"
                    />
                    {activePhoto.badge}
                  </span>
                </div>

                {visiblePhotos.length > 1 && (
                  <div className="pg-no-scrollbar flex gap-2 overflow-x-auto border-t border-white/10 pt-3.5 sm:pt-4">
                    {visiblePhotos.map((thumb) => {
                      const current = thumb.id === activePhoto.id;
                      return (
                        <button
                          key={thumb.id}
                          type="button"
                          onClick={() => setActiveId(thumb.id)}
                          aria-label={thumb.title}
                          aria-current={current ? "true" : undefined}
                          className={`relative h-11 w-16 shrink-0 overflow-hidden rounded-lg border transition sm:h-12 sm:w-20 ${
                            current
                              ? "border-leaf ring-2 ring-leaf/40"
                              : "border-white/15 opacity-55 hover:opacity-100"
                          }`}
                        >
                          <Image
                            src={thumb.src}
                            alt={thumb.alt}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
