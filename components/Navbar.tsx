"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from "react";
import Logo from "@/components/Logo";
import BrandName from "@/components/BrandName";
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

/* Timing. Exit is faster than enter. The panel and the page card always use
   the same duration + easing, so they move as one piece in both directions. */
const OPEN_MS = 780;
const CLOSE_MS = 560;

/* Drawer-style 3D fold.

- The bar folds open downward into one row of items.
- #page-shell becomes a rounded 3D card hinged from the left edge that sits
     a fixed gap (--fm-gap) BELOW the panel and bends back into 3D space.
- The dark backdrop is a fixed pseudo-element on <body> that fades, and the
     card paints its own page background. Nothing swaps the body background,
     so there is no colour flash when the menu closes.
- The card is dimmed with a cheap fixed overlay instead of `filter` on the
     tall page, which was repainting the whole document every frame.
- Clip-path vars (--fm-sy / --fm-bt) change instantly, only the corner
     radius (--fm-r, a registered property) is animated. */
const FOLD_CSS = `
@property --fm-r{syntax:"<length>";inherits:false;initial-value:0px}
:root{
  --fm-in:${OPEN_MS}ms;
  --fm-out:${CLOSE_MS}ms;
  --fm-ease-in:cubic-bezier(.22,1,.36,1);
  --fm-ease-out:cubic-bezier(.4,0,.2,1);
  --fm-gap:16px;
}

/* ---------------------------- panel ---------------------------- */
.fm-root{position:fixed;inset:0;z-index:40;perspective:1800px;perspective-origin:50% 0;visibility:hidden;pointer-events:none;transition:visibility 0s linear calc(var(--fm-out) + 80ms)}
.fm-root[data-open="true"]{visibility:visible;pointer-events:auto;transition-delay:0s}
.fm-scrim{position:absolute;inset:0;border:0;padding:0;background:transparent;cursor:default}
.fm-panel{position:absolute;top:0;left:0;right:0;max-height:calc(100dvh - 1.5rem);overflow-x:hidden;overflow-y:auto;scrollbar-width:none;transform-origin:50% 0;transform:rotateX(-92deg);backface-visibility:hidden;will-change:transform;
  background:radial-gradient(48rem 18rem at 85% 0%,rgba(16,185,129,.26),transparent 62%),radial-gradient(40rem 16rem at 0% 100%,rgba(14,165,233,.16),transparent 62%),#04201a;
  border-radius:0 0 32px 32px;box-shadow:inset 0 -1px 0 rgba(255,255,255,.1),0 26px 50px -22px rgba(0,0,0,.6);
  transition:transform var(--fm-out) var(--fm-ease-out)}
.fm-panel::-webkit-scrollbar{display:none}
.fm-root[data-open="true"] .fm-panel{transform:rotateX(0);transition:transform var(--fm-in) var(--fm-ease-in)}
.fm-panel::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,.5),rgba(0,0,0,0) 55%);opacity:1;transition:opacity var(--fm-out) ease}
.fm-root[data-open="true"] .fm-panel::after{opacity:0;transition-duration:var(--fm-in)}

/* items: quick fade out, staggered arrival in */
.fm-item{opacity:0;transform:translate3d(0,-14px,0);transition:opacity 180ms ease,transform 180ms ease}
.fm-root[data-open="true"] .fm-item{opacity:1;transform:none;transition:opacity 520ms ease,transform 760ms cubic-bezier(.16,1,.3,1);transition-delay:calc(200ms + var(--k) * 55ms)}

.fm-link{position:relative;display:inline-flex;align-items:baseline;gap:.4rem;padding:.55rem .15rem;color:rgba(232,247,240,.68);white-space:nowrap;transition:color .3s ease}
.fm-link::after{content:"";position:absolute;left:0;right:0;bottom:.2rem;height:2px;background:linear-gradient(90deg,#0ea5e9,#4ade80);transform:scaleX(0);transform-origin:0 50%;transition:transform .5s cubic-bezier(.16,1,.3,1)}
.fm-link:hover,.fm-link:focus-visible,.fm-link[data-active="true"]{color:#fff}
.fm-link:hover::after,.fm-link:focus-visible::after,.fm-link[data-active="true"]::after{transform:scaleX(1)}
.fm-link:focus-visible{outline:2px solid #4ade80;outline-offset:4px;border-radius:6px}

/* --------------------- backdrop + dim (on <body>) --------------------- */
body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:#04201a;opacity:0;transition:opacity 0s linear calc(var(--fm-out) + 60ms)}
body[data-menu="open"]::before{opacity:1;transition:opacity 220ms ease}
body::after{content:"";position:fixed;inset:0;z-index:30;pointer-events:none;background:#04201a;opacity:0;transition:opacity var(--fm-out) var(--fm-ease-out)}
body[data-menu="open"]::after{opacity:.24;transition:opacity var(--fm-in) var(--fm-ease-in)}

/* ----------------------------- page card ----------------------------- */
#page-shell{
  --fm-r:0px;
  position:relative;
  isolation:isolate;
  background-color:var(--background,#eef9f3);
  background-image:radial-gradient(56rem 28rem at 85% 0%,rgba(52,211,153,.12),transparent 65%),radial-gradient(48rem 26rem at 10% 35%,rgba(56,189,248,.08),transparent 65%);
  transition:transform var(--fm-out) var(--fm-ease-out),--fm-r var(--fm-out) var(--fm-ease-out);
}
body[data-fm-active] #page-shell{
  clip-path:inset(var(--fm-sy,0px) 0 var(--fm-bt,0px) 0 round var(--fm-r));
  transform-origin:50% var(--fm-sy,0px);
  transform:perspective(1150px) translate3d(0,0,0) rotateX(0deg) scale(1);
  will-change:transform;
}
body[data-menu="open"] #page-shell{
  --fm-r:32px;
  transform:perspective(1150px) translate3d(0,calc(var(--fm-h,112px) + var(--fm-gap)),-36px) rotateX(11deg) scale(.91);
  transition:transform var(--fm-in) var(--fm-ease-in),--fm-r var(--fm-in) var(--fm-ease-in);
}

/* Centered top-edge 3D rim + overhead light-glint */
body[data-fm-active] #page-shell::after{
  content:"";
  position:absolute;
  top:var(--fm-sy,0px);
  left:0;
  right:0;
  height:100dvh;
  z-index:40;
  pointer-events:none;
  border-radius:var(--fm-r);
  box-shadow:
    inset 0 0 0 1px rgba(255,255,255,.16),
    inset 0 2px 0 rgba(167,243,208,.38);
  background:linear-gradient(
    180deg,
    rgba(255,255,255,.16) 0%,
    rgba(167,243,208,.05) 18%,
    transparent 45%
  );
  opacity:0;
  transition:opacity var(--fm-out) var(--fm-ease-out);
}
body[data-menu="open"] #page-shell::after{
  opacity:1;
  transition:opacity var(--fm-in) var(--fm-ease-in);
}

@media (max-width:767px){
  :root{--fm-in:480ms;--fm-out:360ms}
  .fm-root[data-open="true"] .fm-item{transition:opacity 260ms ease,transform 360ms cubic-bezier(.16,1,.3,1);transition-delay:calc(60ms + var(--k) * 18ms)}
}

@media (prefers-reduced-motion:reduce){
  .fm-panel{transform:none!important;opacity:0;transition:opacity 200ms ease!important}
  .fm-root[data-open="true"] .fm-panel{opacity:1}
  .fm-panel::after{display:none}
  .fm-item{transform:none!important;transition:opacity 200ms ease!important;transition-delay:0s!important}
  body::before,body::after{transition:none!important}
  #page-shell,body[data-menu="open"] #page-shell{transition:none!important}
  body[data-menu="open"] #page-shell{--fm-r:0px;transform:translate3d(0,calc(var(--fm-h,112px) + var(--fm-gap)),0)}
  body[data-fm-active] #page-shell::after{display:none}
}
`;

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function Navbar() {
  const { lang, setLang } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("");
  const [open, setOpen] = useState(false);
  const [overHero, setOverHero] = useState(true);
  // The bar is transparent over the hero and forest green everywhere else.
  const barVisible = !overHero;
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

  // Only list sections that really exist on this page. Skip the state update
  // when nothing changed so opening the menu does not trigger a re-render.
  useEffect(() => {
    const next = links
      .filter((l) => document.getElementById(l.id))
      .map((l) => l.id);
    setPresent((prev) =>
      prev && prev.join("|") === next.join("|") ? prev : next,
    );
  }, [open]);

  // While open: the visible screen becomes a rounded 3D card, pushed down by
  // the panel height plus a gap and bent from the left edge. Page scroll is
  // blocked with event handlers (not overflow:hidden, which can reset scroll).
  //
  // Close sequence: data-menu is removed first so the card travels back, and
  // data-fm-active (clip window + vars) is only removed once the motion is
  // over. Removing them earlier is what made the old version flicker.
  const cleanupTimer = useRef<number | null>(null);
  useIsoLayoutEffect(() => {
    if (!open) return;
    const body = document.body;
    const shell = document.getElementById("page-shell");
    if (cleanupTimer.current) {
      window.clearTimeout(cleanupTimer.current);
      cleanupTimer.current = null;
    }

    const measure = () => {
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

    // 1) switch to the flat "active" state, 2) force a style flush so the
    // browser records it, 3) switch to open. The card then animates from flat.
    body.dataset.fmActive = "1";
    void shell?.getBoundingClientRect();
    body.dataset.menu = "open";
    shell?.setAttribute("inert", "");
    window.dispatchEvent(new Event("fm:menu"));

    const ro = panelRef.current ? new ResizeObserver(measure) : null;
    if (panelRef.current) ro?.observe(panelRef.current);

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
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", measure);

      // Start the return trip.
      delete body.dataset.menu;
      shell?.removeAttribute("inert");

      // Tear everything else down only after the card is back in place.
      const closeDuration =
        Number.parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--fm-out",
          ),
        ) || CLOSE_MS;
      cleanupTimer.current = window.setTimeout(() => {
        delete body.dataset.fmActive;
        body.style.removeProperty("--fm-h");
        body.style.removeProperty("--fm-sy");
        body.style.removeProperty("--fm-bt");
        cleanupTimer.current = null;
        window.dispatchEvent(new Event("fm:menu"));
      }, closeDuration + 120);
    };
  }, [open]);

  // Jump to the section while the page is still the tilted card, then close,
  // so the card travels back already showing the right place. The clip vars
  // are not transitioned, so the new window is applied instantly.
  const go = (e: ReactMouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const el = href === "#top" ? null : document.querySelector(href);
    const top = el
      ? Math.max(0, el.getBoundingClientRect().top + window.scrollY - 64)
      : 0;
    window.scrollTo({ top, behavior: "instant" as ScrollBehavior });
    measureRef.current();
    requestAnimationFrame(() => setOpen(false));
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
      <div className="relative z-50">
        {/* Background lives on its own layer and only its opacity changes.
            Toggling backdrop-filter or the background on the bar itself made it
            pop on open and close. On close it fades in late, after the panel has
            folded away, so white text is never shown over the light page. */}
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 rounded-b-[28px] border-b bg-[#04201a]/90 backdrop-blur-xl transition-[opacity,border-color,box-shadow] duration-300 ${
            barVisible && !open ? "opacity-100" : "opacity-0"
          } ${barVisible && !open ? "border-white/10" : "border-transparent"} ${
            scrolled && barVisible && !open
              ? "shadow-lg shadow-black/20"
              : "shadow-none"
          }`}
          style={{ transitionDelay: open ? "0ms" : `${CLOSE_MS * 0.4}ms` }}
        />
        <nav className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-8">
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
                <BrandName name={BRAND.name} />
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
