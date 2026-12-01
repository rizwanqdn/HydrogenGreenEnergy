import { Fragment, type CSSProperties } from "react";

/**
 * The brand name with its "H" (hydrogen) picked out in colour and a small "2"
 * raised at its top-right corner, so ENOHY reads as ENO H² Y.
 *
 * The H and the 2 are solid colours with their own `text-shadow: none`, so the
 * glow/shadow that the navbar and hero put on the surrounding text can never
 * bleed through and blur them. The 2 is absolutely positioned, so it adds no
 * width: H-to-Y spacing stays exactly as in plain text.
 *
 * `intro`: every letter glides in from the right edge of the screen to its
 * exact place, one after another, when the component first mounts.
 */
const INTRO_CSS = `
@keyframes hx-brand-in{0%{opacity:0;transform:translate3d(60vw,0,0)}35%{opacity:1}100%{opacity:1;transform:none}}
.hx-brand-letter{display:inline-block;animation:hx-brand-in 1300ms cubic-bezier(.16,1,.3,1) both;animation-delay:calc(150ms + var(--i) * 120ms)}
@media (prefers-reduced-motion:reduce){.hx-brand-letter{animation:none}}
`;

export default function BrandName({
  name,
  intro = false,
}: {
  name: string;
  intro?: boolean;
}) {
  const h = name.search(/h/i);

  const letters = Array.from(name).map((ch, j) => {
    const content =
      j === h ? (
        <span className="relative text-leaf [text-shadow:none]">
          {ch}
          <sup className="absolute right-0 top-0 -translate-y-[50%] text-[0.34em] font-bold leading-none tracking-normal text-sky [text-shadow:none]">
            2
          </sup>
        </span>
      ) : ch === " " ? (
        " "
      ) : (
        ch
      );

    return intro ? (
      <span
        key={j}
        className="hx-brand-letter"
        style={{ "--i": j } as CSSProperties}
      >
        {content}
      </span>
    ) : (
      <Fragment key={j}>{content}</Fragment>
    );
  });

  return (
    <>
      {intro && <style>{INTRO_CSS}</style>}
      {/* screen readers get the plain name, not "ENOHY2" */}
      <span className="sr-only">{name}</span>
      <span aria-hidden>{letters}</span>
    </>
  );
}
