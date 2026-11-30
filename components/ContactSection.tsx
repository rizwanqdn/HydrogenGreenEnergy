"use client";

import Reveal from "@/components/Reveal";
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

const sideLabel = "text-xs font-medium text-ink/55";

export default function ContactSection() {
  const { lang } = useLanguage();
  const c = COPY[lang];
  const hq = company.hq;
  const tel = `tel:${hq.phone.replace(/[^+\d]/g, "")}`;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${hq.address} ${hq.city}`)}`;

  return (
    <section id="contact" className="hx-mint py-12 sm:py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-emerald-800">{c.eyebrow}</p>
          <h2
            className={`${display.className} mt-2 text-balance text-[1.75rem] font-semibold leading-tight text-ink sm:text-4xl lg:text-5xl`}
          >
            {c.title}
          </h2>
          <p className="mt-3 text-pretty text-[15px] leading-7 text-ink/70 sm:text-base">
            {c.desc}
          </p>
        </div>

        <Reveal delay={60}>
          <ul className="mt-6 flex flex-wrap gap-2">
            {c.badges.map((b) => (
              <li
                key={b}
                className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-xs font-medium text-ink/75 sm:text-[13px]"
              >
                <span className="text-emerald-700">
                  <Check />
                </span>
                {b}
              </li>
            ))}
          </ul>
        </Reveal>

        {/* One card: info panel + form, split by a single divider line */}
        <Reveal delay={100}>
          <div className="mt-6 grid overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm lg:mt-8 lg:grid-cols-[2fr_3fr]">
            {/* Info panel */}
            <aside className="space-y-6 bg-mist/60 p-5 sm:p-7 lg:p-8">
              <div>
                <h3 className={sideLabel}>{c.audienceTitle}</h3>
                <ul className="mt-3 space-y-3">
                  {c.audiences.map(([t, d]) => (
                    <li key={t} className="flex gap-3">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600"
                        aria-hidden
                      />
                      <span>
                        <span className="block text-sm font-medium text-ink">
                          {t}
                        </span>
                        <span className="block text-sm leading-5 text-ink/65">
                          {d}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <dl className="space-y-4 border-t border-ink/10 pt-5">
                <div className="flex gap-3">
                  <span className="mt-0.5 text-emerald-700">
                    <Pin />
                  </span>
                  <div className="min-w-0">
                    <dt className={sideLabel}>{c.hqTitle}</dt>
                    <dd className="mt-1 text-sm leading-6 text-ink/80">
                      {hq.city}
                      <br />
                      {hq.address}
                      <br />
                      <a
                        href={mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 inline-block text-[13px] font-medium text-emerald-800 underline-offset-4 transition-colors hover:text-emerald-900 hover:underline"
                      >
                        {c.map} ↗
                      </a>
                    </dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className="mt-0.5 text-emerald-700">
                    <Phone />
                  </span>
                  <div>
                    <dt className={sideLabel}>{c.phone}</dt>
                    <dd className="mt-1 text-sm">
                      <a
                        href={tel}
                        className="text-ink/80 transition-colors hover:text-emerald-800"
                      >
                        {hq.phone}
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="border-t border-ink/10 pt-5">
                <h3 className={sideLabel}>{c.nextTitle}</h3>
                <ol className="mt-3 space-y-3">
                  {c.next.map(([t, d], i) => (
                    <li key={t} className="flex gap-3">
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-700 text-[11px] font-medium tabular-nums text-white">
                        {i + 1}
                      </span>
                      <span>
                        <span className="block text-sm font-medium text-ink">
                          {t}
                        </span>
                        <span className="block text-sm leading-5 text-ink/65">
                          {d}
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </aside>

            {/* Form panel. Divider is a horizontal line on mobile, vertical from lg up */}
            <div className="border-t border-ink/10 p-5 sm:p-7 lg:border-l lg:border-t-0 lg:p-8">
              <h3
                className={`${display.className} text-xl font-semibold text-ink sm:text-2xl`}
              >
                {c.formTitle}
              </h3>
              <p className="mt-1.5 max-w-xl text-sm leading-6 text-ink/65">
                {c.formSub}
              </p>
              <div className="mt-5">
                <InvestorForm embedded />
              </div>
              <p className="mt-5 flex items-center gap-2 border-t border-ink/10 pt-4 text-xs leading-5 text-ink/55">
                <svg {...iconProps} className="h-4 w-4 shrink-0 text-ink/50">
                  <rect x="5" y="11" width="14" height="9" rx="2" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
                {c.privacy}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
