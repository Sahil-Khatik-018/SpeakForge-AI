import { Easing, interpolate, spring } from "remotion";
import { FPS } from "../brand";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Smooth, no-bounce spring from 0 to 1 starting at `delay`. */
export const sp = (frame: number, delay = 0, config: { damping?: number; stiffness?: number; mass?: number } = {}, durationInFrames?: number) =>
  spring({ frame: frame - delay, fps: FPS, config: { damping: 200, stiffness: 120, mass: 1, ...config }, durationInFrames });

/** Springy pop with a little overshoot. */
export const pop = (frame: number, delay = 0) => spring({ frame: frame - delay, fps: FPS, config: { damping: 13, stiffness: 160, mass: 0.7 } });

/** Map 0..1 progress onto a range. */
export const mix = (p: number, a: number, b: number) => a + (b - a) * p;

/** Eased interpolation helper, clamped both sides. */
export const ease = (frame: number, input: number[], output: number[], e = Easing.bezier(0.16, 1, 0.3, 1)) =>
  interpolate(frame, input, output, { ...clamp, easing: e });

export const lin = (frame: number, input: number[], output: number[]) => interpolate(frame, input, output, clamp);

/** Deterministic pseudo-random in [0,1). */
export const rand = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Smooth value noise, for waveforms and drifting. */
export const noise = (t: number, seed = 0) => {
  const i = Math.floor(t), f = t - i;
  const u = f * f * (3 - 2 * f);
  return mix(u, rand(i + seed * 101), rand(i + 1 + seed * 101));
};
