"use client";

import { motion, useReducedMotion } from "motion/react";

const OFFSETS = {
  up: { x: 0, y: 28 },
  left: { x: -32, y: 0 },
  right: { x: 32, y: 0 },
};

export function SectionReveal({
  children,
  direction = "up",
  delay = 0,
  className = "",
}) {
  const prefersReduced = useReducedMotion();
  const offset = OFFSETS[direction] || OFFSETS.up;

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, x: offset.x, y: offset.y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: false, amount: 0.12 }}
      transition={{
        duration: 0.58,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

