import { useEffect, useRef } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { MASCOT_NAME } from "./mascotName";

/**
 * Bolu — SpeakForge's little spark (name lives in mascotName.js).
 *
 * One character, different jobs around the app:
 *   idle       calm breathing + blinking (default)
 *   wave       says hi (landing, login)
 *   listening  wide eyes, sound ripples (while recording)
 *   thinking   eyes drift, dots rise (while AI evaluates)
 *   happy      squinty grin, sparkles (good score, consent done)
 *   cheer      determined smile, fist pump (lower score: "try again")
 *   sleepy     closed eyes, floating z's (empty states, 404)
 *
 * `followCursor` makes the pupils track the pointer.
 */

const EMBER = "#E8552A";
const EMBER_DEEP = "#B83E17";
const SUN = "#FFC857";
const INK = "#16130F";
const PAPER = "#FFFBF5";
const BLUSH = "#F6A27E";

const BODY =
  "M60 6C67 27 98 46 98 86c0 26-17 44-38 44S22 112 22 86c0-20 12-30 20-42 2 10 6 16 12 18-4-18-2-38 6-56Z";
const BELLY =
  "M60 92c7 9 17 14 17 26 0 7-7 11-17 11s-17-4-17-11c0-12 10-17 17-26Z";

const MOUTHS = {
  idle: "M53 99c4 4 10 4 14 0",
  wave: "M51 98c5 6 13 6 18 0",
  thinking: "M55 101c3-1 7-1 10 1",
  cheer: "M51 98c5 5 13 5 18 0",
  sleepy: "M55 100c2 1 3 1 5 0 2-1 3-1 5 0",
};

function Eyes({ mood, pupilX, pupilY, reduce }) {
  if (mood === "happy") {
    return (
      <g stroke={INK} strokeWidth="3.4" strokeLinecap="round" fill="none">
        <path d="M43 85c3-5 9-5 12 0" />
        <path d="M65 85c3-5 9-5 12 0" />
      </g>
    );
  }
  if (mood === "sleepy") {
    return (
      <g stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M43 85c3 3 9 3 12 0" />
        <path d="M65 85c3 3 9 3 12 0" />
      </g>
    );
  }

  const wide = mood === "listening";
  const ry = wide ? 10 : 8.5;
  const rx = wide ? 8 : 7;

  return (
    <motion.g
      style={{ transformOrigin: "60px 84px", transformBox: "view-box" }}
      animate={reduce ? undefined : { scaleY: [1, 1, 0.1, 1] }}
      transition={{
        duration: 0.32,
        times: [0, 0.4, 0.6, 1],
        repeat: Infinity,
        repeatDelay: mood === "listening" ? 5.5 : 3.4,
      }}
    >
      <ellipse cx="49" cy="84" rx={rx} ry={ry} fill={PAPER} />
      <ellipse cx="71" cy="84" rx={rx} ry={ry} fill={PAPER} />
      <motion.g style={{ x: pupilX, y: pupilY }}>
        <circle cx="49.5" cy="85" r={wide ? 4.6 : 4.2} fill={INK} />
        <circle cx="71.5" cy="85" r={wide ? 4.6 : 4.2} fill={INK} />
        <circle cx="51" cy="83" r="1.3" fill={PAPER} />
        <circle cx="73" cy="83" r="1.3" fill={PAPER} />
      </motion.g>
    </motion.g>
  );
}

function Mouth({ mood }) {
  if (mood === "listening") {
    return <ellipse cx="60" cy="101" rx="4" ry="4.6" fill={INK} />;
  }
  if (mood === "happy") {
    return (
      <path
        d="M49 96c2 10 20 10 22 0Z"
        fill={INK}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    );
  }
  return (
    <path
      d={MOUTHS[mood] || MOUTHS.idle}
      stroke={INK}
      strokeWidth="3"
      strokeLinecap="round"
      fill="none"
    />
  );
}

function Extras({ mood, reduce }) {
  const loop = (delay = 0, duration = 1.6) => ({
    duration,
    delay,
    repeat: Infinity,
    ease: "easeOut",
  });

  if (mood === "wave") {
    return (
      <motion.g
        style={{ transformOrigin: "90px 103px", transformBox: "view-box" }}
        animate={reduce ? undefined : { rotate: [0, -22, 8, -22, 0] }}
        transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 1.2 }}
      >
        <path
          d="M89 103c8-3 14-10 17-24"
          stroke={EMBER}
          strokeWidth="8.5"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="106.5" cy="76" r="5.8" fill={EMBER} />
        <path d="M103 72.5c1.5-2 4.5-2.2 6-.5" stroke={EMBER_DEEP} strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.5" />
      </motion.g>
    );
  }

  if (mood === "cheer") {
    return (
      <motion.g
        style={{ transformOrigin: "96px 96px", transformBox: "view-box" }}
        animate={reduce ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 0.7, repeat: Infinity, repeatDelay: 0.6 }}
      >
        <path
          d="M89 107c8-4 13-12 15-27"
          stroke={EMBER}
          strokeWidth="8.5"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="104" cy="77" r="6.4" fill={EMBER} />
        <path d="M100.5 74c1.6-2.2 5-2.4 6.6-.4" stroke={EMBER_DEEP} strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.5" />
      </motion.g>
    );
  }

  if (mood === "listening") {
    return (
      <g fill="none" stroke={EMBER} strokeLinecap="round" strokeWidth="3">
        {[0, 0.5, 1].map((d) => (
          <motion.path
            key={`l${d}`}
            d="M14 70c-6 10-6 22 0 32"
            initial={{ opacity: 0, x: 6 }}
            animate={reduce ? { opacity: 0.6 } : { opacity: [0, 0.8, 0], x: [6, -4, -10] }}
            transition={loop(d)}
          />
        ))}
        {[0, 0.5, 1].map((d) => (
          <motion.path
            key={`r${d}`}
            d="M106 70c6 10 6 22 0 32"
            initial={{ opacity: 0, x: -6 }}
            animate={reduce ? { opacity: 0.6 } : { opacity: [0, 0.8, 0], x: [-6, 4, 10] }}
            transition={loop(d)}
          />
        ))}
      </g>
    );
  }

  if (mood === "thinking") {
    return (
      <g fill={INK}>
        {[0, 1, 2].map((i) => (
          <motion.circle
            key={i}
            cx={92 + i * 9}
            cy={30 - i * 6}
            r={2.6 + i * 0.6}
            animate={reduce ? undefined : { opacity: [0.2, 1, 0.2], y: [2, -2, 2] }}
            transition={{ duration: 1.2, delay: i * 0.2, repeat: Infinity }}
          />
        ))}
      </g>
    );
  }

  if (mood === "happy") {
    const star = "M0-7 1.8-1.8 7 0 1.8 1.8 0 7-1.8 1.8-7 0-1.8-1.8Z";
    return (
      <g fill={SUN}>
        {[
          [16, 40, 0],
          [104, 34, 0.3],
          [108, 104, 0.6],
          [12, 108, 0.9],
        ].map(([x, y, d]) => (
          <motion.path
            key={`${x}-${y}`}
            d={star}
            style={{ x, y }}
            animate={reduce ? undefined : { scale: [0, 1.15, 0], rotate: [0, 90] }}
            transition={{ duration: 1.4, delay: d, repeat: Infinity, repeatDelay: 0.4 }}
          />
        ))}
      </g>
    );
  }

  if (mood === "sleepy") {
    return (
      <g fill={INK} fontFamily="Geist, sans-serif" fontWeight="600">
        {[0, 1].map((i) => (
          <motion.text
            key={i}
            x={96 + i * 8}
            y={40 - i * 10}
            fontSize={10 + i * 4}
            animate={reduce ? undefined : { opacity: [0, 1, 0], y: [6, -6] }}
            transition={{ duration: 2.4, delay: i * 0.8, repeat: Infinity }}
          >
            z
          </motion.text>
        ))}
      </g>
    );
  }

  return null;
}

export default function Mascot({
  mood = "idle",
  size = 160,
  followCursor = false,
  className = "",
  title,
}) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const pupilX = useSpring(rawX, { stiffness: 220, damping: 18 });
  const pupilY = useSpring(rawY, { stiffness: 220, damping: 18 });

  useEffect(() => {
    if (mood === "thinking") {
      rawX.set(3);
      rawY.set(-3);
      return undefined;
    }
    if (mood === "listening") {
      rawX.set(0);
      rawY.set(-1);
      return undefined;
    }
    rawX.set(0);
    rawY.set(0);
    if (!followCursor || reduce) return undefined;

    const onMove = (e) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.6);
      const dist = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, dist / 260);
      rawX.set((dx / dist) * 3.2 * reach);
      rawY.set((dy / dist) * 3 * reach);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [followCursor, mood, rawX, rawY, reduce]);

  const bodyMotion = reduce
    ? {}
    : mood === "happy"
      ? { y: [0, -10, 0], scaleY: [1, 1.04, 0.97, 1] }
      : mood === "sleepy"
        ? { scaleY: [1, 0.97, 1] }
        : { scaleY: [1, 1.025, 1], rotate: [0, 1.2, -1.2, 0] };

  return (
    <motion.svg
      ref={ref}
      viewBox="0 0 120 140"
      width={size}
      height={(size * 140) / 120}
      className={`overflow-visible ${className}`}
      role="img"
      aria-label={title || `${MASCOT_NAME} the SpeakForge spark, ${mood}`}
    >
      <ellipse cx="60" cy="134" rx="30" ry="4" fill={INK} opacity="0.12" />

      <motion.g
        style={{ transformOrigin: "60px 130px", transformBox: "view-box" }}
        animate={bodyMotion}
        transition={{
          duration: mood === "happy" ? 0.9 : mood === "sleepy" ? 3.2 : 2.6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <path d={BODY} fill={EMBER} />
        <path
          d="M60 6c-8 18-10 38-6 56-6-2-10-8-12-18-8 12-20 22-20 42"
          fill="none"
          stroke={EMBER_DEEP}
          strokeWidth="2"
          opacity="0.35"
        />
        <path d={BELLY} fill={SUN} />
        <circle cx="39" cy="96" r="4.5" fill={BLUSH} opacity="0.75" />
        <circle cx="81" cy="96" r="4.5" fill={BLUSH} opacity="0.75" />

        <AnimatePresence mode="wait" initial={false}>
          <motion.g
            key={mood}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <Eyes mood={mood} pupilX={pupilX} pupilY={pupilY} reduce={reduce} />
            <Mouth mood={mood} />
          </motion.g>
        </AnimatePresence>
      </motion.g>

      <Extras mood={mood} reduce={reduce} />
    </motion.svg>
  );
}
