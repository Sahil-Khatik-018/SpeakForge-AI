import { useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowRight, Menu, Moon, Sun, X } from "lucide-react";
import Wordmark from "../brand/Wordmark";
import { useTheme } from "../../context/useTheme";
import { EASE } from "./ease";

const LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#feedback", label: "Feedback" },
  { href: "#levels", label: "Levels" },
  { href: "#meet", label: "Bolu" },
  { href: "#privacy", label: "Privacy" },
];

export function ThemeButton({ className = "" }) {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className={`relative w-9 h-9 rounded-full grid place-items-center text-fg hover:bg-card-2 transition-colors ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={dark ? "moon" : "sun"}
          initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="grid place-items-center"
        >
          {dark ? <Moon size={17} strokeWidth={1.8} /> : <Sun size={17} strokeWidth={1.8} />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export default function Nav({ onGetStarted, onOpenGuides, onJump, isSignedIn }) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const next = y > 60;
    if (next !== scrolled) setScrolled(next);
  });

  const jump = (e, href) => {
    e.preventDefault();
    setOpen(false);
    onJump(href);
  };

  return (
    <>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="fixed top-0 inset-x-0 z-40 px-3 sm:px-5 pt-3"
      >
        <motion.nav
          aria-label="Main"
          initial={false}
          animate={{
            maxWidth: scrolled ? 920 : 1200,
            paddingLeft: scrolled ? 18 : 8,
            paddingRight: scrolled ? 8 : 8,
          }}
          transition={{ duration: 0.6, ease: EASE }}
          className={`mx-auto h-14 flex items-center justify-between gap-4 rounded-full border transition-[background-color,border-color,box-shadow] duration-500 ${
            scrolled
              ? "bg-card/80 backdrop-blur-xl border-line shadow-[0_8px_30px_-12px_rgba(22,19,15,0.25)]"
              : "bg-transparent border-transparent"
          }`}
        >
          <a href="#top" onClick={(e) => jump(e, "#top")} className="text-fg text-[24px] px-1 py-1 rounded-md">
            <Wordmark collapsed={scrolled} />
          </a>

          <div className="hidden md:flex items-center gap-1">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={(e) => jump(e, l.href)}
                className="relative px-3 py-2 rounded-full font-label text-[14px] text-muted hover:text-fg transition-colors group"
              >
                {l.label}
                <span className="absolute left-3 right-3 bottom-1 h-px bg-ember origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
              </a>
            ))}
            <a
              href="/guides"
              onClick={(e) => {
                e.preventDefault();
                onOpenGuides();
              }}
              className="relative px-3 py-2 rounded-full font-label text-[14px] text-muted hover:text-fg transition-colors group"
            >
              Motivation
              <span className="absolute left-3 right-3 bottom-1 h-px bg-ember origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
            </a>
          </div>

          <div className="flex items-center gap-1">
            <ThemeButton />
            {!isSignedIn && (
              <button
                type="button"
                onClick={onGetStarted}
                className="hidden sm:inline-flex px-3 py-2 font-label text-[14px] text-fg hover:text-ember transition-colors"
              >
                Sign in
              </button>
            )}
            <button
              type="button"
              onClick={onGetStarted}
              className="group hidden sm:inline-flex items-center gap-1.5 h-10 pl-4 pr-3 rounded-full bg-invert text-on-invert font-label text-[14px] transition-transform hover:-translate-y-px"
            >
              {isSignedIn ? "Open app" : "Start free"}
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="md:hidden w-10 h-10 rounded-full grid place-items-center text-fg hover:bg-card-2"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </motion.nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-page/95 backdrop-blur-xl md:hidden pt-24 px-6"
          >
            <nav aria-label="Mobile" className="flex flex-col">
              {[...LINKS, { href: "guides", label: "Motivation" }].map((l, i) => (
                <motion.a
                  key={l.href}
                  href={l.href === "guides" ? "/guides" : l.href}
                  onClick={(e) => {
                    if (l.href === "guides") {
                      e.preventDefault();
                      setOpen(false);
                      onOpenGuides();
                    } else {
                      jump(e, l.href);
                    }
                  }}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * i, duration: 0.5, ease: EASE }}
                  className="font-serif text-[40px] leading-[1.25] text-fg border-b border-line py-2"
                >
                  {l.label}
                </motion.a>
              ))}
              <motion.button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onGetStarted();
                }}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5, ease: EASE }}
                className="mt-8 h-14 rounded-full bg-ember text-ink font-label text-[16px] inline-flex items-center justify-center gap-2"
              >
                {isSignedIn ? "Open app" : "Start practicing free"} <ArrowRight size={18} />
              </motion.button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
