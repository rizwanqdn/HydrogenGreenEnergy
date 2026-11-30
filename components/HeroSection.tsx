"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

const DURATION = 6500;

const SLIDES = {
  en: [
    {
      src: "/images/fuel-cell-bus.jpg",
      tab: "Mission",
      eyebrow: "Enohy’s Mission",
      title: "Bringing hydrogen closer to everyday life!",
      text: "Clean energy should feel ordinary: powering the buses we ride, the cities we live in and the work we do.",
    },
    {
      src: "/images/adelaide-hydrogen-park.jpg",
      tab: "Green hydrogen",
      eyebrow: "Produce · Store · Transport · Use",
      title: "Enohy is built to unfold the future of green hydrogen",
      text: "Green hydrogen production, smart storage, safe and easy transportation, and versatile usage, as one connected chain.",
    },
    {
      src: "/images/green-hydrogen-ship.jpg",
      tab: "Global",
      eyebrow: "From Japan to the World",
      title: "An Innovation with Global Impact",
      text: "Japanese hydrogen technology, proven in the field and ready to be shared with governments and industry partners everywhere.",
    },
    {
      src: "/images/metal-hydride-system.jpg",
      tab: "Metal hydrides",
      eyebrow: "Our core technology",
      title:
        "Metal hydrides: the safest and most compact medium for hydrogen storage",
      text: "Ideal for urban, residential and industrial environments, with low pressure and no cryogenics.",
    },
  ],
  ja: [
    {
      src: "/images/fuel-cell-bus.jpg",
      tab: "ミッション",
      eyebrow: "ENOHYのミッション",
      title: "水素を、もっと身近に。",
      text: "クリーンエネルギーが当たり前になる社会へ。毎日乗るバスも、暮らす街も、働く現場も、水素が支えます。",
    },
    {
      src: "/images/adelaide-hydrogen-park.jpg",
      tab: "グリーン水素",
      eyebrow: "つくる · ためる · はこぶ · つかう",
      title: "ENOHYは、グリーン水素の未来をひらくために生まれました",
      text: "グリーン水素の製造、スマートな貯蔵、安全で簡単な輸送、多彩な利活用を一つのチェーンとしてつなぎます。",
    },
    {
      src: "/images/green-hydrogen-ship.jpg",
      tab: "グローバル",
      eyebrow: "日本から世界へ",
      title: "世界にインパクトを与えるイノベーション",
      text: "現場で実証された日本の水素技術を、世界中の政府・産業パートナーと共有します。",
    },
    {
      src: "/images/metal-hydride-system.jpg",
      tab: "金属水素化物",
      eyebrow: "コア技術",
      title: "金属水素化物：最も安全でコンパクトな水素貯蔵媒体",
      text: "低圧・極低温不要。都市部、住宅地、産業環境に最適です。",
    },
  ],
};

const UI = {
  en: { cta: "Partner with us", more: "Explore technology", scroll: "Scroll" },
  ja: { cta: "お問い合わせ", more: "技術を見る", scroll: "スクロール" },
};

export default function HeroSection() {
  const { lang } = useLanguage();
  const slides = SLIDES[lang];
  const ui = UI[lang];
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const next = useCallback(
    () => setActive((i) => (i + 1) % slides.length),
    [slides.length],
  );

  useEffect(() => {
    if (paused) return;
    const id = setTimeout(next, DURATION);
    return () => clearTimeout(id);
  }, [active, paused, next]);

  const s = slides[active];

  return (
    <section
      className="relative isolate min-h-[100svh] overflow-hidden bg-ink text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Images (cross-fade) */}
      {slides.map((sl, i) => (
        <div
          key={sl.src}
          className={`absolute inset-0 -z-20 transition-opacity duration-1000 ${
            i === active ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden={i !== active}
        >
          <Image
            src={sl.src}
            alt={sl.title}
            fill
            priority={i === 0}
            sizes="100vw"
            className={`object-cover ${i === active ? "hero-zoom" : ""}`}
          />
        </div>
      ))}

      {/* Overlays: readable on the left, sky/green glow on the right */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/75 to-ink/10" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-transparent to-ink/40" />
      <div className="pointer-events-none absolute -right-32 top-1/4 -z-10 h-[34rem] w-[34rem] rounded-full bg-sky/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 left-1/3 -z-10 h-[28rem] w-[28rem] rounded-full bg-leaf/15 blur-[120px]" />

      <div className="mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-center px-5 pb-44 pt-36 sm:px-8 lg:pb-40">
        <div key={`${lang}-${active}`} className="max-w-3xl">
          <p
            className="hero-in inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-white/90 backdrop-blur"
            style={{ animationDelay: "0ms" }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-leaf" />
            {s.eyebrow}
          </p>
          <h1
            className="hero-in mt-7 text-balance text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl lg:text-[4.25rem]"
            style={{ animationDelay: "120ms" }}
          >
            {s.title}
          </h1>
          <p
            className="hero-in mt-6 max-w-xl text-base leading-8 text-white/75 sm:text-lg"
            style={{ animationDelay: "240ms" }}
          >
            {s.text}
          </p>
          <div
            className="hero-in mt-10 flex flex-wrap gap-3"
            style={{ animationDelay: "360ms" }}
          >
            <a
              href="#contact"
              className="rounded-full bg-gradient-to-r from-sky to-leaf px-7 py-3.5 text-sm font-semibold text-ink shadow-lg shadow-sky/20 transition hover:brightness-110"
            >
              {ui.cta}
            </a>
            <a
              href="#technology"
              className="rounded-full border border-white/30 bg-white/5 px-7 py-3.5 text-sm font-medium text-white backdrop-blur transition hover:bg-white/15"
            >
              {ui.more}
            </a>
          </div>
        </div>
      </div>

      {/* Slide selector */}
      <div className="absolute inset-x-0 bottom-0">
        <div className="mx-auto max-w-7xl px-5 pb-8 sm:px-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {slides.map((sl, i) => (
              <button
                key={sl.tab}
                type="button"
                onClick={() => setActive(i)}
                aria-label={sl.tab}
                aria-current={i === active}
                className={`group rounded-2xl border p-4 text-left backdrop-blur transition ${
                  i === active
                    ? "border-white/40 bg-white/15"
                    : "border-white/10 bg-white/5 hover:bg-white/10"
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-white/50">0{i + 1}</span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      i === active ? "bg-leaf" : "bg-white/30"
                    }`}
                  />
                </div>
                <div
                  className={`mt-2 text-sm font-medium ${
                    i === active ? "text-white" : "text-white/65"
                  }`}
                >
                  {sl.tab}
                </div>
                <div className="mt-3 h-0.5 overflow-hidden rounded-full bg-white/15">
                  {i === active && !paused && (
                    <div
                      key={`${lang}-${active}`}
                      className="hero-progress h-full bg-gradient-to-r from-sky to-leaf"
                      style={
                        {
                          "--hero-duration": `${DURATION}ms`,
                        } as React.CSSProperties
                      }
                    />
                  )}
                  {i === active && paused && (
                    <div className="h-full w-full bg-gradient-to-r from-sky to-leaf" />
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
