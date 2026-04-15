"use client";

import { AnimatePresence, motion } from "framer-motion";

interface StepTransitionProps {
  stepKey: string;
  direction: 1 | -1;
  children: React.ReactNode;
}

const variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 80 : -80,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -80 : 80,
    opacity: 0,
  }),
};

export function StepTransition({ stepKey, direction, children }: StepTransitionProps) {
  return (
    <AnimatePresence mode="wait" custom={direction}>
      <motion.div
        key={stepKey}
        custom={direction}
        variants={variants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: 0.25, ease: "easeInOut" }}
        data-step-content
        onAnimationComplete={() => {
          // Focus the step heading for screen reader announcement (no visible outline)
          const heading = document.querySelector('[data-step-content] h2');
          if (heading instanceof HTMLElement) {
            heading.tabIndex = -1;
            heading.style.outline = 'none';
            heading.focus({ preventScroll: true });
          }
        }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
