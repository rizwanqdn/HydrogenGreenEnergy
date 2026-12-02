"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Player } from "@remotion/player";
import { PerspectiveMarquee } from "@/components/ui/remocn-perspective-marquee";
import Navbar from "@/components/Navbar";
import { company } from "@/lib/company";
import { BRAND } from "@/lib/brand";
import StoryHero from "@/components/StoryHero";
import HydrogenRainbow from "@/components/HydrogenRainbowScroll";
import HydrogenEndToEnd from "@/components/HydrogenEndToEnd";
import { useLanguage } from "@/components/LanguageProvider";
import SectionHeader from "@/components/SectionHeader";
import ContactSection from "@/components/ContactSection";
import SiteFooter from "@/components/SiteFooter";
import HydrogenPhotoGrid from "@/components/HydrogenPhotoGrid";

/* -------------------------------------------------------------------------- */
/*  Green-hydrogen visual layer (palette, compositor-only motion, helpers)    */
/* -------------------------------------------------------------------------- */

const HX_CSS = `
html{scroll-behavior:smooth}
html,body{overflow-x:clip!important}
main{overflow:visible!important}
.hx-kenburns{animation:hx-kb 22s ease-in-out infinite alternate}
@keyframes hx-kb{from{transform:scale(1) translate3d(0,0,0)}to{transform:scale(1.07) translate3d(-1%,-1%,0)}}
section[id]{scroll-margin-top:4.5rem}
.hx-bar{background:linear-gradient(90deg,#0ea5e9,#10b981,#4ade80,#0ea5e9);background-size:200% 100%;animation:hx-pan 7s linear infinite}
.hx-mint{background:radial-gradient(52rem 26rem at 88% -8%,rgba(16,185,129,.12),transparent 62%),radial-gradient(40rem 22rem at -8% 108%,rgba(14,165,233,.09),transparent 62%),#f2faf6}
.hx-forest{background:radial-gradient(48rem 26rem at 82% -4%,rgba(16,185,129,.24),transparent 62%),radial-gradient(38rem 24rem at -6% 104%,rgba(14,165,233,.16),transparent 62%),#04201a}
.hx-shine{position:relative;overflow:hidden}
.hx-shine::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.16) 50%,transparent 65%);transform:translateX(-130%);animation:hx-shine 7s ease-in-out infinite}
.hx-marquee{display:flex;width:max-content;animation:hx-marquee 42s linear infinite}
.hx-marquee:hover{animation-play-state:paused}
.hx-press{transition-property:transform,background-color,border-color;transition-duration:150ms;transition-timing-function:ease-out}
.hx-press:active{transform:scale(.97)}
.hx-zoom img{transition:transform 900ms cubic-bezier(.2,.7,.2,1)}
.hx-zoom:hover img{transform:scale(1.05)}
@keyframes hx-pan{to{background-position:200% 0}}
@keyframes hx-shine{0%,60%{transform:translateX(-130%)}100%{transform:translateX(130%)}}
@keyframes hx-marquee{to{transform:translateX(-50%)}}
@keyframes hx-swap{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes hx-fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.hx-swap{animation:hx-swap .5s cubic-bezier(.2,.7,.2,1)}
.hx-fill{transform-origin:left;animation:hx-fill 5.5s linear forwards}

/* Native CSS Scroll Progress (Zero JS in supported browsers) */
@supports (animation-timeline: scroll()) {
  .hx-scroll-progress {
    animation: hx-progress-grow linear both;
    animation-timeline: scroll(root block);
  }
}
@keyframes hx-progress-grow {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}

/* Low-GPU compositor-only scroll reveal */
.hx-reveal {
  opacity: 0;
  transform: translate3d(0, 22px, 0);
  transition: opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1),
              transform 0.65s cubic-bezier(0.16, 1, 0.3, 1);
}
.hx-reveal[data-visible="true"] {
  opacity: 1;
  transform: translate3d(0, 0, 0);
}

@media (prefers-reduced-motion:reduce){
  .hx-swap,.hx-fill{animation:none}
  html{scroll-behavior:auto}
  .hx-bar,.hx-shine::after,.hx-marquee,.hx-kenburns{animation:none}
  .hx-zoom:hover img{transform:none}
  .hx-reveal{opacity:1!important;transform:none!important;transition:none!important}
}
`;

/* -------------------------------------------------------------------------- */
/*  Low-GPU Scroll Progress Bar                                               */
/* -------------------------------------------------------------------------- */

function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (CSS.supports("animation-timeline", "scroll()")) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const el = barRef.current;
      if (!el) return;
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const p = max > 0 ? h.scrollTop / max : 0;
      el.style.transform = `scaleX(${p})`;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      ref={barRef}
      aria-hidden
      className="hx-scroll-progress pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] origin-left bg-gradient-to-r from-sky via-emerald-500 to-leaf"
      style={{ transform: "scaleX(0)" }}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  Low-GPU Scroll Reveal Wrapper                                             */
/* -------------------------------------------------------------------------- */

function ScrollSection({
  children,
  delay = 0,
}: {
  children: ReactNode;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -32px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-visible={visible}
      style={{ transitionDelay: `${delay}ms` }}
      className="hx-reveal"
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  StatBand with Light Green BG, Emerald Text & 3D Perspective Marquee       */
/* -------------------------------------------------------------------------- */

const BAND = {
  en: {
    stats: [
      ["< 10 atm", "Low-pressure solid-state hydrogen storage"],
      ["1/1000", "Of the gas volume once stored in alloy"],
      ["12 Mt / yr", "Japan’s 2040 hydrogen target"],
      ["World first", "Metal hydride shipment, Australia to Indonesia"],
    ],
    ticker: [
      "Green hydrogen",
      "Metal hydride storage",
      "Zero emissions",
      "AI energy management",
      "Japan × Australia",
      "Export-ready supply chain",
    ],
  },
  ja: {
    stats: [
      ["10気圧未満", "低圧・固体での安全な水素貯蔵"],
      ["1/1000", "合金に貯蔵した際の気体体積比"],
      ["年間1,200万t", "日本の2040年水素導入目標"],
      ["世界初", "金属水素化物でのオーストラリア→インドネシア輸送"],
    ],
    ticker: [
      "グリーン水素",
      "金属水素化物貯蔵",
      "ゼロエミッション",
      "AIエネルギー管理",
      "日本 × オーストラリア",
      "輸出対応サプライチェーン",
    ],
  },
} as const;

function StatBand({ lang }: { lang: "en" | "ja" }) {
  const b = BAND[lang];
  const bandRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = bandRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={bandRef}
      className="relative overflow-hidden border-y border-emerald-900/10 bg-[#eef9f3] text-[#04201a]"
      aria-label="Highlights"
    >
      {/* Subtle top emerald radial tint */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(40rem 18rem at 50% 0%, rgba(16,185,129,0.12), transparent 70%)",
        }}
      />

      {/* Stats Grid */}
      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-12 sm:px-8 sm:pb-10 sm:pt-16">
        <dl className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {b.stats.map(([v, l], i) => (
            <div
              key={v}
              data-visible={visible}
              style={{ transitionDelay: `${i * 75}ms` }}
              className="hx-reveal group relative rounded-2xl border border-emerald-900/10 bg-white/80 p-4 shadow-sm transition-colors duration-200 hover:-translate-y-1 hover:border-emerald-500/40 sm:p-5"
            >
              <span
                aria-hidden
                className="absolute inset-y-4 left-0 w-[3px] rounded-full bg-gradient-to-b from-emerald-500 to-teal-600 opacity-80 transition-opacity group-hover:opacity-100"
              />
              <dt className="text-xl font-semibold tabular-nums tracking-tight text-emerald-800 sm:text-3xl">
                {v}
              </dt>
              <dd className="mt-1.5 text-pretty text-xs leading-5 text-emerald-950/70 sm:text-sm sm:leading-6">
                {l}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* 3D Perspective Marquee (Light Green BG + Emerald Green Text) */}
      <div
        className="relative h-28 w-full border-t border-emerald-900/10 sm:h-36"
        aria-hidden
      >
        <Player
          component={PerspectiveMarquee}
          inputProps={{
            items: [...b.ticker],
            fontSize: 64,
            fontWeight: 700,
            color: "#065f46",
            background: "#eef9f3",
            fadeColor: "#eef9f3",
            rotateY: -22,
            rotateX: 8,
            perspective: 1200,
            pixelsPerFrame: 2,
            speed: 1,
          }}
          durationInFrames={100000}
          compositionWidth={1280}
          compositionHeight={200}
          fps={30}
          autoPlay
          loop
          controls={false}
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Bilingual Content                                                         */
/* -------------------------------------------------------------------------- */

const CONTENT = {
  en: {
    about: {
      eyebrow: "About us",
      title: "A Japanese hydrogen technology company serving the world",
      desc: "Based in Japan, where hydrogen is a national strategic priority, we provide the technology and infrastructure that connect renewable energy to the people and industries that use it, wherever our partners operate.",
      profile: [
        ["Company name", `${BRAND.name} (${BRAND.tagline.en})`],
        ["Established", company.established],
        [
          "Business",
          "Green hydrogen production, storage, transportation and local-use infrastructure",
        ],
        ["Headquarters", `${company.hq.city}`],
        [
          "Customers",
          "Governments, public agencies and industry partners worldwide",
        ],
        [
          "Core technology",
          "Metal hydride hydrogen storage and AI-driven integrated energy management",
        ],
      ] as [string, string][],
      structure: [
        {
          tag: "01 · Produce",
          title: "Green hydrogen production",
          role: "From renewable power",
          items: [
            "Water electrolysis powered by solar and wind",
            "Low-cost production systems developed in Japan",
            "AI-driven energy management, optimisation and security",
            "Infrastructure design and build-out",
          ],
        },
        {
          tag: "02 · Store & transport",
          title: "Metal hydride storage and logistics",
          role: "Safe, compact, transportable",
          items: [
            "Solid-state storage below 10 atm",
            "Container-format transport by road, rail and sea",
            "Long-term, stable storage",
            "Suited to export and long-distance supply",
          ],
        },
        {
          tag: "03 · Use",
          title: "Local consumption",
          role: "Hydrogen in everyday infrastructure",
          items: [
            "Hydrogen bus, truck and car fleets",
            "Fuel-cell power for industry and microgrids",
            "Zero-emission buildings and smart cities",
            "Refuelling and supply infrastructure",
          ],
        },
      ],
    },
    rainbow: {
      eyebrow: "The Hydrogen Rainbow",
      title: "Challenges of the ‘Hydrogen Rainbow’",
      desc: "When hydrogen emerged as a promising future energy source, researchers began exploring ways to produce and mobilize it on a global scale. The ultimate goal is to produce Green Hydrogen with zero carbon emissions, a journey that has proven far from easy. To distinguish between production methods and their environmental impacts, the energy industry categorizes hydrogen by colour.",
      emissionsLabel: "CO₂ impact",
      items: [
        {
          name: "Gray hydrogen",
          hex: "#9ca3af",
          impact: "High",
          text: "Produced by heating natural gas with steam, which releases high volumes of CO₂ into the atmosphere.",
        },
        {
          name: "Blue hydrogen",
          hex: "#0ea5e9",
          impact: "Reduced",
          text: "Produced the same way as gray hydrogen, except the resulting CO₂ is captured and stored underground or repurposed rather than released.",
        },
        {
          name: "Turquoise hydrogen",
          hex: "#14b8a6",
          impact: "No CO₂",
          text: "Uses methane pyrolysis to split natural gas without oxygen. This produces zero CO₂ emissions, leaving behind solid carbon instead.",
        },
        {
          name: "Brown & black hydrogen",
          hex: "#78350f",
          impact: "Highest",
          text: "Just as their dark colours suggest, these methods generate the highest CO₂ emissions by gasifying coal (brown lignite or black bituminous coal).",
        },
        {
          name: "Pink hydrogen",
          hex: "#f472b6",
          impact: "Zero carbon",
          text: "Generated using nuclear energy. It produces zero carbon emissions, but remains controversial due to the long-term risks of radioactive waste.",
        },
        {
          name: "Yellow hydrogen",
          hex: "#facc15",
          impact: "Grid-dependent",
          text: "Produced using standard grid power. One of the easiest routes, but rarely zero-emission because most grids still rely heavily on fossil fuels.",
        },
        {
          name: "White hydrogen",
          hex: "#e2e8f0",
          impact: "Natural",
          text: "Naturally occurring hydrogen found in underground geological reservoirs. Access comes down to geographical luck for countries with deposits.",
        },
        {
          name: "Green hydrogen",
          hex: "#22c55e",
          impact: "Zero",
          text: "The only truly clean option, produced by splitting water using 100% renewable electricity from solar panels and wind turbines.",
          highlight: true,
        },
      ],
      endToEnd: {
        eyebrow: "The real challenge",
        title: "Going “green” end-to-end",
        desc: "Producing green hydrogen is only the first step. To truly achieve zero emissions, the entire supply chain must remain green, from storage and long-distance transport to final delivery.",
        chain: [
          {
            title: "Produce",
            text: "Split water using 100% solar and wind electricity with zero carbon emissions.",
          },
          {
            title: "Store",
            text: "Lock hydrogen safely inside solid-state metal hydride alloys below 10 atm.",
          },
          {
            title: "Transport",
            text: "Ship containerised alloy tanks by road, rail, and sea without cryogenic boil-off.",
          },
          {
            title: "Deliver",
            text: "Release clean hydrogen on demand for fleets, fuel-cell power, and smart cities.",
          },
        ],
        hurdlesTitle:
          "For industries and consumers to switch away from fossil fuels, green hydrogen must clear three final hurdles:",
        hurdles: [
          {
            n: "01",
            title: "Cheaper",
            text: "It needs to cost less than the fuels it replaces.",
          },
          {
            n: "02",
            title: "Supported by infrastructure",
            text: "Widespread production, storage, transport and refuelling infrastructure.",
          },
          {
            n: "03",
            title: "Available at scale",
            text: "Readily available in the volumes industries and cities need.",
          },
        ],
      },
    },
    market: {
      eyebrow: "The market",
      title:
        "A 100-million-tonne market that is still almost entirely fossil-based",
      desc: "Hydrogen demand is dominated by grey hydrogen made from natural gas for refining and chemicals. Governments are now committing to clean hydrogen at scale, and no single producing region can supply it all.",
      consumptionTitle: "Where hydrogen is used today",
      consumptionSub: "Share of global consumption by industry",
      consumption: [
        { label: "Ammonia & fertiliser", value: 55, color: "bg-teal" },
        { label: "Oil refining", value: 25, color: "bg-navy" },
        { label: "Methanol", value: 10, color: "bg-leaf" },
        {
          label: "Other, incl. energy & mobility",
          value: 10,
          color: "bg-ink/30",
        },
      ],
      consumptionNote:
        "Clean sectors such as heavy road transport, shipping, aviation and power are still under 10% of demand. That gap is the opportunity.",
      tableHeaders: ["Country / region", "Target", "Detail"],
      targets: [
        [
          "Japan",
          "12 Mt / yr",
          "By 2040, domestic and overseas. Government interest is focused on green hydrogen, with a cost target of ¥30/Nm³.",
        ],
        [
          "United States",
          "10 → 50 Mt / yr",
          "10 Mt by 2030, 20 Mt by 2040, 50 Mt by 2050.",
        ],
        [
          "European Union",
          "10 + 10 Mt / yr",
          "40 GW of electrolysers for 10 Mt green hydrogen by 2030, plus 10 Mt of imports (REPowerEU).",
        ],
        [
          "South Korea",
          "5 Mt / yr",
          "Clean hydrogen by 2050, of which 3 Mt green.",
        ],
        [
          "United Kingdom",
          "10 GW",
          "Low-carbon hydrogen capacity by 2030, including 5 GW electrolytic.",
        ],
        ["Germany", "10 GW", "Hydrogen production capacity by 2030."],
        ["France", "6.5 GW", "Water electrolysis capacity by 2030."],
        ["China", "1–2 Mt CO₂", "Annual emissions reduction targeted by 2025."],
      ],
      sourceNote:
        "Consumption split: Hydrogen Europe. Targets as announced by each government, 2020–2023.",
    },
    technology: {
      eyebrow: "Our technology",
      title: "Hydrogen stored as a solid: safer, denser, easier to ship",
      desc: "Metal hydride storage binds hydrogen inside a metal alloy. It is considered one of the safest and most space-efficient ways to hold hydrogen, and sits at the centre of Japan’s emerging hydrogen society.",
      photoAlt: "Containerised metal hydride hydrogen storage system",
      volumeTitle: "Space needed to store 1,000 m³ of hydrogen",
      volumeSub:
        "Substance only, without container. Bar length uses a logarithmic scale.",
      volumes: [
        { label: "Low-pressure gas tank", value: 100 },
        { label: "High-pressure gas", value: 6.7 },
        { label: "Liquid hydrogen", value: 1.3 },
        { label: "Hydrogen storage alloy", value: 0.9, best: true },
      ],
      benefits: [
        {
          icon: "shield" as const,
          title: "Safe by design",
          text: "Hydrogen is held chemically inside a solid alloy at low pressure, removing the high-pressure and cryogenic risks of compression or liquefaction.",
        },
        {
          icon: "cube" as const,
          title: "Compact",
          text: "Stored hydrogen occupies less than 1/1000 of its gas volume, so facilities need far less space than conventional tanks.",
        },
        {
          icon: "clock" as const,
          title: "Long-term stability",
          text: "A stable hydride holds hydrogen safely for extended periods, suited to seasonal storage and shipping.",
        },
        {
          icon: "bolt" as const,
          title: "Simple to operate",
          text: "Absorbs and releases hydrogen below 10 atm (1 MPa)—exempt from Japan’s High Pressure Gas Safety Act—enabling safe urban, industrial and residential use.",
        },
      ],
      compHeaders: [
        "Storage medium",
        "Volumetric efficiency",
        "Operating pressure",
        "Safety / risk profile",
      ],
      comparison: [
        {
          medium: "Metal hydride alloys",
          volumetric: "Highest (~1/2 volume of liquid H₂)",
          pressure: "Low (< 10 atm / 1 MPa)",
          risk: "Highly stable; low risk",
          best: true,
        },
        {
          medium: "Liquid hydrogen",
          volumetric: "Moderate",
          pressure: "Atmospheric, but below −253 °C",
          risk: "Cryogenic boil-off; high energy input",
        },
        {
          medium: "Compressed gas",
          volumetric: "Lowest (~7× larger than alloy volume)",
          pressure: "High (350–700 bar)",
          risk: "High stress; structural explosion risk",
        },
      ],
      rd: {
        eyebrow: "Japanese academic R&D",
        title: "Low-cost green hydrogen production backed by Japanese research",
        text: "Research led by Professor Tatsuo Kono (Kono Laboratory, Hydrogen Energy Division, The University of Tokyo) focuses on combining renewable water electrolysis, hydrogen storage, and batteries with AI-driven prediction to stabilize grids, capture surplus renewable power, and dramatically lower green hydrogen production costs.",
      },
      howEyebrow: "How it works",
      howTitle: "From wind and sun to usable power in four steps",
      howDesc:
        "Click any stage below to inspect how solid-state metal hydride technology absorbs, transports, and releases clean hydrogen safely.",
    },
    proof: {
      eyebrow: "Track record",
      title: "Japanese hydrogen technology, proven in the field",
      desc: "A Japanese government-backed pilot at Bolivar, Adelaide, led by Marubeni, produces green hydrogen from renewable power and has shipped it to Indonesia in metal hydride alloy tanks, a world first.",
      photoAlt:
        "Aerial view of Hydrogen Park Adelaide and the Marubeni hydrogen pilot at Bolivar",
      stats: [
        [
          "$12.5M",
          "Japanese government funding to Marubeni for green hydrogen production",
        ],
        ["Bolivar, SA", "Pilot site in Adelaide, South Australia"],
        [
          "Indonesia",
          "Green hydrogen exported via metal hydride alloy tank to power fuel cells in an industrial park",
        ],
        [
          "Local use",
          "Also supplied to a South Australian natural gas power plant and a wastewater plant",
        ],
      ],
      chainLabel: "The demonstrated supply chain",
      chain: [
        {
          t: "Production",
          s: "South Australia",
          d: "Solar and wind power an electrolyser, managed by an energy management system.",
        },
        {
          t: "Transport",
          s: "By sea, in containers",
          d: "Hydrogen stored in metal hydride tanks ships safely at low pressure.",
        },
        {
          t: "Utilisation",
          s: "Indonesia",
          d: "Fuel cells convert hydrogen to power and heat for an industrial town.",
        },
      ],
    },
    applications: {
      eyebrow: "Applications",
      title: "Transport is already shifting to hydrogen",
      desc: "Japan has deployed hydrogen buses, trucks, stations and vessels, changing its infrastructure quickly. This is the local demand that hydrogen infrastructure can serve from day one.",
      gallery: [
        {
          src: "/images/fuel-cell-bus.jpg",
          title: "Fuel-cell buses",
          text: "Zero-emission public transport operating across Japan.",
          span: "lg:col-span-2",
        },
        {
          src: "/images/hydrogen-station.jpg",
          title: "Hydrogen stations",
          text: "Refuelling networks that make fleets practical.",
          span: "",
        },
        {
          src: "/images/fuel-cell-trucks.jpg",
          title: "Freight trucks",
          text: "Zero-emission logistics for major carriers.",
          span: "",
        },
        {
          src: "/images/hydrogen-ferry.jpg",
          title: "Ferries and vessels",
          text: "Hydrogen is moving onto the water.",
          span: "",
        },
        {
          src: "/images/green-hydrogen-ship.jpg",
          title: "Green hydrogen cargo ship",
          text: "Marine transport shifting to hydrogen.",
          span: "",
        },
        {
          src: "/images/hydrogen-jet-engine.jpg",
          title: "Hydrogen aviation",
          text: "Rolls-Royce and easyJet have tested a 100% hydrogen-fuelled jet engine.",
          span: "lg:col-span-2",
        },
      ],
    },
    projects: {
      eyebrow: "Global projects",
      title: "Building hydrogen supply chains with partners worldwide",
      desc: "Japan’s domestic renewable resources are limited, so its Basic Hydrogen Strategy relies on importing renewable hydrogen through a global network, and demand will far exceed what any one country can supply. We work with governments and industry partners to build the production, storage, transport and consumption infrastructure that network needs.",
      photoAlt:
        "Diagram of a CO2-free energy and food loop between Australia and Japan",
      capabilities: [
        "Infrastructure build-out",
        "Green hydrogen production",
        "Hydrogen storage",
        "Hydrogen transportation",
        "Local use: bus, truck and car fleets",
      ],
      featuredEyebrow: "Featured client engagement",
      featuredTitle: "Australia",
      featuredDesc:
        "Australia has abundant sun and wind and is launching hydrogen export initiatives. Our proposed work with Australian partners, including New South Wales, Queensland and South Australia, covers three areas:",
      pillars: [
        {
          n: "01",
          title: "Hydrogen production plants",
          text: "Renewable-powered green hydrogen production plants in Queensland and New South Wales, close to world-class sun and wind.",
        },
        {
          n: "02",
          title: "Hydrogen-powered smart city",
          text: "A living showcase combining hydrogen fleets, zero-emission buildings and AI-managed energy for local consumption.",
        },
        {
          n: "03",
          title: "Export to Japan and the world",
          text: "Green hydrogen shipped in metal-hydride containers to Japan and the wider global market.",
        },
      ],
    },
    leadership: {
      eyebrow: "Leadership",
      title: "Global technology leadership, applied to hydrogen",
      desc: "Bringing enterprise leadership from some of the world’s largest technology companies together with a long-term commitment to Earth’s sustainability through hydrogen energy adoption.",
      role: "Hydrogen Energy Initiative Lead · Japan",
      leaderAt: "Business leader at",
      entrepreneur: "Entrepreneur",
      entrepreneurDesc: "Founded Oilsoft.ca, a Canadian software company.",
      education: "Education",
      edu1: "Electronics Engineering, Aligarh University, India",
      edu2: "Master’s in Computer Science, Nagoya Institute of Technology, Japan",
    },
    contact: {
      eyebrow: "Contact",
      title: "Partner with us to build the hydrogen society",
      desc: "We welcome enquiries from investors, governments, public agencies and industry partners who want to adopt a hydrogen society the way Japan is.",
    },
    footer: {
      desc: "Japanese green hydrogen technology for governments and industry worldwide, for a sustainable global energy future.",
      links: [
        ["About", "#about"],
        ["Hydrogen rainbow", "#rainbow"],
        ["Market", "#demand"],
        ["Technology", "#technology"],
        ["Track record", "#proof"],
        ["Applications", "#applications"],
        ["Projects", "#projects"],
        ["Leadership", "#leadership"],
        ["Contact", "#contact"],
      ],
      disclaimer: `© ${BRAND.name}. All rights reserved. This website is for general information only. It is not an offer to sell or a solicitation to buy any security and is not investment advice. Market figures and government targets are drawn from public announcements and industry sources and may change. Third-party projects, products and names are referenced as examples of the wider hydrogen industry and remain the property of their respective owners.`,
    },
  },
  ja: {
    about: {
      eyebrow: "会社概要",
      title: "世界へ届ける、日本発の水素テクノロジー企業",
      desc: "水素を国家戦略の柱と位置づける日本を拠点に、再生可能エネルギーと地域・産業を結ぶ水素技術およびインフラを世界中のパートナーへ提供しています。",
      profile: [
        ["会社名", `${BRAND.name}（${BRAND.tagline.ja}）`],
        ["設立", company.established],
        [
          "事業内容",
          "グリーン水素の製造・貯蔵・輸送および地域利活用インフラの構築",
        ],
        ["本社所在地", `${company.hq.city}`],
        ["主要顧客", "世界各国の政府機関・自治体・産業パートナー"],
        [
          "コア技術",
          "金属水素化物（水素吸蔵合金）による貯蔵技術およびAI統合エネルギー管理",
        ],
      ] as [string, string][],
      structure: [
        {
          tag: "01 · つくる",
          title: "グリーン水素の製造",
          role: "再生可能エネルギーから",
          items: [
            "太陽光・風力発電による水電解システム",
            "日本で開発された低コスト水素製造技術",
            "AIによるエネルギー管理・最適化・セキュリティ",
            "水素製造インフラの設計・構築",
          ],
        },
        {
          tag: "02 · ためる・はこぶ",
          title: "金属水素化物による貯蔵と輸送",
          role: "安全・コンパクト・輸送可能",
          items: [
            "10気圧未満での安全な固体貯蔵",
            "道路・鉄道・海上でのコンテナ輸送に対応",
            "長期間の安定した水素保持",
            "輸出および長距離サプライチェーンに最適",
          ],
        },
        {
          tag: "03 · つかう",
          title: "地域での利活用",
          role: "日常インフラを支える水素",
          items: [
            "水素バス・トラック・乗用車フリート",
            "産業設備・マイクログリッド向け燃料電池発電",
            "ゼロエミッション建築とスマートシティ",
            "水素ステーションおよび供給インフラ",
          ],
        },
      ],
    },
    rainbow: {
      eyebrow: "水素のレインボー",
      title: "「水素レインボー」の課題",
      desc: "水素が未来のエネルギー源として期待され始めて以来、研究者たちはそれを世界規模で製造・流通させる方法を模索してきました。究極の目標は、CO₂排出ゼロのグリーン水素を製造することですが、その道のりは決して平坦ではありません。製造方法とその環境負荷を区別するため、エネルギー業界では水素を色で分類しています。",
      emissionsLabel: "CO₂への影響",
      items: [
        {
          name: "グレー水素",
          hex: "#9ca3af",
          impact: "高い",
          text: "天然ガスを水蒸気とともに加熱して製造。大量のCO₂が大気中に排出されます。",
        },
        {
          name: "ブルー水素",
          hex: "#0ea5e9",
          impact: "削減",
          text: "グレー水素と同じ方法で製造しますが、発生したCO₂は排出せず、地中に貯留または再利用します。",
        },
        {
          name: "ターコイズ水素",
          hex: "#14b8a6",
          impact: "CO₂ゼロ",
          text: "メタン熱分解により、酸素を使わず天然ガスを分解。CO₂は発生せず、代わりに固体の炭素が残ります。",
        },
        {
          name: "ブラウン・ブラック水素",
          hex: "#78350f",
          impact: "最大",
          text: "その色の通り、石炭（褐炭・瀝青炭）のガス化により水素を取り出すため、CO₂排出量が最も多い方法です。",
        },
        {
          name: "ピンク水素",
          hex: "#f472b6",
          impact: "炭素ゼロ",
          text: "原子力エネルギーで製造。炭素排出はゼロですが、放射性廃棄物の長期的リスクから議論があります。",
        },
        {
          name: "イエロー水素",
          hex: "#facc15",
          impact: "系統電力次第",
          text: "一般の系統電力で製造。最も手軽な方法の一つですが、多くの電力網が化石燃料に依存するため、ゼロエミッションとなることは稀です。",
        },
        {
          name: "ホワイト水素",
          hex: "#e2e8f0",
          impact: "天然",
          text: "地下の地質貯留層に自然に存在する水素。採掘できるかどうかは、埋蔵地を持つ国の地理的な幸運に左右されます。",
        },
        {
          name: "グリーン水素",
          hex: "#22c55e",
          impact: "ゼロ",
          text: "太陽光や風力による100%再生可能エネルギー電力で水を分解してつくる、唯一の真にクリーンな選択肢です。",
          highlight: true,
        },
      ],
      endToEnd: {
        eyebrow: "本当の課題",
        title: "エンドツーエンドで「グリーン」であること",
        desc: "グリーン水素の製造は最初の一歩にすぎません。真のゼロエミッションを実現するには、貯蔵、長距離輸送、最終配送に至るサプライチェーン全体がグリーンでなければなりません。",
        chain: [
          {
            title: "つくる",
            text: "太陽光・風力100%の電力で水を分解し、CO₂ゼロでグリーン水素を製造。",
          },
          {
            title: "ためる",
            text: "10気圧未満の低圧で、固体の水素吸蔵合金に安全かつ高密度に貯蔵。",
          },
          {
            title: "はこぶ",
            text: "極低温損失なく、コンテナ型タンクで陸路・鉄道・海上をそのまま輸送。",
          },
          {
            title: "とどける",
            text: "必要なときに水素を放出し、モビリティや燃料電池発電、都市へ供給。",
          },
        ],
        hurdlesTitle:
          "産業や消費者が化石燃料から切り替えるために、グリーン水素は最後の3つのハードルを越える必要があります。",
        hurdles: [
          {
            n: "01",
            title: "より安く",
            text: "既存の燃料よりもコストが低いこと。",
          },
          {
            n: "02",
            title: "インフラの整備",
            text: "製造・貯蔵・輸送・供給インフラが広く整っていること。",
          },
          {
            n: "03",
            title: "大規模な供給",
            text: "産業や都市が必要とする量を安定して入手できること。",
          },
        ],
      },
    },
    market: {
      eyebrow: "市場動向",
      title: "年間1億トン規模の水素市場は、今も大半が化石燃料由来",
      desc: "現在の水素需要は、石油精製や化学分野向けの天然ガス由来（グレー水素）が中心です。各国政府がクリーン水素の大規模導入を掲げる中、単一の生産地域だけで世界需要を賄うことは不可能です。",
      consumptionTitle: "現在の水素の用途別シェア",
      consumptionSub: "世界の産業別水素消費割合",
      consumption: [
        { label: "アンモニア・肥料", value: 55, color: "bg-teal" },
        { label: "石油精製", value: 25, color: "bg-navy" },
        { label: "メタノール", value: 10, color: "bg-leaf" },
        {
          label: "その他（エネルギー・モビリティ等）",
          value: 10,
          color: "bg-ink/30",
        },
      ],
      consumptionNote:
        "大型輸送、海運、航空、発電などのクリーン分野はまだ需要の10%未満です。このギャップこそが最大の成長機会です。",
      tableHeaders: ["国・地域", "導入目標", "詳細"],
      targets: [
        [
          "日本",
          "年間 1,200万トン",
          "2040年目標（国内・海外合計）。政府はグリーン水素を重視し、30円/Nm³のコスト目標を設定。",
        ],
        [
          "米国",
          "1,000万 → 5,000万トン/年",
          "2030年に1,000万トン、2040年に2,000万トン、2050年に5,000万トン。",
        ],
        [
          "欧州連合（EU）",
          "1,000万 + 1,000万トン/年",
          "2030年までに40GWの水電解装置で域内1,000万トン製造＋1,000万トン輸入（REPowerEU）。",
        ],
        [
          "韓国",
          "年間 500万トン",
          "2050年までにクリーン水素500万トン（うちグリーン水素300万トン）。",
        ],
        [
          "英国",
          "10 GW",
          "2030年までに低炭素水素製造能力10GW（うち水電解5GW）。",
        ],
        ["ドイツ", "10 GW", "2030年までの水素製造能力目標。"],
        ["フランス", "6.5 GW", "2030年までの水電解設備容量目標。"],
        ["中国", "100〜200万トン CO₂", "2025年目標の年間CO₂排出削減量。"],
      ],
      sourceNote:
        "消費割合出典：Hydrogen Europe。各国目標は2020〜2023年の政府発表に基づく。",
    },
    technology: {
      eyebrow: "当社の技術",
      title: "水素を固体として貯蔵：より安全に、高密度に、運びやすく",
      desc: "金属水素化物（水素吸蔵合金）は、金属結晶の内部に水素を化学的に結合させて貯蔵します。最も安全かつ省スペースな貯蔵方式の一つであり、日本の水素社会の中核を担う技術です。",
      photoAlt: "コンテナ型金属水素化物水素貯蔵システム",
      volumeTitle: "水素1,000 m³の貯蔵に必要な体積",
      volumeSub: "容器を除く物質のみの体積（グラフは対数スケール表示）。",
      volumes: [
        { label: "低圧ガスタンク", value: 100 },
        { label: "高圧ガス", value: 6.7 },
        { label: "液体水素", value: 1.3 },
        { label: "水素吸蔵合金（MH）", value: 0.9, best: true },
      ],
      benefits: [
        {
          icon: "shield" as const,
          title: "本質的な安全性",
          text: "低圧で固体合金内に化学結合させるため、高圧圧縮や極低温液化に伴うリスクを大幅に低減します。",
        },
        {
          icon: "cube" as const,
          title: "省スペース設計",
          text: "貯蔵時の体積は気体時の1/1000未満。従来のタンクに比べ設置面積を劇的に削減できます。",
        },
        {
          icon: "clock" as const,
          title: "長期安定性",
          text: "安定した水素化物として長期間安全に保持できるため、季節間貯蔵や海上輸送に適しています。",
        },
        {
          icon: "bolt" as const,
          title: "シンプルな運用",
          text: "10気圧（1 MPa）未満で吸蔵・放出が可能（高圧ガス保安法の適用除外）。都市部・工場・住宅地でも安全に運用できます。",
        },
      ],
      compHeaders: [
        "貯蔵方式",
        "体積効率",
        "運転圧力・温度",
        "安全性・リスク特性",
      ],
      comparison: [
        {
          medium: "金属水素化物（水素吸蔵合金）",
          volumetric: "最高（液体水素の約1/2の体積）",
          pressure: "低圧（10気圧 / 1 MPa未満）",
          risk: "極めて安定・低リスク",
          best: true,
        },
        {
          medium: "液体水素",
          volumetric: "中程度",
          pressure: "大気圧だが −253℃ 以下の極低温",
          risk: "ボイルオフ損失・液化に多大なエネルギーが必要",
        },
        {
          medium: "圧縮ガス",
          volumetric: "最低（吸蔵合金の約7倍の体積）",
          pressure: "高圧（350〜700気圧）",
          risk: "高圧ストレス・構造的爆発リスク",
        },
      ],
      rd: {
        eyebrow: "日本の学術研究開発",
        title: "日本の先端研究に裏付けられた低コスト・グリーン水素製造",
        text: "東京大学 水素エネルギー分野 河野研究室（河野龍夫教授）では、再エネ水電解・水素貯蔵・蓄電池とAI予測技術を統合したエネルギーシステムの研究開発を推進。系統安定化と余剰再エネの有効活用により、グリーン水素の大幅なコスト低減を実現しています。",
      },
      howEyebrow: "仕組み",
      howTitle: "風と太陽からクリーンな電力へ：4つのステップ",
      howDesc:
        "各ステージをクリックすると、固体金属水素化物技術がグリーン水素を安全に吸蔵・輸送・放出するプロセスを確認できます。",
    },
    proof: {
      eyebrow: "実証実績",
      title: "現場で実証された日本の水素テクノロジー",
      desc: "丸紅が主導し日本政府の支援を受けた南オーストラリア州アデレード（ボリバー）の実証事業では、再エネ由来のグリーン水素を製造し、世界初となる金属水素化物タンクでのインドネシアへの海上輸出を実現しました。",
      photoAlt: "アデレードの水素パークおよびボリバー水素実証施設の空撮",
      stats: [
        ["1,250万ドル", "丸紅のグリーン水素製造事業に対する日本政府の支援"],
        ["南豪州ボリバー", "オーストラリア・アデレードの実証拠点"],
        [
          "インドネシア",
          "金属水素化物タンクでグリーン水素を輸出し、工業団地の燃料電池へ供給",
        ],
        [
          "地域利用",
          "南オーストラリア州の天然ガス発電所および下水処理場にも供給",
        ],
      ],
      chainLabel: "実証されたサプライチェーン",
      chain: [
        {
          t: "製造",
          s: "南オーストラリア州",
          d: "太陽光と風力で水電解装置を稼働し、エネルギー管理システムで最適化。",
        },
        {
          t: "輸送",
          s: "海上コンテナ輸送",
          d: "金属水素化物タンクに貯蔵された水素を低圧のまま安全に海上輸送。",
        },
        {
          t: "利活用",
          s: "インドネシア",
          d: "工業団地にて燃料電池で水素を電力と熱に変換して供給。",
        },
      ],
    },
    applications: {
      eyebrow: "活用事例",
      title: "すでに始まっている輸送分野の水素シフト",
      desc: "日本では水素バス、トラック、水素ステーション、船舶の導入が急速に進んでいます。これらが初日から水素インフラを支える地域需要となります。",
      gallery: [
        {
          src: "/images/fuel-cell-bus.jpg",
          title: "燃料電池バス",
          text: "日本各地で運行中のゼロエミッション公共交通。",
          span: "lg:col-span-2",
        },
        {
          src: "/images/hydrogen-station.jpg",
          title: "水素ステーション",
          text: "フリート運用を支える充填インフラネットワーク。",
          span: "",
        },
        {
          src: "/images/fuel-cell-trucks.jpg",
          title: "燃料電池トラック",
          text: "大手物流企業で進むゼロエミッション貨物輸送。",
          span: "",
        },
        {
          src: "/images/hydrogen-ferry.jpg",
          title: "水素フェリー・船舶",
          text: "水上輸送分野にも広がる水素エネルギー。",
          span: "",
        },
        {
          src: "/images/green-hydrogen-ship.jpg",
          title: "グリーン水素貨物船",
          text: "海運業界の脱炭素化を牽引する水素船舶。",
          span: "",
        },
        {
          src: "/images/hydrogen-jet-engine.jpg",
          title: "水素航空機",
          text: "ロールス・ロイスとイージージェットが100%水素ジェットエンジンの試験に成功。",
          span: "lg:col-span-2",
        },
      ],
    },
    projects: {
      eyebrow: "グローバルプロジェクト",
      title: "世界のパートナーと共に水素サプライチェーンを構築",
      desc: "国内の再エネ資源が限られる日本の水素基本戦略は、グローバルな輸入ネットワークの構築を前提としています。私たちは各国の政府・産業パートナーと連携し、製造・貯蔵・輸送・消費まで一貫したインフラを構築します。",
      photoAlt: "オーストラリアと日本を結ぶCO2フリーエネルギー循環の概念図",
      capabilities: [
        "インフラ設計・構築",
        "グリーン水素製造",
        "水素貯蔵システム",
        "水素輸送ロジスティクス",
        "地域利活用（バス・トラック・乗用車）",
      ],
      featuredEyebrow: "注目のプロジェクト構想",
      featuredTitle: "オーストラリア",
      featuredDesc:
        "豊富な太陽光・風力資源を持つオーストラリアでは水素輸出プロジェクトが加速しています。ニューサウスウェールズ州、クイーンズランド州、南オーストラリア州のパートナーとの協業構想は3つの柱で構成されます。",
      pillars: [
        {
          n: "01",
          title: "グリーン水素製造プラント",
          text: "世界屈指の日射・風況を誇るクイーンズランド州およびニューサウスウェールズ州での再エネ水素製造拠点。",
        },
        {
          n: "02",
          title: "水素スマートシティ",
          text: "水素車両フリート、ゼロエミッション建築、AIエネルギー管理を統合した地域消費のショーケース。",
        },
        {
          n: "03",
          title: "日本および世界への輸出",
          text: "金属水素化物コンテナによる、日本およびグローバル市場への安全なグリーン水素輸出。",
        },
      ],
    },
    leadership: {
      eyebrow: "リーダーシップ",
      title: "グローバルITのリーダーシップを、水素エネルギーへ",
      desc: "世界有数のテクノロジー企業で培った経営手腕と、水素エネルギー普及による持続可能な地球環境への長期的なコミットメントを融合させています。",
      role: "水素エネルギー推進リーダー · 日本",
      leaderAt: "主な経歴（リーダーシップ）",
      entrepreneur: "起業実績",
      entrepreneurDesc: "カナダのソフトウェア企業 Oilsoft.ca を創業。",
      education: "学歴",
      edu1: "インド・アリーガル大学 電子工学専攻",
      edu2: "名古屋工業大学大学院 情報工学専攻 修士課程修了",
    },
    contact: {
      eyebrow: "お問い合わせ",
      title: "水素社会の実現に向けて、共に歩みましょう",
      desc: "日本のような水素社会の導入を目指す投資家、各国政府、自治体・公的機関、産業パートナーの皆様からのお問い合わせをお待ちしております。",
    },
    footer: {
      desc: "持続可能なグローバルエネルギーの未来に向けて、日本発のグリーン水素技術を世界中の政府・産業界へ。",
      links: [
        ["会社概要", "#about"],
        ["水素レインボー", "#rainbow"],
        ["市場動向", "#demand"],
        ["技術", "#technology"],
        ["実証実績", "#proof"],
        ["活用事例", "#applications"],
        ["プロジェクト", "#projects"],
        ["リーダーシップ", "#leadership"],
        ["お問い合わせ", "#contact"],
      ],
      disclaimer: `© ${BRAND.name}. All rights reserved. 本ウェブサイトは一般的な情報提供を目的としたものであり、有価証券の売買の勧誘や投資助言ではありません。市場データおよび各国政府の目標は公表情報および業界資料に基づいており、予告なく変更される場合があります。第三者のプロジェクト・製品・名称は水素産業全体の事例として言及したものであり、各権利者に帰属します。`,
    },
  },
};

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default function Home() {
  const { lang } = useLanguage();
  const t = CONTENT[lang];

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: HX_CSS }} />
      <ScrollProgress />

      <Navbar />
      <div id="page-shell">
        <main id="top">
          {/* ------------------------------ HERO ------------------------------ */}
          <StoryHero />

          {/* ------------ LIGHT-GREEN STAT BAND + 3D MARQUEE ----------------- */}
          <StatBand lang={lang} />

          {/* ---------------------------- RAINBOW ----------------------------- */}
          <ScrollSection>
            <HydrogenRainbow
              t={t.rainbow}
              lang={lang}
              header={
                <SectionHeader
                  index="01"
                  eyebrow={t.rainbow.eyebrow}
                  title={t.rainbow.title}
                >
                  {t.rainbow.desc}
                </SectionHeader>
              }
            />
          </ScrollSection>

          {/* --------------------------- END-TO-END --------------------------- */}
          <ScrollSection>
            <HydrogenEndToEnd t={t.rainbow.endToEnd} />
          </ScrollSection>

          {/* -------------------------- PHOTO GRID ---------------------------- */}
          {/* Rendered directly without transform wrapper so sticky bus scroll works */}
          <HydrogenPhotoGrid lang={lang} />

          {/* ------------------------------ CONTACT --------------------------- */}
          <ScrollSection>
            <ContactSection />
          </ScrollSection>
        </main>

        {/* ------------------------------ FOOTER ------------------------------ */}
        <SiteFooter />
      </div>
    </>
  );
}
