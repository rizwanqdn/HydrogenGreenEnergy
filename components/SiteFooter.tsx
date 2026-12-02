"use client";

import Logo from "@/components/Logo";
import { BRAND } from "@/lib/brand";
import { company } from "@/lib/company";
import { display } from "@/lib/fonts";
import { useLanguage } from "@/components/LanguageProvider";

/* Footer on the site's forest-green background (.hx-forest).
   Only links to sections that exist on the page. */
const COPY = {
  en: {
    desc: "Japanese green hydrogen technology for governments and industry worldwide, for a sustainable global energy future.",
    explore: "Explore",
    links: [
      ["Home", "#top"],
      ["Hydrogen rainbow", "#rainbow"],
      ["Applications", "#applications"],
      ["Contact", "#contact"],
    ],
    office: "Head office & enquiries",
    hqLabel: "Japan headquarters",
    phoneLabel: "Telephone",
    emailLabel: "Direct email",
    hqNote:
      "All investor, government and partnership enquiries are handled by our Japan headquarters.",
    cta: "Start a conversation",
    top: "Back to top",
    disclaimer:
      "This website is for general information only. It is not an offer to sell or a solicitation to buy any security and is not investment advice. Market figures and government targets are drawn from public announcements and industry sources and may change. Third-party projects, products and names are referenced as examples of the wider hydrogen industry and remain the property of their respective owners.",
  },
  ja: {
    desc: "持続可能なグローバルエネルギーの未来に向けて、日本発のグリーン水素技術を世界中の政府・産業界へ。",
    explore: "ページ",
    links: [
      ["ホーム", "#top"],
      ["水素レインボー", "#rainbow"],
      ["活用事例", "#applications"],
      ["お問い合わせ", "#contact"],
    ],
    office: "本社・お問い合わせ",
    hqLabel: "日本本社",
    phoneLabel: "代表電話",
    emailLabel: "メール",
    hqNote: "すべてのお問い合わせは日本本社にて対応いたします。",
    cta: "お問い合わせ",
    top: "ページ上部へ",
    disclaimer:
      "本ウェブサイトは一般的な情報提供を目的としたものであり、有価証券の売買の勧誘や投資助言ではありません。市場データおよび各国政府の目標は公表情報および業界資料に基づいており、予告なく変更される場合があります。第三者のプロジェクト・製品・名称は水素産業全体の事例として言及したものであり、各権利者に帰属します。",
  },
} as const;

const focusRing =
  "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300";

export default function SiteFooter() {
  const { lang } = useLanguage();
  const c = COPY[lang];
  const hq = company.hq;

  return (
    <footer className="hx-forest text-white/65">
      <div className="hx-bar h-[3px] w-full" aria-hidden />
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Brand & primary CTA */}
          <div className="lg:col-span-5">
            <a
              href="#top"
              className={`inline-flex items-center gap-3 text-white ${focusRing}`}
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

            <p className="mt-5 max-w-sm text-sm leading-6 text-white/65">
              {c.desc}
            </p>

            <a
              href="#contact"
              className="hx-press group mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-sky via-emerald-400 to-leaf px-6 py-2.5 text-[13px] font-semibold tracking-wide text-[#04201a] shadow-[0_10px_24px_-6px_rgba(16,185,129,0.4)] transition-[filter,box-shadow] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300 motion-reduce:transition-none"
            >
              {c.cta}
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </a>
          </div>

          {/* Navigation */}
          <nav aria-label="Footer" className="lg:col-span-2">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.22em] text-emerald-300/80">
              {c.explore}
            </h3>
            <ul className="mt-4 space-y-1 text-sm">
              {c.links.map(([label, href]) => (
                <li key={href}>
                  <a
                    href={href}
                    className={`inline-block py-1.5 text-white/70 transition-colors hover:text-leaf motion-reduce:transition-none ${focusRing}`}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Corporate Contact & Head Office */}
          <div className="lg:col-span-5">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.22em] text-emerald-300/80">
              {c.office}
            </h3>

            <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
              <address className="space-y-4 not-italic">
                {/* Address */}
                <div className="flex items-start gap-3.5">
                  <span
                    aria-hidden
                    className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-emerald-300"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">
                      {c.hqLabel}
                    </p>
                    <p className="mt-1 text-sm font-medium text-white/95">
                      {hq.city}
                    </p>
                    <p className="mt-0.5 text-sm leading-6 text-white/65">
                      {hq.address}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 border-t border-white/10 pt-4 sm:grid-cols-2">
                  {/* Phone */}
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden
                      className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-emerald-300"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">
                        {c.phoneLabel}
                      </p>
                      <a
                        href={`tel:${hq.phone.replace(/[^+\d]/g, "")}`}
                        className={`mt-1 inline-block text-sm font-medium tabular-nums text-white/90 transition-colors hover:text-leaf motion-reduce:transition-none ${focusRing}`}
                      >
                        {hq.phone}
                      </a>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden
                      className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-emerald-300"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect width="20" height="16" x="2" y="4" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">
                        {c.emailLabel}
                      </p>
                      <a
                        href={`mailto:${company.email}`}
                        className={`mt-1 inline-block break-all text-sm font-medium text-white/90 transition-colors hover:text-leaf motion-reduce:transition-none ${focusRing}`}
                      >
                        {company.email}
                      </a>
                    </div>
                  </div>
                </div>
              </address>

              <p className="mt-4 border-t border-white/10 pt-3.5 text-xs leading-5 text-white/50">
                {c.hqNote}
              </p>
            </div>
          </div>
        </div>

        {/* Legal disclaimer & bottom bar */}
        <div className="mt-12 h-px bg-gradient-to-r from-sky/40 via-leaf/40 to-transparent" />

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/50">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
          <a
            href="#top"
            className={`group inline-flex items-center gap-1.5 text-white/60 transition-colors hover:text-leaf motion-reduce:transition-none ${focusRing}`}
          >
            {c.top}
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 motion-reduce:transition-none"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M12 19V5M6 11l6-6 6 6" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
