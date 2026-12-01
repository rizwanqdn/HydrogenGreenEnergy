"use client";

import { useEffect } from "react";

const WIND_PATH = "M0 0Q12 -6 24 0T48 0T64 0";
const STREAKS: [number, number][] = [
  [20, 0],
  [33, 0.9],
  [46, 1.7],
];

const VEIN_PATHS = [
  "M31.8 50Q26.5 49 21.5 44.5",
  "M31.8 50Q37.5 49 42.5 44.5",
  "M30.9 22.5Q26.8 20.5 23.5 16.5",
  "M30.9 22.5Q35.5 20.5 38.5 16.5",
  "M30.4 17Q28 14.5 27.5 12.5",
  "M30.4 17Q33 14.5 33.8 12.5",
];

export default function AnimatedFavicon() {
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }

    // Pre-build Path2D objects once for fast redraws
    const wind = new Path2D(WIND_PATH);
    const stem = new Path2D("M32 57V62");
    const leafBody = new Path2D("M32 57C13 47 11 25 30 6C51 22 52 46 32 57Z");
    const leafRight = new Path2D("M32 57C32 40 31 26 30 6C51 22 52 46 32 57Z");
    const midrib = new Path2D("M32 57C32 40 31 26 30 9");
    const veins = VEIN_PATHS.map((d) => new Path2D(d));
    const bolt = new Path2D("M35.5 25L26 36H31.8L28.5 46L38.5 33.5H32.8Z");

    let t = 0;
    let timer: ReturnType<typeof setInterval> | null = null;

    const draw = () => {
      ctx.clearRect(0, 0, 64, 64);

      // White circular badge so the leaf stays crisp on both light & dark tabs
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(32, 32, 31, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(11, 31, 51, 0.14)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Clip logo art inside the badge
      ctx.save();
      ctx.beginPath();
      ctx.arc(32, 32, 30, 0, Math.PI * 2);
      ctx.clip();

      // Scale slightly so swaying leaf never touches the badge edge
      ctx.translate(32, 32);
      ctx.scale(0.86, 0.86);
      ctx.translate(-32, -32);

      // Wind streaks flowing left to right behind the leaf
      ctx.save();
      ctx.strokeStyle = "rgba(11, 31, 51, 0.28)";
      ctx.lineWidth = 1.8;
      ctx.lineCap = "round";
      ctx.setLineDash([14, 50]);
      for (const [y, delay] of STREAKS) {
        const progress = reducedMotion ? 0.45 : ((t + delay) % 2.8) / 2.8;
        ctx.lineDashOffset = 14 - progress * 78;
        ctx.save();
        ctx.translate(0, y);
        ctx.stroke(wind);
        ctx.restore();
      }
      ctx.restore();

      // Leaf sway (5s primary + 3.1s secondary flutter)
      const sway1 = reducedMotion
        ? 0
        : (0.5 + 5.5 * Math.sin((t / 5) * Math.PI * 2)) * (Math.PI / 180);
      const sway2 = reducedMotion
        ? 0
        : (-0.25 + 2.75 * Math.sin((t / 3.1) * Math.PI * 2)) * (Math.PI / 180);

      ctx.save();
      ctx.translate(32, 60);
      ctx.rotate(sway1);
      ctx.translate(-32, -60);

      ctx.translate(32, 45);
      ctx.rotate(sway2);
      ctx.translate(-32, -45);

      // Stem
      ctx.strokeStyle = "#15803d";
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.stroke(stem);

      // Two-tone leaf body
      ctx.fillStyle = "#22c55e";
      ctx.fill(leafBody);
      ctx.fillStyle = "#16a34a";
      ctx.fill(leafRight);

      // Midrib & veins
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineCap = "round";
      ctx.lineWidth = 1.8;
      ctx.stroke(midrib);

      ctx.lineWidth = 1.4;
      for (const v of veins) ctx.stroke(v);

      // Lightning bolt
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.2;
      ctx.lineJoin = "round";
      ctx.fill(bolt);
      ctx.stroke(bolt);

      ctx.restore();
      ctx.restore();

      link!.type = "image/png";
      link!.href = canvas.toDataURL("image/png");
      t += 0.11;
    };

    const start = () => {
      if (!timer) {
        draw();
        if (!reducedMotion) {
          timer = setInterval(draw, 110);
        }
      }
    };

    const stop = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    const onVisibility = () => (document.hidden ? stop() : start());
    start();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return null;
}
