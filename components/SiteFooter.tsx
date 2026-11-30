"use client";

import Logo from "@/components/Logo";
import { BRAND } from "@/lib/brand";
import { company } from "@/lib/company";
import { display } from "@/lib/fonts";
import { useLanguage } from "@/components/LanguageProvider";

/* Simple footer on the site's forest-green background (.hx-forest, the same
   as the stat band). Only links to sections that exist on the page. */
const COPY = {
  en: {
    desc: "Japanese green hydrogen technology for governments and industry worldwide, for a sustainable global energy future.",
    explore: "Explore",
    links: [
      ["Home", "#top"],
      ["Hydrogen rainbow", "#rainbow"],
      ["Contact", "#contact"],
    ],
    office: "Head office",
    cta: "Start a conversation",
    top: "Back to top",
    disclaimer: `This website is for general information only. It is not an offer to sell or a solicitation to buy any security and is not investment advice. Market figures and government targets are drawn from public announcements and industry sources and may change. Third-party projects, products and names are referenced as examples of the wider hydrogen industry and remain the property of their respective owners.`,
  },
  ja: {
    desc: "持続可能なグローバルエネルギーの未来に向けて、日本発のグリーン水素技術を世界中の政府・産業界へ。",
    explore: "ページ",
    links: [
      ["ホーム", "#top"],
      ["水素レインボー", "#rainbow"],
      ["お問い合わせ", "#contact"],
    ],
    office: "本社",
    cta: "お問い合わせ",
    top: "ページ上部へ",
    disclaimer: `本ウェブサイトは一般的な情報提供を目的としたものであり、有価証券の売買の勧誘や投資助言ではありません。市場データおよび各国政府の目標は公表情報および業界資料に基づいており、予告なく変更される場合があります。第三者のプロジェクト・製品・名称は水素産業全体の事例として言及したものであり、各権利者に帰属します。`,
  },
} as const;

export default function SiteFooter() {
  const { lang } = useLanguage();
  const c = COPY[lang];
  const hq = company.hq;

  return (
    <footer className="hx-forest text-white/60">
      <div className="hx-bar h-[3px] w-full" aria-hidden />
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
        <div className="grid gap-12 md:grid-cols-5">
          <div className="md:col-span-2">
            <a
              href="#top"
              className="inline-flex items-center gap-3 text-white"
            >
              <Logo size={36} className="text-white" />
              <span className="leading-tight">
                <span
                  className={`${display.className} block text-base font-semibold tracking-[0.1em]`}
                >
                  {BRAND.name}
                </span>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-white/50">
                  {BRAND.tagline[lang]}
                </span>
              </span>
            </a>
            <p className="mt-5 max-w-sm text-sm leading-6">{c.desc}</p>
            <a
              href="#contact"
              className="mt-6 inline-flex rounded-full bg-gradient-to-r from-sky to-leaf px-6 py-2.5 text-[13px] font-semibold text-[#04201a] shadow-md shadow-sky/20 transition hover:brightness-110"
            >
              {c.cta}
            </a>
          </div>

          <nav aria-label="Footer" className="md:col-span-1">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.22em] text-emerald-300/80">
              {c.explore}
            </h3>
            <ul className="mt-4 space-y-1.5 text-sm">
              {c.links.map(([label, href]) => (
                <li key={href}>
                  <a
                    href={href}
                    className="inline-block py-1.5 transition hover:text-leaf"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-2">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.22em] text-emerald-300/80">
              {c.office}
            </h3>
            <p className="mt-4 text-sm leading-6">
              {hq.city}
              <br />
              {hq.address}
              <br />
              <a
                href={`tel:${hq.phone.replace(/[^+\d]/g, "")}`}
                className="transition hover:text-leaf"
              >
                {hq.phone}
              </a>
            </p>
          </div>
        </div>

        <div className="mt-12 h-px bg-gradient-to-r from-sky/40 via-leaf/40 to-transparent" />
        <div className="flex flex-wrap items-center justify-between gap-3 pt-6 text-xs text-white/45">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
          <a href="#top" className="transition hover:text-leaf">
            {c.top} ↑
          </a>
        </div>
        <p className="pt-4 text-xs leading-5 text-white/40">{c.disclaimer}</p>
      </div>
    </footer>
  );
}
