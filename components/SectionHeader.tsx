import type { ReactNode } from "react";
import Reveal from "@/components/Reveal";
import { display } from "@/lib/fonts";

/**
 * Editorial section header: a hairline, a small index and label, then the title and intro.
 * One signature (the hairline + mono index), no pill, no ping dot, no gradient bar.
 * Same props as before, so every existing <SectionHeader> call keeps working.
 */
export default function SectionHeader({
  index,
  eyebrow,
  title,
  children,
  dark = false,
}: {
  index: string;
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  dark?: boolean;
}) {
  return (
    <Reveal className="max-w-3xl">
      <div
        className={`flex items-baseline gap-4 border-t pt-4 ${
          dark ? "border-white/15" : "border-ink/10"
        }`}
      >
        <span
          className={`font-mono text-xs tabular-nums ${
            dark ? "text-leaf" : "text-teal"
          }`}
        >
          {index}
        </span>
        <span
          className={`text-sm font-medium ${
            dark ? "text-white/60" : "text-ink/60"
          }`}
        >
          {eyebrow}
        </span>
      </div>

      <h2
        className={`${display.className} mt-6 text-balance text-[1.75rem] font-semibold leading-[1.2] tracking-tight sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12] ${
          dark ? "text-white" : "text-ink"
        }`}
      >
        {title}
      </h2>

      {children && (
        <p
          className={`mt-5 max-w-2xl text-pretty text-base leading-7 sm:text-lg sm:leading-8 ${
            dark ? "text-white/70" : "text-ink/65"
          }`}
        >
          {children}
        </p>
      )}
    </Reveal>
  );
}
