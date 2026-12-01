type LogoProps = {
  /** Width and height in pixels. */
  size?: number;
  /** Set the text colour (e.g. "text-ink" or "text-white"); the wind streaks follow it. */
  className?: string;
  /** Turn off all motion (e.g. for print or very small uses). */
  still?: boolean;
};

/**
 * ENOHY mark: a big green leaf carrying the energy sign
 * - Leaf (two-tone)   = green, renewable; midrib and veins drawn inside
 * - Lightning bolt    = energy
 * - Sway + streaks    = the leaf moves in the wind, which is where the energy comes from
 * No letters: the "ENOHY Energy of Hydrogen" wordmark sits beside it.
 */

const WIND = "M0 0Q12 -6 24 0T48 0T64 0";

// Wind streaks: y position and start delay. Drawn behind the leaf, so they show only at its sides.
const STREAKS: [number, string][] = [
  [20, "0s"],
  [33, "0.9s"],
  [46, "1.7s"],
];

export default function Logo({
  size = 40,
  className = "",
  still = false,
}: LogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role="img"
      aria-label="ENOHY logo"
      className={`shrink-0 ${className}`}
    >
      {/* Wind streaks, flowing left to right behind the leaf */}
      <g
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.4"
        strokeWidth="1.5"
        strokeLinecap="round"
      >
        {STREAKS.map(([y, delay]) => (
          <path
            key={y}
            d={WIND}
            transform={`translate(0 ${y})`}
            pathLength="64"
            strokeDasharray="14 50"
            strokeDashoffset={still ? -22 : 14}
          >
            {!still && (
              <animate
                attributeName="stroke-dashoffset"
                values="14;-64"
                dur="2.8s"
                begin={delay}
                repeatCount="indefinite"
              />
            )}
          </path>
        ))}
      </g>

      {/* Leaf sways from its stem; a second, slower flutter makes it feel organic */}
      <g>
        {!still && (
          <animateTransform
            attributeName="transform"
            type="rotate"
            values="-5 32 60;6 32 60;-5 32 60"
            keyTimes="0;0.5;1"
            calcMode="spline"
            keySplines="0.45 0 0.55 1;0.45 0 0.55 1"
            dur="5s"
            repeatCount="indefinite"
          />
        )}
        <g>
          {!still && (
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="2.5 32 45;-3 32 45;2.5 32 45"
              keyTimes="0;0.5;1"
              calcMode="spline"
              keySplines="0.45 0 0.55 1;0.45 0 0.55 1"
              dur="3.1s"
              repeatCount="indefinite"
            />
          )}

          {/* Stem */}
          <path
            d="M32 57V62"
            fill="none"
            stroke="#15803d"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Leaf body, with a darker right half for depth */}
          <path d="M32 57C13 47 11 25 30 6C51 22 52 46 32 57Z" fill="#22c55e" />
          <path d="M32 57C32 40 31 26 30 6C51 22 52 46 32 57Z" fill="#16a34a" />

          {/* Midrib and veins (kept clear of the EH₂ tag in the middle) */}
          <g
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.85"
            strokeLinecap="round"
          >
            <path d="M32 57C32 40 31 26 30 9" strokeWidth="1.8" />
            <g strokeWidth="1.4">
              <path d="M31.8 50Q26.5 49 21.5 44.5" />
              <path d="M31.8 50Q37.5 49 42.5 44.5" />
              <path d="M30.9 22.5Q26.8 20.5 23.5 16.5" />
              <path d="M30.9 22.5Q35.5 20.5 38.5 16.5" />
              <path d="M30.4 17Q28 14.5 27.5 12.5" />
              <path d="M30.4 17Q33 14.5 33.8 12.5" />
            </g>
          </g>

          {/* Energy sign: lightning bolt in the centre of the leaf */}
          <path
            d="M35.5 25L26 36H31.8L28.5 46L38.5 33.5H32.8Z"
            fill="#ffffff"
            stroke="#ffffff"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  );
}
