import { motion } from "motion/react";
import Mascot from "./brand/Mascot";
import Wordmark from "./brand/Wordmark";
import { ThemeButton } from "./landing/Nav";
import { EASE } from "./landing/ease";

/**
 * Two-panel layout shared by sign-in and consent:
 * an ink brand panel with the mascot on the left, the task on the right.
 */
export default function AuthLayout({ mood = "wave", panelTitle, panelNote, topLeft, children }) {
  return (
    <div className="grain min-h-screen bg-page text-fg grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="relative hidden lg:flex flex-col justify-between bg-ink text-paper p-10 overflow-hidden">
        <div className="text-[24px]">
          <Wordmark />
        </div>
        <div className="flex flex-col items-start gap-8">
          <Mascot mood={mood} size={180} />
          <motion.h2
            key={panelTitle}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="font-serif text-[48px] leading-[1.02] tracking-[-0.01em] max-w-[13ch]"
          >
            {panelTitle}
          </motion.h2>
          {panelNote && <p className="font-body text-[16px] text-paper/60 max-w-[36ch] leading-relaxed">{panelNote}</p>}
        </div>
        <p className="font-mono text-[12px] text-paper/40">Two minutes a day. Out loud.</p>
        <div className="pointer-events-none absolute -right-24 -bottom-24 w-72 h-72 rounded-full border border-paper/10" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-10 -bottom-10 w-44 h-44 rounded-full border border-paper/10" aria-hidden="true" />
      </aside>

      <div className="flex flex-col min-h-screen">
        <header className="flex items-center justify-between gap-4 px-5 sm:px-10 h-16">
          <div className="flex items-center gap-3">
            <span className="lg:hidden text-[22px]">
              <Wordmark />
            </span>
            {topLeft}
          </div>
          <ThemeButton />
        </header>
        <main className="flex-1 flex items-center justify-center px-5 sm:px-10 py-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
            className="w-full max-w-[520px]"
          >
            <div className="lg:hidden mb-6">
              <Mascot mood={mood} size={96} />
            </div>
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
