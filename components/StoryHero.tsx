"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useLanguage } from "@/components/LanguageProvider";
import { BRAND } from "@/lib/brand";
import { display } from "@/lib/fonts";

/**
 * One pinned, scroll-driven section that tells the four landing stories.
 *
 * No animation library and no CSS `position: sticky` are needed: a scroll
 * listener measures how far through the tall section you are, pins the stage
 * with position:fixed while you are inside it, and writes the motion straight
 * to the elements (smoothed with requestAnimationFrame). That makes it work
 * even when a parent has overflow:hidden, and it never re-renders per frame.
 */

type Slide = {
  src: string;
  alt: string;
  kicker: string;
  title: string;
  sub?: string;
  body?: string;
  chips?: string[];
};

const COPY = {
  en: {
    brand: BRAND.name,
    tagline: BRAND.tagline.en,
    hint: "Scroll to explore",
    slides: [
      {
        src: "/images/hydrogen-station.jpg",
        alt: "Hydrogen refuelling station",
        kicker: "Enohy’s mission",
        title: "Bringing hydrogen closer to everyday life!",
      },
      {
        src: "/images/fuel-cell-trucks.jpg",
        alt: "Fuel-cell freight trucks",
        kicker: "What we build",
        title: "Enohy is built to unfold the future of green hydrogen",
        chips: [
          "Production",
          "Smart storage",
          "Safe & easy transportation",
          "Versatile usage",
        ],
      },
      {
        src: "/images/green-hydrogen-ship.jpg",
        alt: "Green hydrogen cargo ship",
        kicker: "Global reach",
        title: "From Japan to the World",
        sub: "An Innovation with Global Impact",
      },
      {
        src: "/images/metal-hydride-system.jpg",
        alt: "Containerised metal hydride hydrogen storage system",
        kicker: "Metal hydrides",
        title: "The safest and most compact medium for hydrogen storage",
        body: "Making them ideal for urban, residential, and industrial environments.",
        chips: ["Urban", "Residential", "Industrial"],
      },
    ] as Slide[],
  },
  ja: {
    brand: BRAND.name,
    tagline: BRAND.tagline.ja,
    hint: "スクロールして探索",
    slides: [
      {
        src: "/images/hydrogen-station.jpg",
        alt: "水素ステーション",
        kicker: "Enohyのミッション",
        title: "水素を、もっと身近な暮らしへ。",
      },
      {
        src: "/images/fuel-cell-trucks.jpg",
        alt: "燃料電池トラック",
        kicker: "私たちが築くもの",
        title: "Enohyは、グリーン水素の未来を切り拓くために",
        chips: ["製造", "スマート貯蔵", "安全・簡単な輸送", "多彩な活用"],
      },
      {
        src: "/images/green-hydrogen-ship.jpg",
        alt: "グリーン水素貨物船",
        kicker: "グローバル展開",
        title: "日本から世界へ",
        sub: "世界にインパクトを与えるイノベーション",
      },
      {
        src: "/images/metal-hydride-system.jpg",
        alt: "コンテナ型金属水素化物貯蔵システム",
        kicker: "金属水素化物",
        title: "最も安全でコンパクトな水素貯蔵媒体",
        body: "都市・住宅・産業環境に最適です。",
        chips: ["都市", "住宅", "産業"],
      },
    ] as Slide[],
  },
} as const;

/** Total scroll length of the section in screen heights. Bigger = slower, more time on each slide. */
const HEIGHT_VH = 1000;

/** scroll progress (0..1) at which each slide begins */
const BOUNDS = [0, 0.28, 0.52, 0.76, 1];
const EXPAND_END = 0.14;
const OPENING_BLUR_PX = 18;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const smoothstep = (t: number) => t * t * (3 - 2 * t);
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

/** Opening frame: a leaf. Two opposite corners are rounded 100%, the other two are sharp points. */
const LEAF_ROUND = "round 100% 0% 100% 0%";
const frameClip = (mobile: boolean) =>
  mobile
    ? `inset(22% 10% 22% 10% ${LEAF_ROUND})`
    : `inset(12% 28% 12% 28% ${LEAF_ROUND})`;

/**
 * Every slide after the first has its OWN reveal shape and its OWN exit motion,
 * so no two transitions look alike. `e` is the eased 0..1 progress.
 *   1: circle opens from the centre
 *   2: slanted wipe sweeping in from the right
 *   3: curtain that splits open from the middle line
 */
const enterClip = (i: number, e: number) => {
  switch (i) {
    case 1:
      return `circle(${(e * 75).toFixed(2)}% at 50% 50%)`;
    case 2: {
      const x = lerp(120, 0, e);
      return `polygon(${x.toFixed(2)}% 0%, 100% 0%, 100% 100%, ${(x - 20).toFixed(2)}% 100%)`;
    }
    default:
      return `inset(${((1 - e) * 50).toFixed(2)}% 0% ${((1 - e) * 50).toFixed(2)}% 0%)`;
  }
};

/**
 * How a slide moves away while the next one covers it (`k` = eased 0..1).
 * Always scaled up a little so the image never exposes its edges.
 *   0: pushes in and drifts up
 *   1: spins slightly while zooming
 *   2: slides off to the right
 */
const leaveFx = (i: number, k: number) => {
  switch (i) {
    case 0:
      return `translate3d(0, ${-5 * k}%, 0) scale(${1 + 0.12 * k})`;
    case 1:
      return `rotate(${2.2 * k}deg) scale(${1 + 0.2 * k})`;
    case 2:
      return `translate3d(${5 * k}%, 0, 0) scale(${1 + 0.12 * k})`;
    default:
      return "";
  }
};

/** Text entrance offset per slide: rise, slide in from left, rise + scale. */
const textFx = (i: number, r: number) => {
  const left = 1 - r;
  switch (i) {
    case 2:
      return `translate3d(${-48 * left}px, 0, 0)`;
    case 3:
      return `translate3d(0, ${28 * left}px, 0) scale(${0.96 + 0.04 * r})`;
    default:
      return `translate3d(0, ${36 * left}px, 0)`;
  }
};

export default function StoryHero() {
  const { lang } = useLanguage();
  const t = COPY[lang];

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const zoomRefs = useRef<(HTMLDivElement | null)[]>([]);
  const blurRef = useRef<HTMLDivElement>(null);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);
  const introRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLHeadingElement>(null);
  const tagRef = useRef<HTMLParagraphElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let soft = mq.matches;
    let mobile = window.innerWidth < 768;
    let target = 0;
    let cur = 0;
    let raf = 0;

    const paint = (p: number) => {
      const n = BOUNDS.length - 1;
      for (let i = 0; i < n; i++) {
        const el = slideRefs.current[i];
        if (!el) continue;
        const start = BOUNDS[i];
        const end = BOUNDS[i + 1];
        const last = i === n - 1;

        let clip: string;
        if (i === 0) {
          const k = soft ? 1 : ease(seg(p, 0, EXPAND_END));
          const tb = mobile ? 22 : 12;
          const lr = mobile ? 10 : 28;
          const rad = lerp(100, 0, k);
          clip = `inset(${lerp(tb, 0, k)}% ${lerp(lr, 0, k)}% ${lerp(tb, 0, k)}% ${lerp(lr, 0, k)}% round ${rad}% 0% ${rad}% 0%)`;

          // Keep the opening background blurred until the leaf is halfway open,
          // then smoothly clear the blur as the leaf finishes expanding.
          const blurEl = blurRef.current;
          if (blurEl) {
            const clear = soft ? 1 : smoothstep(seg(k, 0.5, 1));
            const px = lerp(OPENING_BLUR_PX, 0, clear);
            const hasBlur = px > 0.05;
            blurEl.style.filter = hasBlur ? `blur(${px.toFixed(2)}px)` : "none";
            blurEl.style.willChange = hasBlur ? "filter" : "auto";
          }
        } else {
          const k = seg(p, start - 0.05, start);
          clip = soft ? "inset(0% 0% 0% 0%)" : enterClip(i, ease(k));
          el.style.opacity = soft ? String(k) : "1";
          el.style.visibility = k <= 0 ? "hidden" : "visible";
        }
        el.style.clipPath = clip;
        el.style.setProperty("-webkit-clip-path", clip);

        const zoom = zoomRefs.current[i];
        if (zoom) {
          const z = soft
            ? 1
            : lerp(1.2, 1, seg(p, Math.max(start - 0.05, 0), end));
          // exit motion plays while the next slide's reveal covers this one
          const leave =
            soft || last ? "" : leaveFx(i, ease(seg(p, end - 0.05, end)));
          zoom.style.transform = `${leave} scale(${z})`.trim();
        }

        const tx = textRefs.current[i];
        if (tx) {
          const tIn = i === 0 ? EXPAND_END + 0.01 : start + 0.03;
          const up = seg(p, tIn, tIn + 0.05);
          const down = last ? 0 : seg(p, end - 0.05, end - 0.02);
          tx.style.opacity = String(up * (1 - down));
          tx.style.transform = soft
            ? "none"
            : textFx(i, ease(seg(p, tIn, tIn + 0.06)));
        }
      }

      const e = soft ? 0 : seg(p, 0, 0.12);
      if (brandRef.current)
        brandRef.current.style.transform = `translate3d(${-70 * e}vw,0,0)`;
      if (tagRef.current)
        tagRef.current.style.transform = `translate3d(${70 * e}vw,0,0)`;
      if (introRef.current)
        introRef.current.style.opacity = String(1 - seg(p, 0.02, 0.11));
      if (hintRef.current)
        hintRef.current.style.opacity = String(1 - seg(p, 0, 0.05));
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;

      let idx = n - 1;
      for (let i = 0; i < n; i++) {
        if (p < BOUNDS[i + 1]) {
          idx = i;
          break;
        }
      }
      if (idx !== activeRef.current) {
        activeRef.current = idx;
        setActive(idx);
      }
    };

    const tick = () => {
      cur += (target - cur) * 0.1;
      if (soft || Math.abs(target - cur) < 0.0004) cur = target;
      paint(cur);
      raf = cur !== target ? requestAnimationFrame(tick) : 0;
    };

    // position:sticky is pinned by the browser itself, so it cannot flicker at
    // the section edges. Only fall back to the JS pin if an ancestor would
    // stop sticky from working (overflow hidden / auto / scroll).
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
      const r = section.getBoundingClientRect();
      const vh = window.innerHeight;
      // pin the stage while the tall section passes through the viewport
      if (sticky) {
        stage.style.position = "sticky";
        stage.style.top = "0px";
        stage.style.bottom = "auto";
      } else if (menuActive()) {
        // The nav menu transforms the page, which would break position:fixed,
        // so hold the stage at the same spot with position:absolute instead.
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
      target = clamp(-r.top / Math.max(r.height - vh, 1));
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onResize = () => {
      mobile = window.innerWidth < 768;
      update();
    };
    const onMq = () => {
      soft = mq.matches;
      update();
    };

    update();
    cur = target;
    paint(cur);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("fm:menu", update);
    mq.addEventListener("change", onMq);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("fm:menu", update);
      mq.removeEventListener("change", onMq);
    };
  }, []);

  const goTo = (i: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const total = el.offsetHeight - window.innerHeight;
    const at = i === 0 ? 0.2 : BOUNDS[i] + 0.08;
    window.scrollTo({ top: top + total * at, behavior: "smooth" });
  };

  const fill: React.CSSProperties = { position: "absolute", inset: 0 };

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label={t.tagline}
      style={{ position: "relative", height: `${HEIGHT_VH}vh` }}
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
        {t.slides.map((s, i) => (
          <div
            key={s.src}
            ref={(el) => {
              slideRefs.current[i] = el;
            }}
            style={{
              ...fill,
              zIndex: i + 1,
              clipPath: i === 0 ? frameClip(false) : "inset(100% 0% 0% 0%)",
              visibility: i === 0 ? "visible" : "hidden",
              willChange: "clip-path",
              transform: "translateZ(0)",
              backfaceVisibility: "hidden",
            }}
          >
            <div
              ref={(el) => {
                zoomRefs.current[i] = el;
              }}
              style={{
                ...fill,
                transform: "scale(1.2)",
                willChange: "transform",
              }}
            >
              <div
                ref={i === 0 ? blurRef : undefined}
                style={
                  i === 0
                    ? {
                        ...fill,
                        filter: `blur(${OPENING_BLUR_PX}px)`,
                        willChange: "filter",
                      }
                    : fill
                }
              >
                <div className="hx-kenburns" style={fill}>
                  <Image
                    src={s.src}
                    alt={s.alt}
                    fill
                    sizes="100vw"
                    priority={i === 0}
                    quality={90}
                    className="object-cover"
                  />
                </div>
              </div>
            </div>

            <div
              className="hidden sm:block"
              style={{
                ...fill,
                background:
                  "linear-gradient(to top, rgba(4,32,26,0.82) 0%, rgba(4,32,26,0.3) 38%, rgba(4,32,26,0) 68%)",
              }}
            />
            <div
              className="sm:hidden"
              style={{
                ...fill,
                background:
                  "linear-gradient(to top, rgba(4,32,26,0.92) 0%, rgba(4,32,26,0.6) 42%, rgba(4,32,26,0) 78%)",
              }}
            />

            <div
              ref={(el) => {
                textRefs.current[i] = el;
              }}
              className="pb-24 pl-5 pr-14 sm:px-10 sm:pb-28 lg:px-16 lg:pb-24"
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                opacity: 0,
              }}
            >
              <div className="max-w-3xl">
                <p className="inline-flex items-center gap-3 text-xs font-medium uppercase tracking-[0.22em] text-emerald-300">
                  <span className="hx-bar h-px w-8" aria-hidden />
                  {s.kicker}
                </p>
                <h2
                  className={`${display.className} mt-3 text-balance text-[1.85rem] font-semibold leading-[1.15] tracking-tight text-white [text-shadow:0_2px_20px_rgba(0,0,0,0.35)] sm:text-5xl lg:text-6xl`}
                >
                  {s.title}
                </h2>
                {s.sub && (
                  <p
                    className={`${display.className} mt-3 bg-gradient-to-r from-sky to-leaf bg-clip-text text-lg font-medium text-transparent sm:text-2xl`}
                  >
                    {s.sub}
                  </p>
                )}
                {s.body && (
                  <p className="mt-4 max-w-xl text-pretty text-[15px] leading-7 text-white/80 sm:text-lg sm:leading-8">
                    {s.body}
                  </p>
                )}
                {s.chips && (
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {s.chips.map((c) => (
                      <li
                        key={c}
                        className="rounded-full border border-emerald-300/30 bg-emerald-400/15 px-3.5 py-1.5 text-xs font-medium text-emerald-50 backdrop-blur sm:text-sm"
                      >
                        {c}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* top scrim so the transparent navbar stays readable */}
        <div
          aria-hidden
          className="pointer-events-none bg-gradient-to-b from-black/45 via-black/15 to-transparent"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: 128,
            zIndex: 20,
          }}
        />

        {/* intro: brand title splits apart while the frame expands */}
        <div
          ref={introRef}
          className="pointer-events-none flex flex-col items-center justify-center gap-2 px-4 text-center [text-shadow:0_2px_24px_rgba(0,0,0,0.45)]"
          style={{ ...fill, zIndex: 30 }}
        >
          <svg
            viewBox="0 0 64 64"
            aria-hidden
            className="mb-2 h-16 w-16 sm:h-20 sm:w-20 motion-safe:animate-pulse"
            style={{ filter: "drop-shadow(0 0 14px rgba(74,222,128,.65))" }}
          >
            <defs>
              <linearGradient id="hx-energy" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#38bdf8" />
                <stop offset="1" stopColor="#4ade80" />
              </linearGradient>
            </defs>
            {/* leaf with midrib */}
            <path
              d="M10 54C10 26 28 8 56 8c0 28-16 46-46 46Z"
              fill="none"
              stroke="url(#hx-energy)"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M10 54 38 26"
              stroke="url(#hx-energy)"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity=".7"
            />
            {/* energy bolt */}
            <path
              d="M36 17 24 35h9l-3 13 14-20h-9l3-11Z"
              fill="url(#hx-energy)"
            />
          </svg>
          <h1
            ref={brandRef}
            className={`${display.className} text-6xl font-bold tracking-[0.14em] text-emerald-100 sm:text-7xl lg:text-8xl`}
            style={{ willChange: "transform" }}
          >
            {t.brand}
          </h1>
          <p
            ref={tagRef}
            className={`${display.className} text-sm font-medium uppercase tracking-[0.3em] text-emerald-300 sm:text-xl`}
            style={{ willChange: "transform" }}
          >
            {t.tagline}
          </p>
        </div>

        <div
          ref={hintRef}
          className="pointer-events-none text-center text-sm font-medium text-emerald-200"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 40,
            zIndex: 30,
          }}
        >
          {t.hint}
          <span aria-hidden className="mt-1 block animate-bounce">
            ↓
          </span>
        </div>

        <nav
          aria-label="Slides"
          className="flex flex-col"
          style={{
            position: "absolute",
            right: 4,
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 40,
          }}
        >
          {t.slides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              onClick={() => goTo(i)}
              aria-label={s.kicker}
              aria-current={active === i}
              className="group flex h-11 w-9 items-center justify-center focus-visible:outline-none"
            >
              <span
                className={`block w-1.5 rounded-full transition-all duration-300 group-focus-visible:ring-2 group-focus-visible:ring-emerald-300 ${
                  active === i
                    ? "h-7 bg-emerald-400"
                    : "h-1.5 bg-white/45 group-hover:bg-white/80"
                }`}
              />
            </button>
          ))}
        </nav>

        <div
          className="text-xs font-medium tabular-nums tracking-widest text-white/70"
          style={{ position: "absolute", left: 20, bottom: 20, zIndex: 40 }}
        >
          {String(active + 1).padStart(2, "0")} /{" "}
          {String(t.slides.length).padStart(2, "0")}
        </div>
        <div
          ref={barRef}
          aria-hidden
          className="bg-gradient-to-r from-sky via-emerald-500 to-leaf"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 3,
            zIndex: 40,
            transformOrigin: "left",
            transform: "scaleX(0)",
          }}
        />
      </div>
    </section>
  );
}
