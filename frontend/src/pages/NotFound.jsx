import { Link } from "react-router";
import { motion } from "motion/react";
import Mascot from "../components/brand/Mascot";
import Wordmark from "../components/brand/Wordmark";
import { MASCOT_NAME } from "../components/brand/mascotName";
import usePageMeta from "../utils/usePageMeta";

export default function NotFound() {
  usePageMeta({ title: "Page not found", noindex: true });
  return (
    <div className="grain min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface">
      <header className="max-w-6xl w-full mx-auto px-gutter-lg h-16 flex items-center">
        <Link to="/" className="text-[22px]">
          <Wordmark />
        </Link>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center text-center px-gutter-lg gap-gutter-lg pb-section">
        <Mascot mood="sleepy" size={140} />
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center gap-gutter-sm"
        >
          <span className="font-mono text-mono-md text-ember">404</span>
          <h1 className="font-serif text-[44px] leading-[1.05] sm:text-[56px]">
            This page went <em className="text-ember">quiet.</em>
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-secondary dark:text-dark-on-surface-secondary max-w-md">
            {MASCOT_NAME} dozed off looking for it. Let&apos;s get you back somewhere
            useful.
          </p>
        </motion.div>
        <Link
          to="/"
          className="inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-ink text-paper dark:bg-paper dark:text-ink font-label text-label-lg transition-transform duration-state-change hover:-translate-y-0.5"
        >
          Back to home
        </Link>
      </main>
    </div>
  );
}
