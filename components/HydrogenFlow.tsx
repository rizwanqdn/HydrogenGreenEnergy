"use client";

import { useEffect, useRef, type RefObject } from "react";

// Coordinates are traced on a 2434x1512 view of hydrogen-station.jpg; retrace them if the image changes.
const W = 2434;
const H = 1512;
const SCALE = 0.66; // canvas pixels per traced pixel: lower = faster, softer
const LOOP_MS = 8000;

type P = [number, number];

const PATHS: P[][] = [
  [
    [865, 762],
    [760, 778],
    [660, 776],
    [570, 755],
    [478, 725],
  ],
  [
    [865, 545],
    [780, 600],
    [690, 650],
    [590, 680],
    [488, 675],
  ],
  [
    [985, 680],
    [972, 630],
    [955, 580],
    [943, 562],
  ],
  [
    [1080, 1010],
    [980, 1040],
    [900, 1028],
    [790, 1022],
  ],
  [
    [1085, 1000],
    [1000, 1090],
    [920, 1130],
    [830, 1160],
  ],
  [
    [600, 1070],
    [500, 1110],
    [420, 1190],
    [320, 1225],
    [228, 1242],
  ],
  [
    [612, 1075],
    [520, 1100],
    [440, 1180],
    [340, 1215],
    [232, 1235],
  ],
  [
    [625, 1105],
    [640, 1180],
    [652, 1270],
    [657, 1358],
  ],
  [
    [690, 1120],
    [680, 1200],
    [668, 1280],
    [660, 1358],
  ],
  [
    [232, 1248],
    [350, 1250],
    [440, 1290],
    [520, 1340],
    [612, 1370],
  ],
  [
    [1135, 1130],
    [1130, 1200],
    [1115, 1290],
  ],
  [
    [1235, 1125],
    [1245, 1180],
    [1270, 1225],
  ],
  [
    [1305, 930],
    [1370, 990],
    [1440, 1040],
    [1500, 1110],
    [1545, 1170],
  ],
  [
    [1305, 945],
    [1400, 975],
    [1480, 1005],
    [1578, 992],
  ],
  [
    [1330, 900],
    [1390, 810],
    [1440, 690],
    [1510, 620],
  ],
  [
    [1672, 605],
    [1750, 625],
    [1790, 665],
    [1840, 715],
  ],
  [
    [1650, 660],
    [1690, 715],
    [1770, 735],
    [1838, 738],
  ],
  [
    [1870, 788],
    [1855, 870],
    [1800, 950],
    [1755, 975],
  ],
  [
    [1752, 985],
    [1850, 990],
    [1940, 955],
    [2040, 945],
    [2162, 962],
  ],
  [
    [1752, 995],
    [1860, 1000],
    [1960, 990],
    [2060, 955],
    [2162, 955],
  ],
  [
    [1760, 1055],
    [1810, 1130],
    [1840, 1200],
    [1895, 1240],
  ],
  [
    [2162, 980],
    [2060, 1040],
    [2000, 1110],
    [1990, 1180],
  ],
  [
    [2165, 990],
    [2120, 1050],
    [2090, 1110],
    [2010, 1175],
  ],
];

// x, y, radius of each icon ring
const NODES: [number, number, number][] = [
  [932, 503, 64],
  [388, 690, 94],
  [699, 1028, 93],
  [141, 1248, 86],
  [657, 1406, 48],
  [1294, 1299, 82],
  [1594, 600, 81],
  [1890, 738, 50],
  [1666, 983, 87],
  [2232, 962, 69],
  [1963, 1244, 69],
];

const TAU = Math.PI * 2;
const frac = (v: number) => v - Math.floor(v);
const cyan = (a: number) => `rgba(90,255,200,${a})`;

/** Smooth Catmull-Rom curve through the points, as dense samples. */
function spline(points: P[]): P[] {
  const p = [points[0], ...points, points[points.length - 1]];
  const out: P[] = [];
  for (let i = 1; i < p.length - 2; i++) {
    for (let s = 0; s < 40; s++) {
      const t = s / 40;
      const at = (k: 0 | 1) => {
        const a = p[i - 1][k],
          b = p[i][k],
          c = p[i + 1][k],
          d = p[i + 2][k];
        return (
          0.5 *
          (2 * b +
            (c - a) * t +
            (2 * a - 5 * b + 4 * c - d) * t * t +
            (3 * b - a - 3 * c + d) * t * t * t)
        );
      };
      out.push([at(0), at(1)]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

const CURVES = PATHS.map(spline);

/** Fixed pseudo-random 0..1, so particles keep their place between frames. */
const rnd = (n: number) => frac(Math.sin(n * 127.1) * 43758.5453);

function arc(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  from: number,
  span: number,
  width: number,
  a: number,
  tilt = 0,
) {
  const start = (from * Math.PI) / 180;
  const end = start + (span * Math.PI) / 180;
  // wide faint stroke + thin bright one: a glow without the cost of shadowBlur
  for (const [w, o] of [
    [width * 4, a * 0.18],
    [width, a],
  ]) {
    c.lineWidth = w;
    c.strokeStyle = cyan(o);
    c.beginPath();
    c.ellipse(x, y, rx, ry, tilt, start, end);
    c.stroke();
  }
}

function dot(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  a: number,
) {
  for (const [k, o] of [
    [3.5, a * 0.18],
    [1, a],
  ]) {
    c.fillStyle = cyan(o);
    c.beginPath();
    c.arc(x, y, r * k, 0, TAU);
    c.fill();
  }
}

/** One frame. `t` counts loops. */
export function drawFlow(c: CanvasRenderingContext2D, t: number) {
  c.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  c.clearRect(0, 0, W, H);
  c.globalCompositeOperation = "lighter";
  c.lineCap = "round";

  // energy pulses travelling along the network lines
  CURVES.forEach((p, j) => {
    for (let m = 0; m < 2; m++) {
      const h = frac(t * (2 + (j % 2)) + rnd(j + 1) + m / 2);
      const fade = Math.min(1, h * 6, (1 - h) * 6);
      const head = Math.floor(h * (p.length - 1));
      const tail = Math.round(p.length * 0.22);
      for (let q = tail; q > 0; q -= 3) {
        if (head - q < 0) continue;
        c.lineWidth = 3;
        c.strokeStyle = cyan((1 - q / tail) ** 1.6 * fade);
        c.beginPath();
        c.moveTo(...p[head - q]);
        c.lineTo(...p[Math.min(head - q + 3, head)]);
        c.stroke();
      }
      dot(c, p[head][0], p[head][1], 4, fade);
    }
  });

  // rotating rings and ripples on each icon
  NODES.forEach(([x, y, r], j) => {
    const d = j % 2 ? 1 : -1;
    for (let s = 0; s < 3; s++)
      arc(c, x, y, r * 1.04, r * 1.04, d * 720 * t + s * 120, 55, 3, 0.8);
    for (let s = 0; s < 4; s++)
      arc(c, x, y, r * 0.91, r * 0.91, -d * 360 * t + s * 90, 25, 3, 0.5);
    const w = frac(t * 3 + j * 0.37);
    arc(
      c,
      x,
      y,
      r * (1 + 0.55 * w),
      r * (1 + 0.55 * w),
      0,
      360,
      1.5,
      0.45 * (1 - w) ** 2,
    );
  });

  // pump: breathing glow, orbiting arcs, scan line
  const breath = 0.5 + 0.5 * Math.sin(TAU * t * 3);
  const g = c.createRadialGradient(1190, 930, 0, 1190, 930, 260);
  g.addColorStop(0, cyan(0.1 + 0.18 * breath));
  g.addColorStop(1, cyan(0));
  c.fillStyle = g;
  c.fillRect(930, 670, 520, 520);
  for (const [rx, ry, turn, span, a] of [
    [255, 165, 1, 70, 0.85],
    [225, 140, -2, 45, 0.7],
    [280, 185, 2, 20, 0.6],
  ]) {
    for (const s of [0, 180])
      arc(c, 1185, 800, rx, ry, turn * 360 * t + s, span, 4, a, -0.14);
  }
  const scan = frac(t * 3);
  c.lineWidth = 3;
  c.strokeStyle = cyan(0.7 * Math.sin(Math.PI * scan));
  c.beginPath();
  c.moveTo(1080, 692 + scan * 360);
  c.lineTo(1296, 692 + scan * 360);
  c.stroke();

  // rising particles
  for (let i = 0; i < 110; i++) {
    const a = rnd(i * 5 + 1),
      b = rnd(i * 5 + 2),
      size = rnd(i * 5 + 3);
    const l = frac(t * (rnd(i * 5 + 4) > 0.5 ? 2 : 1) + rnd(i * 5 + 5));
    const x = 1185 + (a - 0.5) * 900 + 25 * Math.sin(TAU * (l + b));
    dot(
      c,
      x,
      1200 - b * 160 - l * 420,
      1 + 2.2 * size,
      Math.sin(Math.PI * l) * (0.3 + 0.6 * size),
    );
  }
}

/** Live overlay for the hydrogen station image. `progress` (0..1) is the scroll through its slide. */
export default function HydrogenFlow({
  progress,
}: {
  progress: RefObject<number>;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let raf = 0;
    let shown = progress.current ?? 0;
    const tick = (now: number) => {
      const p = progress.current ?? 0;
      shown += (p - shown) * 0.15;
      // p === 1 means the next slide covers this one, so skip the work
      if (p < 1) drawFlow(c, now / LOOP_MS + shown);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [progress]);

  return (
    <canvas
      ref={ref}
      width={Math.round(W * SCALE)}
      height={Math.round(H * SCALE)}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full object-cover mix-blend-screen"
    />
  );
}
