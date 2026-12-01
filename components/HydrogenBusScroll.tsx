"use client";

import { useEffect, useRef } from "react";

const COPY = {
  en: {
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
  ja: {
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
} as const;

// Same math as before: bus slides 12% -> 0% and zooms 1.02 -> 1.08
const layerTransform = (p: number) =>
  `translate3d(${(1 - Math.min(1, p * 1.35)) * 12}%, 0, 0) scale(${1.02 + p * 0.06})`;

export default function HydrogenBusScroll({ lang }: { lang: "en" | "ja" }) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const t = COPY[lang];

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    const layer = layerRef.current;
    const bar = barRef.current;
    if (!section || !video || !layer || !bar) return;

    // Text blocks that slide in from the left one after another, driven by scroll
    const items = Array.from(
      section.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    const STEP = 0.06; // scroll progress between one block starting and the next
    const SPAN = 0.14; // scroll progress each block takes to finish
    const ease = (x: number) => x * x * (3 - 2 * x); // smoothstep

    // Styles are written straight to the DOM: no React re-render per frame.
    const paint = (p: number) => {
      layer.style.transform = layerTransform(p);
      bar.style.transform = `scaleX(${p})`;
      items.forEach((el, i) => {
        const k = ease(Math.min(1, Math.max(0, (p - i * STEP) / SPAN)));
        el.style.opacity = String(k);
        el.style.transform = `translate3d(${(1 - k) * -56}px, 0, 0)`;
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
      // Smooth lerp for cinematic inertia
      currentProgress += (targetProgress - currentProgress) * 0.1;
      if (Math.abs(targetProgress - currentProgress) < 0.0005) {
        currentProgress = targetProgress;
      }

      paint(currentProgress);

      // Never queue a seek while one is still running; every frame is a
      // keyframe in the video so each seek is cheap.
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

    // Ensure first frame is decoded on iOS/Safari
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

  return (
    <section
      id="hydrogen-buses"
      ref={sectionRef}
      className="relative h-[260vh] bg-[#04201a] text-white"
      aria-label={t.eyebrow}
    >
      {/* Sticky full-viewport stage */}
      <div className="sticky top-0 flex h-screen w-full items-center overflow-hidden">
        {/* Scrubbed Video Layer */}
        {/* Extends 15% past the left edge so the 12% slide never exposes a gap */}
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

        {/* Left-to-right dark emerald scrim so left heading stays crisp */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#04201a] via-[#04201a]/80 to-transparent lg:via-[#04201a]/55"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#04201a] to-transparent"
        />

        {/* Left Heading & Specs */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="max-w-xl">
            <p
              data-reveal
              className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium uppercase tracking-[0.2em] text-emerald-300 opacity-0 backdrop-blur-sm will-change-transform"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {t.eyebrow}
            </p>

            <h2
              data-reveal
              className="mt-5 text-balance text-3xl font-semibold tracking-tight text-white opacity-0 will-change-transform sm:text-5xl sm:leading-[1.1]"
            >
              {t.title}
            </h2>

            <p
              data-reveal
              className="mt-4 text-pretty text-sm leading-6 text-white/75 opacity-0 will-change-transform sm:text-base sm:leading-7"
            >
              {t.desc}
            </p>

            {/* Compact Specs */}
            <dl
              data-reveal
              className="mt-8 grid grid-cols-3 gap-4 border-t border-white/15 pt-6 opacity-0 will-change-transform"
            >
              {t.specs.map((s) => (
                <div
                  key={s.label}
                  data-reveal
                  className="opacity-0 will-change-transform"
                >
                  <dt className="bg-gradient-to-r from-sky to-leaf bg-clip-text text-xl font-semibold tabular-nums text-transparent sm:text-2xl">
                    {s.value}
                  </dt>
                  <dd className="mt-1 text-xs text-white/65 sm:text-sm">
                    {s.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Bottom Scroll Progress Indicator */}
        <div className="pointer-events-none absolute bottom-6 left-5 right-5 z-10 mx-auto flex max-w-7xl items-center gap-4 sm:left-8 sm:right-8">
          <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-emerald-200/70">
            {t.hint}
          </span>
          <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/15">
            <div
              ref={barRef}
              className="h-full origin-left bg-gradient-to-r from-sky via-emerald-400 to-leaf"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
