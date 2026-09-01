"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useInView,
  useReducedMotion,
  type HTMLMotionProps,
} from "motion/react";

export const spring = { type: "spring", stiffness: 420, damping: 34, mass: 0.8 } as const;
export const softSpring = { type: "spring", stiffness: 180, damping: 24 } as const;

/** App-wide: springs by default, and every motion component honours reduced motion. */
export function MotionRoot({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={spring}>
      {children}
    </MotionConfig>
  );
}

/** A surface that gives slightly under the finger. For large tappable areas. */
export function Press({ children, ...props }: HTMLMotionProps<"div">) {
  return (
    <motion.div whileTap={{ scale: 0.975 }} {...props}>
      {children}
    </motion.div>
  );
}

/** Cross-slides its content whenever `id` changes: wizard steps, tab panels, states. */
export function Swap({
  id,
  direction = 1,
  className,
  children,
}: {
  id: string | number;
  direction?: 1 | -1;
  className?: string;
  children: ReactNode;
}) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={id}
        className={className}
        initial={{ opacity: 0, x: 28 * direction }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -28 * direction, transition: { duration: 0.14 } }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/** Rolls a number to its value the first time it is seen, and again when it changes. */
export function CountUp({
  value,
  format = (n) => Math.round(n).toLocaleString("en-IN"),
  className,
}: {
  value: number;
  format?: (n: number) => string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const formatRef = useRef(format);
  const inView = useInView(ref, { once: true });
  const reduced = useReducedMotion();

  useEffect(() => {
    formatRef.current = format;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView) return;
    if (reduced) {
      shown.current = value;
      el.textContent = formatRef.current(value);
      return;
    }
    const controls = animate(shown.current, value, {
      duration: 0.9,
      ease: [0.2, 0.9, 0.25, 1],
      onUpdate: (n) => {
        shown.current = n;
        el.textContent = formatRef.current(n);
      },
    });
    return () => controls.stop();
  }, [value, inView, reduced]);

  return (
    <span className={className}>
      {/* The real value stays readable to assistive tech while digits roll. */}
      <span className="sr-only">{format(value)}</span>
      <span ref={ref} aria-hidden>
        {format(value)}
      </span>
    </span>
  );
}

/** One short cascade for a list that has just loaded. Not for page sections. */
export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="shown"
      variants={{ shown: { transition: { staggerChildren: 0.035 } } }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{ hidden: { opacity: 0, y: 10 }, shown: { opacity: 1, y: 0 } }}
    >
      {children}
    </motion.div>
  );
}
