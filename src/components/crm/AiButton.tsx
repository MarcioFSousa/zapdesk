"use client";

import { ArrowRight, LoaderCircle, Sparkles } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useState, type ReactNode } from "react";

const spring = { type: "spring", stiffness: 600, damping: 28 } as const;

type Props = { children: ReactNode; onClick: () => void; busy: boolean };

/** Pílula com borda de luz. No hover, a faísca sai pela esquerda e a seta entra pela direita: o botão mostra que vai agir. */
export function AiButton({ children, onClick, busy }: Props) {
  const [hover, setHover] = useState(false);
  const showArrow = hover && !busy;

  return (
    <MotionConfig reducedMotion="user">
      <motion.button
        type="button"
        className="ai-button"
        disabled={busy}
        onClick={onClick}
        onHoverStart={() => setHover(true)}
        onHoverEnd={() => setHover(false)}
        whileHover={busy ? undefined : { scale: 1.02 }}
        whileTap={busy ? undefined : { scale: 0.96 }}
        layout
        transition={spring}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {!showArrow && (
            <motion.span
              key="spark"
              className="mr-2 flex"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={spring}
            >
              {busy ? <LoaderCircle aria-hidden className="animate-spin" /> : <Sparkles aria-hidden />}
            </motion.span>
          )}
        </AnimatePresence>
        <motion.span layout="position" transition={spring}>
          {children}
        </motion.span>
        <AnimatePresence mode="popLayout" initial={false}>
          {showArrow && (
            <motion.span
              key="arrow"
              className="ml-2 flex"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={spring}
            >
              <ArrowRight aria-hidden />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </MotionConfig>
  );
}
