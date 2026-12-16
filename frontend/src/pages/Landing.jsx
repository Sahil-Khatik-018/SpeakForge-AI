import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { X } from "lucide-react";
import Nav from "../components/landing/Nav";
import Hero from "../components/landing/Hero";
import { Marquee, ProblemText } from "../components/landing/Story";
import HowItWorks from "../components/landing/HowItWorks";
import { FeedbackBento, FinalCta, Footer, Levels, Privacy, Reviews } from "../components/landing/Sections";
import MeetMascot from "../components/landing/MeetMascot";
import { EASE } from "../components/landing/ease";
import { getTermsAndPrivacy } from "../services/user.service.js";
import usePageMeta from "../utils/usePageMeta";

function useSmoothScroll() {
  const reduce = useReducedMotion();
  const lenisRef = useRef(null);

  useEffect(() => {
    if (reduce) return undefined;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenisRef.current = lenis;
    let frame;
    const raf = (time) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduce]);

  return useCallback((target) => {
    const el = target === "#top" ? 0 : document.querySelector(target);
    if (el === null) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -72, duration: 1.4 });
    } else if (el === 0) {
      window.scrollTo({ top: 0 });
    } else {
      el.scrollIntoView();
    }
  }, []);
}

function TermsModal({ open, onClose, terms }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="terms-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          data-lenis-prevent
          className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 sm:p-6"
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.45, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-[28px] bg-card border border-line p-7 flex flex-col gap-5"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 id="terms-modal-title" className="font-serif text-[32px] leading-tight text-fg">
                Terms and privacy, <em className="text-ember">briefly</em>
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="w-9 h-9 shrink-0 rounded-full bg-card-2 grid place-items-center text-fg hover:bg-line transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <ul className="flex flex-col gap-3 font-body text-[15px] leading-relaxed text-muted">
              <li>
                {terms?.audioPolicy ||
                  "Raw microphone audio is processed in memory for transcription and immediately discarded."}
              </li>
              <li>
                {terms?.storagePolicy ||
                  "Only your Google account basics, speaking prompts, transcripts, and evaluation scores are stored."}
              </li>
              <li>{terms?.agePolicy || "SpeakForge is intended strictly for adult users aged 18 and older."}</li>
            </ul>
            <button
              type="button"
              onClick={onClose}
              className="self-end h-11 px-6 rounded-full bg-invert text-on-invert font-label text-[14px]"
            >
              Got it
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Landing({ onGetStarted, onOpenGuides, isSignedIn = false }) {
  usePageMeta();
  const jump = useSmoothScroll();
  const [termsOpen, setTermsOpen] = useState(false);
  const [terms, setTerms] = useState(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  const openTerms = async () => {
    setTermsOpen(true);
    if (!terms) {
      try {
        const res = await getTermsAndPrivacy();
        setTerms(res.terms || null);
      } catch {
        setTerms(null);
      }
    }
  };

  return (
    <div className="grain min-h-screen bg-page text-fg">
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] bg-ember origin-left z-50"
        style={{ scaleX: progress }}
        aria-hidden="true"
      />
      <Nav onGetStarted={onGetStarted} onOpenGuides={onOpenGuides} onJump={jump} isSignedIn={isSignedIn} />
      <main>
        <Hero onGetStarted={onGetStarted} onJump={jump} />
        <Marquee />
        <ProblemText />
        <HowItWorks />
        <FeedbackBento />
        <Levels />
        <MeetMascot />
        <Privacy />
        <Reviews />
        <FinalCta onGetStarted={onGetStarted} isSignedIn={isSignedIn} />
      </main>
      <Footer onOpenGuides={onOpenGuides} onOpenTerms={openTerms} onGetStarted={onGetStarted} onJump={jump} />
      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} terms={terms} />
    </div>
  );
}
