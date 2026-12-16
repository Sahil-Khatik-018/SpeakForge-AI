import { useEffect } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { EASE } from "../landing/ease";

/** Parent that reveals its <Item> children one after another on mount. */
export function Stagger({ children, className = "", as = "div", gap = 0.07 }) {
  const Tag = motion[as] || motion.div;
  return (
    <Tag
      className={className}
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
    >
      {children}
    </Tag>
  );
}

export function Item({ children, className = "", as = "div", ...rest }) {
  const Tag = motion[as] || motion.div;
  return (
    <Tag
      className={className}
      variants={{
        hidden: { opacity: 0, y: 18 },
        show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function Card({ children, className = "", as = "div", ...rest }) {
  const Tag = as;
  return (
    <Tag className={`rounded-[24px] bg-card border border-line ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

export function Eyebrow({ children, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.14em] text-muted ${className}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-ember" />
      {children}
    </span>
  );
}

/** Page title block: mono eyebrow, serif headline, optional sub line and right slot. */
export function PageHead({ eyebrow, title, sub, right }) {
  return (
    <Item className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-3 min-w-0">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 className="font-serif text-[40px] sm:text-[52px] leading-[1] tracking-[-0.015em] text-fg text-balance">
          {title}
        </h1>
        {sub && <p className="font-body text-[15px] text-muted max-w-[60ch]">{sub}</p>}
      </div>
      {right}
    </Item>
  );
}

export function Note({ tone = "error", children }) {
  const ok = tone === "success";
  const Icon = ok ? CheckCircle2 : AlertCircle;
  return (
    <motion.div
      role={ok ? "status" : "alert"}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-start gap-3 rounded-2xl border px-4 py-3 font-body text-[14px] text-fg ${
        ok ? "border-sage/40 bg-sage-soft/60 dark:bg-sage/15" : "border-error/40 bg-error/5"
      }`}
    >
      <Icon size={18} className={`shrink-0 mt-px ${ok ? "text-sage dark:text-[#7fc4a8]" : "text-error"}`} />
      <p>{children}</p>
    </motion.div>
  );
}

export function CountUp({ value, duration = 1.3 }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(reduce ? value : 0);
  const rounded = useTransform(mv, (v) => Math.round(v));
  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return undefined;
    }
    const controls = animate(mv, value, { duration, ease: EASE });
    return () => controls.stop();
  }, [mv, value, duration, reduce]);
  return <motion.span>{rounded}</motion.span>;
}

/** Circular score that draws itself in. */
export function ScoreRing({ value = 0, size = 168, stroke = 12, className = "", children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value)) / 100;
  return (
    <div className={`relative grid place-items-center ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-card-2" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          className="text-ember"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ duration: 1.4, ease: EASE, delay: 0.15 }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

/** Horizontal bar that grows to its value once on mount. */
export function Bar({ value = 0, className = "bg-ember", delay = 0 }) {
  return (
    <div className="h-2 rounded-full bg-card-2 overflow-hidden">
      <motion.div
        className={`h-full rounded-full ${className}`}
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        transition={{ duration: 1.1, ease: EASE, delay }}
      />
    </div>
  );
}

/** Small speech bubble the mascot "says" things in. */
export function Bubble({ children, className = "", tail = "left", variant = "card" }) {
  const skin = variant === "ink" ? "bg-ink-soft border-paper/10 text-paper" : "bg-card border-line text-fg";
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE, delay: 0.3 }}
      className={`relative rounded-2xl border ${skin} px-4 py-2.5 font-body text-[14px] shadow-[0_8px_30px_-18px_rgba(22,19,15,0.35)] ${className}`}
      style={{ transformOrigin: tail === "left" ? "0% 100%" : "50% 100%" }}
    >
      {children}
      <span
        className={`absolute w-3 h-3 ${skin} rotate-45 ${
          tail === "left" ? "-left-[7px] bottom-4 border-l border-b" : "left-1/2 -bottom-[7px] -translate-x-1/2 border-r border-b"
        }`}
        aria-hidden="true"
      />
    </motion.div>
  );
}

export function Skeleton({ className = "" }) {
  return <span className={`block rounded-lg bg-card-2 animate-pulse ${className}`} />;
}
