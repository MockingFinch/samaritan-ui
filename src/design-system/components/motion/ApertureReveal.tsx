"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_DURATIONS, SAMARITAN_EASING } from "../../tokens/motion";

export interface ApertureRevealProps {
  children: ReactNode;
  active?: boolean;
  delay?: number;
  duration?: number;
  axis?: "y" | "x";
  withRazorLine?: boolean;
  playSound?: boolean;
  className?: string;
}

export function ApertureReveal({
  children,
  active = true,
  delay = 0,
  duration = SAMARITAN_DURATIONS.aperture,
  axis = "y",
  withRazorLine = true,
  playSound = false,
  className,
}: ApertureRevealProps) {
  const prevActiveRef = useRef(false);

  useEffect(() => {
    const didActivate = active && !prevActiveRef.current;
    prevActiveRef.current = active;

    if (!playSound || !didActivate) return;

    if (delay > 0) {
      let fired = false;
      const timer = window.setTimeout(() => {
        fired = true;
        samaritanAudio.play("aperture");
      }, Math.round(delay * 1000));
      return () => {
        window.clearTimeout(timer);
        if (!fired) {
          prevActiveRef.current = false;
        }
      };
    }

    samaritanAudio.play("aperture");
  }, [active, delay, playSound]);

  const isVertical = axis === "y";

  const hiddenState = isVertical
    ? { scaleY: 0, opacity: 0 }
    : { scaleX: 0, opacity: 0 };

  const visibleState = isVertical
    ? { scaleY: 1, opacity: 1 }
    : { scaleX: 1, opacity: 1 };

  return (
    <div className={cn("relative", className)}>
      {withRazorLine && (
        <motion.div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute z-20",
            isVertical
              ? "inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-[#D8DCE2] to-transparent"
              : "inset-y-0 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-[#D8DCE2] to-transparent"
          )}
          initial={
            isVertical
              ? { scaleX: 0, opacity: 0 }
              : { scaleY: 0, opacity: 0 }
          }
          animate={
            active
              ? isVertical
                ? { scaleX: [0, 1, 1], opacity: [0, 0.95, 0] }
                : { scaleY: [0, 1, 1], opacity: [0, 0.95, 0] }
              : isVertical
                ? { scaleX: 0, opacity: 0 }
                : { scaleY: 0, opacity: 0 }
          }
          transition={{
            duration: Math.max(0.14, duration * 1.15),
            delay,
            times: [0, 0.35, 1],
            ease: SAMARITAN_EASING.snap,
          }}
        />
      )}

      <motion.div
        style={{ transformOrigin: "50% 50%" }}
        initial={hiddenState}
        animate={active ? visibleState : hiddenState}
        transition={{
          duration: active ? duration : Math.max(0.16, duration),
          delay: active ? delay : 0,
          ease: active ? SAMARITAN_EASING.fluid : SAMARITAN_EASING.exit,
        }}
        className={cn(
          "will-change-transform",
          !active && "pointer-events-none"
        )}
      >
        {children}
      </motion.div>
    </div>
  );
}
