import { motion } from "motion/react";

const EASE = [0.16, 1, 0.3, 1];

/**
 * SpeakForge wordmark: "Speak/Forge" with an ember spark as the slash.
 * When `collapsed` is true the tails fold away and it settles into "S/F",
 * the compact mark used once the page has scrolled.
 */
export default function Wordmark({ collapsed = false, className = "" }) {
  const tail = {
    initial: false,
    animate: collapsed
      ? { maxWidth: 0, opacity: 0, filter: "blur(4px)" }
      : { maxWidth: "3.4em", opacity: 1, filter: "blur(0px)" },
    transition: { duration: 0.55, ease: EASE },
    className: "inline-block overflow-hidden whitespace-nowrap align-bottom pb-[0.2em] -mb-[0.2em]",
  };

  return (
    <span
      className={`inline-flex items-baseline font-sans font-semibold tracking-[-0.045em] leading-none select-none ${className}`}
      aria-label="SpeakForge"
      role="img"
    >
      <span aria-hidden="true">S</span>
      <motion.span aria-hidden="true" {...tail}>
        peak
      </motion.span>
      <motion.span
        aria-hidden="true"
        initial={false}
        style={{ skewX: -22 }}
        animate={{ scaleY: collapsed ? 1.1 : 1 }}
        transition={{ duration: 0.55, ease: EASE }}
        className="inline-block w-[0.15em] h-[0.74em] mx-[0.1em] rounded-[2px] bg-ember"
      />
      <span aria-hidden="true">F</span>
      <motion.span aria-hidden="true" {...tail}>
        orge
      </motion.span>
    </span>
  );
}
