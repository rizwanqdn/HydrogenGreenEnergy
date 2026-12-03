"use client";

import { Player } from "@remotion/player";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/* -------------------------------------------------------------------------- */
/*  Cinematic Ship — Remotion composition + inline <Player> for React         */
/* -------------------------------------------------------------------------- */

export const CINEMATIC_SHIP_FPS = 30;
export const CINEMATIC_SHIP_DURATION_IN_FRAMES = 240; // 8 seconds
export const CINEMATIC_SHIP_WIDTH = 1920;
export const CINEMATIC_SHIP_HEIGHT = 1080;
export const CINEMATIC_SHIP_DEFAULT_IMAGE = "/images/hydrogen-ferry.jpg";

export interface CinematicShipProps {
  /** Public image URL, e.g. "/images/hydrogen-ferry.jpg". */
  imageSrc?: string;
}

export function CinematicShip({
  imageSrc = CINEMATIC_SHIP_DEFAULT_IMAGE,
}: CinematicShipProps) {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  // Fade in / fade out
  const opacity = interpolate(
    frame,
    [0, 18, durationInFrames - 18, durationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Smooth intro push
  const intro = spring({
    frame,
    fps,
    config: { damping: 200 },
    durationInFrames: 24,
  });

  // Slow ken-burns push-in across the whole shot
  const progress = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.ease),
  });
  const scale = interpolate(progress, [0, 1], [1.03, 1.16]);
  const panX = interpolate(progress, [0, 1], [20, -20]);
  const driftY = interpolate(progress, [0, 1], [8, -8]);

  // Gentle sea swell + sway, like a vessel riding water
  const bob = Math.sin((frame / fps) * 0.9) * 3.5;
  const sway = Math.sin((frame / fps) * 0.55) * 0.22; // degrees

  // One cinematic light sweep across the frame
  const sweep = interpolate(
    frame,
    [durationInFrames * 0.25, durationInFrames * 0.75],
    [-60, 160],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#04201a", opacity }}>
      {/* Image layer with camera motion */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${panX}px, ${driftY + bob}px, 0) scale(${
            scale * (0.98 + intro * 0.02)
          }) rotate(${sway}deg)`,
          transformOrigin: "50% 55%",
        }}
      >
        <Img
          src={imageSrc}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>

      {/* Light sweep */}
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${sweep}%`,
            width: "22%",
            background:
              "linear-gradient(105deg, transparent, rgba(255,255,255,0.10), transparent)",
            transform: "skewX(-12deg)",
          }}
        />
      </AbsoluteFill>

      {/* Vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(120% 90% at 50% 50%, transparent 55%, rgba(2,16,12,0.45) 100%)",
        }}
      />
    </AbsoluteFill>
  );
}

export interface CinematicShipVideoProps extends CinematicShipProps {
  durationInFrames?: number;
  fps?: number;
  loop?: boolean;
  autoPlay?: boolean;
  controls?: boolean;
  className?: string;
}

/** Ready-to-drop React wrapper: cinematic ship video embedded via Remotion Player. */
export function CinematicShipVideo({
  imageSrc = CINEMATIC_SHIP_DEFAULT_IMAGE,
  durationInFrames = CINEMATIC_SHIP_DURATION_IN_FRAMES,
  fps = CINEMATIC_SHIP_FPS,
  loop = true,
  autoPlay = true,
  controls = false,
  className,
}: CinematicShipVideoProps) {
  return (
    <div className={className} style={{ width: "100%", height: "100%" }}>
      <Player
        component={CinematicShip}
        inputProps={{ imageSrc }}
        durationInFrames={durationInFrames}
        compositionWidth={CINEMATIC_SHIP_WIDTH}
        compositionHeight={CINEMATIC_SHIP_HEIGHT}
        fps={fps}
        autoPlay={autoPlay}
        loop={loop}
        initiallyMuted
        controls={controls}
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
}

export default CinematicShipVideo;
