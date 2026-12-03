import type { ReactNode } from "react";
import Reveal from "@/components/Reveal";
import { display } from "@/lib/fonts";

/**
 * Editorial section header: a hairline and label, then the title and intro.
 * No index, pill, ping dot, or gradient bar.
 * Same props as before, so every existing <SectionHeader> call keeps working.
 */
export default function SectionHeader({
  eyebrow,
  title,
  children,
  dark = false,
}: {
  index?: string;
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  dark?: boolean;
}) {
  return (
    <Reveal className="w-full max-w-3xl text-left">
      <div className="flex items-center gap-3">
        <span
          className={`hx-bar h-px w-6 shrink-0 ${
            dark ? "bg-white/40" : "bg-ink/30"
          }`}
          aria-hidden
        />
        <span
          className={`text-sm font-medium ${
            dark ? "text-white/60" : "text-ink/60"
          }`}
        >
          {eyebrow}
        </span>
      </div>

      <h2
        className={`${display.className} mt-3 text-left text-balance text-[1.875rem] font-semibold leading-tight tracking-tight sm:text-4xl lg:text-[3rem] ${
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
