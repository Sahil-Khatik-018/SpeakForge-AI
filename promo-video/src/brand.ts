import { loadFont as loadGeist } from "@remotion/google-fonts/Geist";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadMono } from "@remotion/google-fonts/GeistMono";

// Same palette and type as the SpeakForge app ("Ink & ember").
export const C = {
  ink: "#16130F",
  inkSoft: "#2A251F",
  paper: "#F4EFE6",
  paperDeep: "#EBE4D6",
  surface: "#FBF8F3",
  line: "#DDD3C2",
  muted: "#675F54",
  ember: "#E8552A",
  emberDeep: "#B83E17",
  emberSoft: "#F9D9C9",
  sun: "#FFC857",
  sage: "#2F5D50",
  sageSoft: "#D7E5DC",
  eye: "#FFFBF5",
  // dark theme
  dBg: "#12100D",
  dCard: "#1B1814",
  dCard2: "#262119",
  dLine: "#352F27",
  dFg: "#F3EDE3",
  dMuted: "#A89F92",
  dEmber: "#F0683A",
};

export const sans = loadGeist("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] }).fontFamily;
export const serif = loadSerif("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
export const serifItalic = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
export const mono = loadMono("normal", { weights: ["400", "500"], subsets: ["latin"] }).fontFamily;

export const FPS = 60;
export const W = 1920;
export const H = 1080;

// Master timeline in frames (60 fps). Scenes overlap a little where one reveals over another.
export const T = {
  hook: { from: 0, dur: 360 },
  brand: { from: 360, dur: 240 },
  practice: { from: 588, dur: 624 },
  fillers: { from: 1188, dur: 384 },
  progress: { from: 1548, dur: 504 },
  outro: { from: 2028, dur: 372 },
  total: 2400,
};

export const TAGLINE = ["Speak.", "Score.", "Improve."];
export const MASCOT_NAME = "Bolu";
