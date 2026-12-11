"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export function SplashScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      const id = window.setTimeout(() => setVisible(false), 0);
      return () => window.clearTimeout(id);
    }

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 1150);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="mngwell-splash"
          aria-hidden="true"
          initial={{ opacity: 1, y: 0 }}
          exit={{
            opacity: 0,
            y: "-100%",
            transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F8F9FC] px-6 text-[#071A42] select-none"
          style={{
            backgroundImage:
              "radial-gradient(rgba(7, 26, 66, 0.06) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        >
          <div className="flex flex-col items-center text-center">
            {/* Official MngWell Logo */}
            <img
              src="/logo.png"
              alt="MngWell"
              width={96}
              height={78}
              className="h-16 w-auto object-contain sm:h-20"
            />

            <span className="mt-4 text-2xl font-bold tracking-[-0.025em] text-[#071A42] sm:text-3xl">
              MngWell
            </span>
            <span className="mt-1.5 text-xs font-medium text-[#747B89] sm:text-sm">
              Know what matters. Do what&apos;s next.
            </span>

            {/* Progress Bar */}
            <div className="mt-7 h-0.5 w-44 overflow-hidden rounded-full bg-[#E7EAF0]">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full origin-left bg-[#1557E8]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
