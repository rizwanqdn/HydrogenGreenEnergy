"use client";

import Reveal from "@/components/Reveal";
import InvestorForm from "@/components/InvestorForm";
import SectionHeader from "@/components/SectionHeader";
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

const Pin = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-5 w-5"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);
const Phone = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-5 w-5"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
  </svg>
);
const Check = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-3.5 w-3.5"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export default function ContactSection() {
  const { lang } = useLanguage();
  const c = COPY[lang];
  const hq = company.hq;
  const tel = `tel:${hq.phone.replace(/[^+\d]/g, "")}`;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${hq.address} ${hq.city}`)}`;

  return (
    <section id="contact" className="hx-mint py-16 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeader index="11" eyebrow={c.eyebrow} title={c.title}>
          {c.desc}
        </SectionHeader>

        <Reveal delay={60}>
          <ul className="mt-8 flex flex-wrap gap-2.5">
            {c.badges.map((b) => (
              <li
                key={b}
                className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/80 px-4 py-2 text-xs font-medium text-ink/75 shadow-sm backdrop-blur sm:text-sm"
              >
                <span className="grid h-5 w-5 place-items-center rounded-full bg-gradient-to-br from-sky to-leaf text-[#04201a]">
                  <Check />
                </span>
                {b}
              </li>
            ))}
          </ul>
        </Reveal>

        <div className="mt-8 grid items-stretch gap-6 lg:mt-10 lg:grid-cols-5 lg:gap-8">
          {/* Info panel: same forest green as the navbar, stat band and footer */}
          <Reveal className="lg:col-span-2">
            <aside className="hx-forest relative flex h-full flex-col gap-8 overflow-hidden rounded-[2rem] p-7 text-white shadow-2xl shadow-emerald-950/25 sm:p-9">
              <div
                className="hx-bar absolute inset-x-0 top-0 h-1"
                aria-hidden
              />
              {/* leaf + bolt watermark, same emblem as the hero */}
              <svg
                viewBox="0 0 64 64"
                aria-hidden
                className="pointer-events-none absolute -bottom-10 -right-10 h-64 w-64 text-emerald-300/10"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              >
                <path
                  d="M10 54C10 26 28 8 56 8c0 28-16 46-46 46Z"
                  strokeLinejoin="round"
                />
                <path d="M10 54 38 26" strokeLinecap="round" />
                <path
                  d="M36 17 24 35h9l-3 13 14-20h-9l3-11Z"
                  fill="currentColor"
                  stroke="none"
                />
              </svg>

              <div className="relative">
                <h3 className="text-[11px] font-medium uppercase tracking-[0.22em] text-emerald-300/80">
                  {c.audienceTitle}
                </h3>
                <ul className="mt-4 space-y-4">
                  {c.audiences.map(([t, d]) => (
                    <li key={t} className="flex gap-3">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-leaf"
                        aria-hidden
                      />
                      <span>
                        <span className="block text-sm font-semibold">{t}</span>
                        <span className="block text-sm leading-6 text-white/60">
                          {d}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative h-px bg-gradient-to-r from-sky/40 via-leaf/40 to-transparent" />

              <dl className="relative space-y-4">
                <div className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:border-emerald-300/30 hover:bg-white/10">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-leaf">
                    <Pin />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[11px] uppercase tracking-[0.2em] text-emerald-300/80">
                      {c.hqTitle}
                    </dt>
                    <dd className="mt-1 text-sm leading-6 text-white/80">
                      {hq.city}
                      <br />
                      {hq.address}
                      <br />
                      <a
                        href={mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-block text-xs font-medium text-leaf underline-offset-4 hover:underline"
                      >
                        {c.map} ↗
                      </a>
                    </dd>
                  </div>
                </div>
                <div className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:border-emerald-300/30 hover:bg-white/10">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-leaf">
                    <Phone />
                  </span>
                  <div>
                    <dt className="text-[11px] uppercase tracking-[0.2em] text-emerald-300/80">
                      {c.phone}
                    </dt>
                    <dd className="mt-1 text-sm">
                      <a
                        href={tel}
                        className="text-white/80 transition hover:text-leaf"
                      >
                        {hq.phone}
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="relative">
                <h3 className="text-[11px] font-medium uppercase tracking-[0.22em] text-emerald-300/80">
                  {c.nextTitle}
                </h3>
                <ol className="mt-4 space-y-4">
                  {c.next.map(([t, d], i) => (
                    <li key={t} className="flex gap-3">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gradient-to-br from-sky to-leaf text-xs font-semibold text-[#04201a]">
                        {i + 1}
                      </span>
                      <span>
                        <span className="block text-sm font-semibold">{t}</span>
                        <span className="block text-sm leading-6 text-white/60">
                          {d}
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </aside>
          </Reveal>

          {/* Form card */}
          <Reveal className="lg:col-span-3" delay={100}>
            <div className="relative h-full overflow-hidden rounded-[2rem] border border-emerald-900/10 bg-white p-6 shadow-2xl shadow-emerald-950/10 sm:p-10">
              <div
                className="hx-bar absolute inset-x-0 top-0 h-1"
                aria-hidden
              />
              <h3
                className={`${display.className} text-2xl font-semibold tracking-tight text-ink sm:text-3xl`}
              >
                {c.formTitle}
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-6 text-ink/60 sm:text-[15px]">
                {c.formSub}
              </p>
              <div className="mt-8">
                <InvestorForm />
              </div>
              <p className="mt-6 flex items-center gap-2 border-t border-line pt-4 text-xs leading-5 text-ink/50">
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 shrink-0 text-teal"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <rect x="5" y="11" width="14" height="9" rx="2" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
                {c.privacy}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
