"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import InvestorForm from "@/components/InvestorForm";
import { company } from "@/lib/company";
import { display } from "@/lib/fonts";
import { useLanguage } from "@/components/LanguageProvider";

const COPY = {
  en: {
    eyebrow: "Contact",
    title: "Partner with us to build the hydrogen society",
    desc: "We welcome enquiries from investors, governments, public agencies and industry partners who want to adopt a hydrogen society the way Japan is.",
    badges: [
      "Based in Japan",
      "Proven: Australia → Indonesia",
      "Reply in 2 business days",
    ],
    audienceTitle: "Who we work with",
    audiences: [
      [
        "Governments & public agencies",
        "National and regional hydrogen programmes",
      ],
      ["Industry partners", "Producers, shipping, fleets and heavy industry"],
      ["Investors", "Infrastructure and supply-chain projects"],
    ],
    hqTitle: "Head office",
    phone: "Phone",
    map: "View on map",
    nextTitle: "What happens next",
    next: [
      [
        "You send an enquiry",
        "Tell us who you are and what you want to build.",
      ],
      [
        "We review it",
        "The right person on our team reads it within two business days.",
      ],
      ["We set up a call", "A first conversation to scope a project together."],
    ],
    formTitle: "Send us an enquiry",
    formSub:
      "Tell us about your organisation and what you are looking to build. Our team reads every message directly.",
    privacy: "Your details are used only to respond to this enquiry.",
  },
  ja: {
    eyebrow: "お問い合わせ",
    title: "水素社会の実現に向けて、共に歩みましょう",
    desc: "日本のような水素社会の導入を目指す投資家、各国政府、自治体・公的機関、産業パートナーの皆様からのお問い合わせをお待ちしております。",
    badges: [
      "日本拠点",
      "実証済み：豪州 → インドネシア",
      "2営業日以内にご返信",
    ],
    audienceTitle: "主なお取引先",
    audiences: [
      ["政府機関・自治体", "国・地域の水素プログラム"],
      ["産業パートナー", "製造・海運・フリート・重工業"],
      ["投資家", "インフラおよびサプライチェーン事業"],
    ],
    hqTitle: "本社",
    phone: "電話",
    map: "地図で見る",
    nextTitle: "ご連絡後の流れ",
    next: [
      [
        "お問い合わせの送信",
        "貴組織の概要と、実現したい取り組みをお知らせください。",
      ],
      ["内容の確認", "担当者が2営業日以内に内容を確認いたします。"],
      [
        "オンライン面談",
        "プロジェクトの範囲を一緒に整理する最初の打ち合わせ。",
      ],
    ],
    formTitle: "お問い合わせフォーム",
    formSub:
      "貴組織の概要と、実現したい取り組みについてお知らせください。担当チームがすべてのメッセージを直接確認いたします。",
    privacy: "ご入力いただいた情報は、本お問い合わせへの対応にのみ使用します。",
  },
} as const;

/* Entrance motion, started once when the section scrolls into view.
   Off for reduced-motion users. */
const CT_CSS = `
@keyframes ct-rise{from{opacity:0;transform:translate3d(0,18px,0)}to{opacity:1;transform:none}}
@keyframes ct-pop{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:none}}
@keyframes ct-line{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes ct-slide{from{opacity:0;transform:translate3d(-28px,0,0)}to{opacity:1;transform:none}}
.ct-in{opacity:0}
.ct-line{transform-origin:top;transform:scaleY(0)}
[data-seen="true"] .ct-rise{animation:ct-rise .75s cubic-bezier(.16,1,.3,1) var(--d,0ms) both}
[data-seen="true"] .ct-pop{animation:ct-pop .5s cubic-bezier(.34,1.56,.64,1) var(--d,0ms) both}
[data-seen="true"] .ct-slide{animation:ct-slide .8s cubic-bezier(.16,1,.3,1) var(--d,0ms) both}
[data-seen="true"] .ct-line{animation:ct-line 1.1s ease-out .55s both}
@media (prefers-reduced-motion:reduce){
.ct-in{opacity:1;animation:none!important}
.ct-line{transform:none;animation:none!important}
}
`;

const iconProps = {
  viewBox: "0 0 24 24",
  className: "h-4 w-4",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const Pin = () => (
  <svg {...iconProps}>
    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);
const Phone = () => (
  <svg {...iconProps}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
  </svg>
);
const Check = () => (
  <svg {...iconProps} className="h-3 w-3" strokeWidth={2}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

const sideLabel =
  "text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300";
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export default function ContactSection() {
  const { lang } = useLanguage();
  const c = COPY[lang];
  const hq = company.hq;
  const tel = `tel:${hq.phone.replace(/[^+\d]/g, "")}`;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${hq.address} ${hq.city}`)}`;

  const sectionRef = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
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

  return (
    <section
      id="contact"
      ref={sectionRef}
      data-seen={seen}
      className="hx-mint py-14 sm:py-20 lg:py-28"
    >
      <style>{CT_CSS}</style>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* header: title left, description right */}
        <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-16">
          <div className="ct-in ct-rise" style={d(0)}>
            <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-800">
              <span className="hx-bar h-px w-8" aria-hidden />
              {c.eyebrow}
            </p>
            <h2
              className={`${display.className} mt-3 text-left text-balance text-[1.875rem] font-semibold leading-tight text-ink sm:text-4xl lg:text-[3rem]`}
            >
              {c.title}
            </h2>
          </div>
          <p
            className="ct-in ct-rise text-pretty text-[15px] leading-7 text-ink/75 sm:text-base"
            style={d(120)}
          >
            {c.desc}
          </p>
        </div>

        <ul className="mt-6 flex flex-wrap gap-2">
          {c.badges.map((b, i) => (
            <li
              key={b}
              className="ct-in ct-pop inline-flex items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white px-3.5 py-1.5 text-xs font-medium text-ink/80 shadow-sm sm:text-[13px]"
              style={d(260 + i * 110)}
            >
              <span className="grid h-4 w-4 place-items-center rounded-full bg-emerald-700 text-white">
                <Check />
              </span>
              {b}
            </li>
          ))}
        </ul>

        {/* One card: dark info panel + form. On phones the form comes first. */}
        <div
          className="ct-in ct-rise mt-6 grid overflow-hidden rounded-3xl border border-emerald-900/10 bg-white shadow-[0_24px_60px_-24px_rgba(4,120,87,0.28)] lg:mt-8 lg:grid-cols-[2fr_3fr]"
          style={d(200)}
        >
          {/* Info panel */}
          <aside className="hx-forest relative order-2 space-y-7 overflow-hidden p-6 text-white sm:p-8 lg:order-1 lg:p-9">
            <span
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-leaf/15 blur-3xl"
            />
            <span
              aria-hidden
              className={`${display.className} pointer-events-none absolute -bottom-8 right-2 select-none text-[9rem] font-bold leading-none text-white/[0.04]`}
            >
              H₂
            </span>

            <div className="relative">
              <h3 className={sideLabel}>{c.audienceTitle}</h3>
              <ul className="mt-4 space-y-3.5">
                {c.audiences.map(([t, desc], i) => (
                  <li
                    key={t}
                    className="ct-in ct-slide flex gap-3"
                    style={d(400 + i * 120)}
                  >
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-leaf shadow-[0_0_10px_#4ade80]"
                      aria-hidden
                    />
                    <span>
                      <span className="block text-sm font-semibold text-white">
                        {t}
                      </span>
                      <span className="block text-sm leading-5 text-white/70">
                        {desc}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative space-y-3 border-t border-white/10 pt-6">
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-11 gap-3 rounded-xl border border-white/15 bg-white/[0.04] p-3.5 transition-colors hover:border-leaf/50 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf motion-reduce:transition-none"
              >
                <span className="mt-0.5 text-leaf">
                  <Pin />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs text-white/60">
                    {c.hqTitle}
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-white">
                    {hq.city}
                    <br />
                    {hq.address}
                  </span>
                  <span className="mt-1 inline-block text-[13px] font-medium text-leaf transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">
                    {c.map} ↗
                  </span>
                </span>
              </a>
              <a
                href={tel}
                className="group flex min-h-11 items-center gap-3 rounded-xl border border-white/15 bg-white/[0.04] p-3.5 transition-colors hover:border-leaf/50 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf motion-reduce:transition-none"
              >
                <span className="text-leaf">
                  <Phone />
                </span>
                <span>
                  <span className="block text-xs text-white/60">{c.phone}</span>
                  <span className="mt-0.5 block text-sm font-medium text-white">
                    {hq.phone}
                  </span>
                </span>
              </a>
            </div>

            <div className="relative border-t border-white/10 pt-6">
              <h3 className={sideLabel}>{c.nextTitle}</h3>
              <ol className="relative mt-4 space-y-5">
                <span
                  aria-hidden
                  className="ct-line absolute bottom-3 left-3 top-3 w-px -translate-x-1/2 bg-gradient-to-b from-sky via-emerald-400 to-leaf"
                />
                {c.next.map(([t, desc], i) => (
                  <li
                    key={t}
                    className="ct-in ct-rise relative flex gap-3.5"
                    style={d(600 + i * 160)}
                  >
                    <span className="relative z-10 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-leaf text-[11px] font-semibold tabular-nums text-[#04201a] ring-4 ring-[#04201a]">
                      {i + 1}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-white">
                        {t}
                      </span>
                      <span className="block text-sm leading-5 text-white/70">
                        {desc}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </aside>

          {/* Form panel */}
          <div className="order-1 p-5 sm:p-7 lg:order-2 lg:p-9">
            <h3
              className={`${display.className} text-xl font-semibold text-ink sm:text-2xl`}
            >
              {c.formTitle}
            </h3>
            <p className="mt-1.5 max-w-xl text-sm leading-6 text-ink/70">
              {c.formSub}
            </p>
            <div className="mt-6">
              <InvestorForm embedded />
            </div>
            <p className="mt-6 flex items-center gap-2 border-t border-ink/10 pt-4 text-xs leading-5 text-ink/60">
              <svg {...iconProps} className="h-4 w-4 shrink-0 text-emerald-700">
                <rect x="5" y="11" width="14" height="9" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              {c.privacy}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
