"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from "react";
import Logo from "@/components/Logo";
import { BRAND } from "@/lib/brand";
import { display } from "@/lib/fonts";
import { useLanguage } from "@/components/LanguageProvider";

const links = [
  { href: "#top", id: "hero", en: "Home", ja: "ホーム" },
  { href: "#about", id: "about", en: "About", ja: "会社概要" },
  { href: "#rainbow", id: "rainbow", en: "Rainbow", ja: "水素の色" },
  { href: "#demand", id: "demand", en: "Market", ja: "市場動向" },
  { href: "#technology", id: "technology", en: "Technology", ja: "技術" },
  { href: "#proof", id: "proof", en: "Track record", ja: "実証実績" },
  {
    href: "#applications",
    id: "applications",
    en: "Applications",
    ja: "活用事例",
  },
  { href: "#projects", id: "projects", en: "Projects", ja: "プロジェクト" },
  { href: "#leadership", id: "leadership", en: "Leadership", ja: "経営陣" },
];

/* Drawer-style 3D fold: the bar folds open downward into one horizontal row of
   items, the items arrive one after another, and #page-shell is pushed down and
   tilts back in 3D underneath. Colours match .hx-forest, the stat band and the
   footer. */
const FOLD_CSS = `
.fm-root{position:fixed;inset:0;z-index:40;perspective:1800px;perspective-origin:50% 0;visibility:hidden;pointer-events:none;transition:visibility 0s linear 850ms}
.fm-root[data-open="true"]{visibility:visible;pointer-events:auto;transition-delay:0s}
.fm-scrim{position:absolute;inset:0;border:0;padding:0;background:transparent;cursor:default}
.fm-panel{position:absolute;top:0;left:0;right:0;max-height:calc(100dvh - 1.5rem);overflow-x:hidden;overflow-y:auto;scrollbar-width:none;transform-origin:50% 0;transform:rotateX(-92deg);backface-visibility:hidden;will-change:transform;
  background:radial-gradient(48rem 18rem at 85% 0%,rgba(16,185,129,.26),transparent 62%),radial-gradient(40rem 16rem at 0% 100%,rgba(14,165,233,.16),transparent 62%),#04201a;
  border-radius:0 0 32px 32px;box-shadow:inset 0 -1px 0 rgba(255,255,255,.1),0 24px 60px -20px rgba(0,0,0,.55);
  transition:transform 800ms cubic-bezier(.76,0,.24,1) 120ms}
.fm-panel::-webkit-scrollbar{display:none}
.fm-root[data-open="true"] .fm-panel{transform:rotateX(0);transition-delay:0s}
.fm-panel::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,.5),rgba(0,0,0,0) 55%);opacity:1;transition:opacity 700ms ease}
.fm-root[data-open="true"] .fm-panel::after{opacity:0}
.fm-item{opacity:0;transform:translate3d(0,-16px,0) rotateX(-45deg);transform-origin:50% 0;transition:opacity 250ms ease,transform 250ms ease}
.fm-root[data-open="true"] .fm-item{opacity:1;transform:none;transition:opacity 600ms ease,transform 900ms cubic-bezier(.16,1,.3,1);transition-delay:calc(380ms + var(--k) * 60ms)}
.fm-link{position:relative;display:inline-flex;align-items:baseline;gap:.4rem;padding:.55rem .15rem;color:rgba(232,247,240,.68);white-space:nowrap;transition:color .3s ease}
.fm-link::after{content:"";position:absolute;left:0;right:0;bottom:.2rem;height:2px;background:linear-gradient(90deg,#0ea5e9,#4ade80);transform:scaleX(0);transform-origin:0 50%;transition:transform .5s cubic-bezier(.16,1,.3,1)}
.fm-link:hover,.fm-link:focus-visible,.fm-link[data-active="true"]{color:#fff}
.fm-link:hover::after,.fm-link:focus-visible::after,.fm-link[data-active="true"]::after{transform:scaleX(1)}
.fm-link:focus-visible{outline:2px solid #4ade80;outline-offset:4px;border-radius:6px}
html:has(body[data-fm-bg]),body[data-fm-bg]{background:#04201a}
#page-shell{clip-path:inset(var(--fm-sy,0px) 0 var(--fm-bt,0px) 0 round 0px);transition:transform 900ms cubic-bezier(.76,0,.24,1),clip-path 900ms cubic-bezier(.76,0,.24,1),filter 600ms ease}
body[data-menu="open"] #page-shell{clip-path:inset(var(--fm-sy,0px) 0 var(--fm-bt,0px) 0 round 32px);transform:perspective(1400px) translate3d(0,calc(var(--fm-h,7rem) + 16px),-120px) rotateX(7deg) scale(.93);transform-origin:50% var(--fm-sy,0px);filter:brightness(.88)}
@media (prefers-reduced-motion:reduce){
  .fm-panel{transform:none!important;opacity:0;transition:opacity 200ms ease!important}
  .fm-root[data-open="true"] .fm-panel{opacity:1}
  .fm-panel::after{display:none}
  .fm-item{transform:none!important;transition:opacity 200ms ease!important;transition-delay:0s!important}
  #page-shell{transition:none}
  body[data-menu="open"] #page-shell{transform:translate3d(0,var(--fm-h,7rem),0);filter:none;clip-path:none}
}
`;

export default function Navbar() {
  const { lang, setLang } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("");
  const [open, setOpen] = useState(false);
  const [overHero, setOverHero] = useState(true);
  // Bar is transparent over the hero, forest green (same as the footer and
  // stat band) everywhere else. Text is light in both states.
  const solid = !overHero && !open;
  const panelRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<() => void>(() => {});
  const [present, setPresent] = useState<string[] | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      const hero = document.getElementById("hero");
      setOverHero(hero ? hero.getBoundingClientRect().bottom > 96 : false);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const sections = links
      .map((l) => document.getElementById(l.id))
      .filter((el): el is HTMLElement => Boolean(el));

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActiveId(visible.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.25, 0.5] },
    );

    sections.forEach((s) => observer.observe(s));
    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  // Only list sections that really exist on this page.
  useEffect(() => {
    setPresent(
      links.filter((l) => document.getElementById(l.id)).map((l) => l.id),
    );
  }, [open]);

  // While open: turn the visible screen into a rounded card, push it down by
  // the panel height and tilt it back in 3D (body attribute + CSS vars). Page
  // scroll is blocked with event handlers (not overflow:hidden, which can
  // reset the scroll position). Vars are cleared after the close animation.
  const cleanupTimer = useRef<number | null>(null);
  useEffect(() => {
    if (!open) return;
    const body = document.body;
    if (cleanupTimer.current) {
      window.clearTimeout(cleanupTimer.current);
      cleanupTimer.current = null;
    }
    const measure = () => {
      const shell = document.getElementById("page-shell");
      const sy = window.scrollY;
      const total = shell
        ? shell.offsetHeight
        : document.documentElement.scrollHeight;
      body.style.setProperty("--fm-sy", `${sy}px`);
      body.style.setProperty(
        "--fm-bt",
        `${Math.max(0, total - sy - window.innerHeight)}px`,
      );
      body.style.setProperty(
        "--fm-h",
        `${panelRef.current?.offsetHeight ?? 112}px`,
      );
    };
    measureRef.current = measure;
    measure();

    const ro = panelRef.current ? new ResizeObserver(measure) : null;
    if (panelRef.current) ro?.observe(panelRef.current);

    body.dataset.menu = "open";
    body.dataset.fmBg = "1";
    window.dispatchEvent(new Event("fm:menu"));

    const stop = (e: Event) => {
      if (panelRef.current?.contains(e.target as Node)) return;
      e.preventDefault();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (
        [
          "ArrowUp",
          "ArrowDown",
          "PageUp",
          "PageDown",
          "Home",
          "End",
          " ",
        ].includes(e.key)
      )
        e.preventDefault();
    };
    window.addEventListener("wheel", stop, { passive: false });
    window.addEventListener("touchmove", stop, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", measure);
    return () => {
      ro?.disconnect();
      delete body.dataset.menu;
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", measure);
      cleanupTimer.current = window.setTimeout(() => {
        body.style.removeProperty("--fm-h");
        body.style.removeProperty("--fm-sy");
        body.style.removeProperty("--fm-bt");
        delete body.dataset.fmBg;
        window.dispatchEvent(new Event("fm:menu"));
      }, 1000);
    };
  }, [open]);

  // Jump to the section while the page is still the tilted card, then close,
  // so the card folds back already showing the right place.
  const go = (e: ReactMouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const el = href === "#top" ? null : document.querySelector(href);
    const top = el
      ? Math.max(0, el.getBoundingClientRect().top + window.scrollY - 64)
      : 0;
    window.scrollTo({ top, behavior: "instant" as ScrollBehavior });
    requestAnimationFrame(() => {
      measureRef.current();
      setOpen(false);
    });
  };

  const contactLabel = lang === "ja" ? "お問い合わせ" : "Contact";
  const menuLabel = lang === "ja" ? "メニュー" : "Menu";
  const closeLabel = lang === "ja" ? "閉じる" : "Close";
  const shown = present ? links.filter((l) => present.includes(l.id)) : links;
  const items = [
    ...shown.map((l) => ({ href: l.href, id: l.id, label: l[lang] })),
    { href: "#contact", id: "contact", label: contactLabel },
  ];

  const langBtn = (code: "en" | "ja", text: string) => (
    <button
      type="button"
      onClick={() => setLang(code)}
      aria-pressed={lang === code}
      className={`min-h-9 min-w-10 rounded-full px-2.5 py-1.5 transition sm:px-3 ${
        lang === code
          ? "bg-white text-[#04201a]"
          : "text-white/80 hover:text-white"
      }`}
    >
      {text}
    </button>
  );

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <style dangerouslySetInnerHTML={{ __html: FOLD_CSS }} />

      {/* ------------------------- DROP-DOWN FOLD MENU ------------------------ */}
      <div
        id="site-menu"
        className="fm-root"
        data-open={open}
        role="dialog"
        aria-modal="true"
        aria-label={menuLabel}
        aria-hidden={!open}
      >
        <button
          type="button"
          className="fm-scrim"
          aria-label={closeLabel}
          tabIndex={-1}
          onClick={() => setOpen(false)}
        />
        <div ref={panelRef} className="fm-panel">
          <nav
            aria-label="Primary"
            className="mx-auto max-w-7xl px-5 pb-6 pt-[4.5rem] sm:px-8 sm:pb-7"
          >
            <ul className="grid grid-cols-2 justify-items-center gap-x-6 gap-y-1 text-center sm:grid-cols-3 md:flex md:flex-wrap md:items-center md:justify-center md:gap-x-8 lg:gap-x-12">
              {items.map((l, i) => (
                <li
                  key={l.href}
                  className="fm-item"
                  style={{ "--k": i } as CSSProperties}
                >
                  <a
                    href={l.href}
                    onClick={(e) => go(e, l.href)}
                    tabIndex={open ? 0 : -1}
                    data-active={activeId === l.id}
                    className="fm-link"
                  >
                    <span
                      className={`${display.className} text-lg font-semibold tracking-tight lg:text-xl xl:text-2xl`}
                    >
                      {l.label}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      {/* ------------------------------- BAR -------------------------------- */}
      <div
        className={`relative z-50 rounded-b-[28px] transition-[background-color,box-shadow,border-color] duration-300 ${
          solid
            ? "border-b border-white/10 bg-[#04201a]/90 backdrop-blur-xl"
            : "bg-transparent"
        } ${scrolled && solid && !open ? "shadow-lg shadow-black/20" : ""}`}
      >
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-8">
          <a
            href="#top"
            className="flex min-w-0 items-center gap-2.5 sm:gap-3"
            onClick={() => setOpen(false)}
          >
            <Logo
              size={38}
              className="text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]"
            />
            <span className="leading-tight">
              <span
                className={`${display.className} block text-base font-semibold tracking-[0.1em] text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.5)]`}
              >
                {BRAND.name}
              </span>
              <span className="hidden text-[10px] uppercase tracking-[0.2em] text-white/75 [text-shadow:0_1px_8px_rgba(0,0,0,0.5)] min-[400px]:block">
                {BRAND.tagline[lang]}
              </span>
            </span>
          </a>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <div
              role="group"
              aria-label="Language selector"
              className="inline-flex items-center rounded-full border border-white/25 bg-white/10 p-0.5 text-[11px] font-medium backdrop-blur"
            >
              {langBtn("en", "EN")}
              {langBtn("ja", "日本語")}
            </div>

            <a
              href="#contact"
              className="hidden rounded-full bg-gradient-to-r from-sky to-leaf px-6 py-2.5 text-[13px] font-semibold text-[#04201a] shadow-md shadow-sky/20 transition hover:brightness-110 sm:inline-block"
            >
              {contactLabel}
            </a>

            <button
              type="button"
              aria-label={open ? closeLabel : menuLabel}
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen((v) => !v)}
              className="flex h-11 items-center gap-2.5 rounded-full px-2 text-white transition hover:bg-white/10 sm:px-3"
            >
              <span className="hidden text-[13px] font-medium sm:block">
                {open ? closeLabel : menuLabel}
              </span>
              <span className="relative block h-3.5 w-5">
                <span
                  className={`absolute left-0 h-px w-5 bg-current transition-all duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`}
                />
                <span
                  className={`absolute left-0 top-1.5 h-px w-5 bg-current transition-opacity duration-300 ${open ? "opacity-0" : ""}`}
                />
                <span
                  className={`absolute left-0 h-px w-5 bg-current transition-all duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`}
                />
              </span>
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
