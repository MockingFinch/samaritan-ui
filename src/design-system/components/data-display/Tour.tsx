"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import {
  SAMARITAN_EASING,
  SAMARITAN_SPRINGS,
  SAMARITAN_TRANSITIONS,
} from "../../tokens/motion";
import type { Placement } from "../../types";

export interface TourStep {
  key?: string;
  target?: () => HTMLElement | null;
  title: ReactNode;
  description?: ReactNode;
  placement?: Placement;
  cover?: ReactNode;
  nextButtonText?: string;
  prevButtonText?: string;
}

export interface TourProps {
  open: boolean;
  onClose?: () => void;
  onFinish?: () => void;
  steps: TourStep[];
  current?: number;
  defaultCurrent?: number;
  onChange?: (current: number) => void;
  mask?: boolean;
  className?: string;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const SPOTLIGHT_PAD = 6;
const CARD_GAP = 14;

function computeCardPosition(
  targetRect: SpotlightRect | null,
  cardRect: { width: number; height: number },
  placement: Placement
): { top: number; left: number } {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const margin = 16;

  if (!targetRect) {
    return {
      top: Math.max(margin, (vh - cardRect.height) / 2),
      left: Math.max(margin, (vw - cardRect.width) / 2),
    };
  }

  let top = 0;
  let left = 0;

  switch (placement) {
    case "top":
      top = targetRect.top - cardRect.height - CARD_GAP;
      left = targetRect.left + (targetRect.width - cardRect.width) / 2;
      break;
    case "bottom":
      top = targetRect.top + targetRect.height + CARD_GAP;
      left = targetRect.left + (targetRect.width - cardRect.width) / 2;
      break;
    case "left":
      top = targetRect.top + (targetRect.height - cardRect.height) / 2;
      left = targetRect.left - cardRect.width - CARD_GAP;
      break;
    case "right":
      top = targetRect.top + (targetRect.height - cardRect.height) / 2;
      left = targetRect.left + targetRect.width + CARD_GAP;
      break;
  }

  // Flip vertically if overflowing viewport edge
  if (placement === "bottom" && top + cardRect.height > vh - margin) {
    const flipped = targetRect.top - cardRect.height - CARD_GAP;
    if (flipped >= margin) top = flipped;
  } else if (placement === "top" && top < margin) {
    const flipped = targetRect.top + targetRect.height + CARD_GAP;
    if (flipped + cardRect.height <= vh - margin) top = flipped;
  }

  return {
    top: Math.max(margin, Math.min(top, vh - cardRect.height - margin)),
    left: Math.max(margin, Math.min(left, vw - cardRect.width - margin)),
  };
}

export function Tour({
  open,
  onClose,
  onFinish,
  steps,
  current: controlledCurrent,
  defaultCurrent = 0,
  onChange,
  mask = true,
  className,
}: TourProps) {
  const [mounted, setMounted] = useState(false);
  const [internalCurrent, setInternalCurrent] = useState(defaultCurrent);
  const [spotlightRect, setSpotlightRect] = useState<SpotlightRect | null>(null);
  const [cardCoords, setCardCoords] = useState<{ top: number; left: number } | null>(
    null
  );
  const cardRef = useRef<HTMLDivElement | null>(null);
  const maskId = useId();
  const titleId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  const totalSteps = steps.length;
  const rawStepIndex =
    controlledCurrent !== undefined ? controlledCurrent : internalCurrent;
  const stepIndex =
    totalSteps > 0 ? Math.max(0, Math.min(rawStepIndex, totalSteps - 1)) : 0;
  const activeStep = steps[stepIndex];

  const goToStep = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= totalSteps) return;
      samaritanAudio.play("click");
      if (controlledCurrent === undefined) {
        setInternalCurrent(nextIndex);
      }
      onChange?.(nextIndex);
    },
    [controlledCurrent, onChange, totalSteps]
  );

  const handleClose = useCallback(() => {
    samaritanAudio.play("click");
    onClose?.();
  }, [onClose]);

  const handleNext = useCallback(() => {
    if (stepIndex >= totalSteps - 1) {
      samaritanAudio.play("lock");
      onFinish?.();
      onClose?.();
      return;
    }
    goToStep(stepIndex + 1);
  }, [stepIndex, totalSteps, goToStep, onFinish, onClose]);

  const handlePrev = useCallback(() => {
    if (stepIndex > 0) {
      goToStep(stepIndex - 1);
    }
  }, [stepIndex, goToStep]);

  const measureTarget = useCallback(() => {
    if (!open || !activeStep) return;
    const el = activeStep.target?.() ?? null;
    if (!el) {
      setSpotlightRect(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    setSpotlightRect({
      top: rect.top - SPOTLIGHT_PAD,
      left: rect.left - SPOTLIGHT_PAD,
      width: rect.width + SPOTLIGHT_PAD * 2,
      height: rect.height + SPOTLIGHT_PAD * 2,
    });
  }, [open, activeStep]);

  // Auto-scroll target into view when step activates
  useEffect(() => {
    if (!open || !activeStep) return;
    samaritanAudio.play("aperture");
    const el = activeStep.target?.() ?? null;
    if (el) {
      el.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "nearest",
      });
    }
    measureTarget();
    const raf = window.requestAnimationFrame(measureTarget);
    const settleTimer = window.setTimeout(measureTarget, 220);

    let observer: ResizeObserver | null = null;
    if (el && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(measureTarget);
      observer.observe(el);
    }

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(settleTimer);
      observer?.disconnect();
    };
  }, [open, stepIndex, activeStep, measureTarget]);

  // Reposition card when spotlight or card size changes
  useLayoutEffect(() => {
    if (!open || !activeStep) return;
    const width = cardRef.current?.offsetWidth ?? 340;
    const height = cardRef.current?.offsetHeight ?? 180;
    setCardCoords(
      computeCardPosition(
        spotlightRect,
        { width, height },
        activeStep.placement ?? "bottom"
      )
    );
  }, [open, spotlightRect, stepIndex, activeStep]);

  // Listen to scroll, resize, and keyboard controls
  useEffect(() => {
    if (!open) return;

    const handleScrollOrResize = () => {
      measureTarget();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, measureTarget, handleClose, handleNext, handlePrev]);

  if (!mounted || totalSteps === 0) return null;

  const isLastStep = stepIndex === totalSteps - 1;

  return createPortal(
    <AnimatePresence>
      {open && activeStep && (
        <div key="sam-tour" className="fixed inset-0 z-50 pointer-events-none">
          {/* Cutout Spotlight Mask */}
          {mask && (
            <motion.svg
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: SAMARITAN_TRANSITIONS.surface }}
              exit={{ opacity: 0, transition: SAMARITAN_TRANSITIONS.exitSurface }}
              onClick={handleClose}
              className="pointer-events-auto fixed inset-0 h-full w-full"
            >
              <defs>
                <mask id={maskId}>
                  <rect width="100%" height="100%" fill="white" />
                  {spotlightRect && (
                    <rect
                      x={spotlightRect.left}
                      y={spotlightRect.top}
                      width={Math.max(0, spotlightRect.width)}
                      height={Math.max(0, spotlightRect.height)}
                      rx="8"
                      ry="8"
                      fill="black"
                    />
                  )}
                </mask>
              </defs>
              <rect
                width="100%"
                height="100%"
                fill="var(--sam-bg-overlay)"
                mask={`url(#${maskId})`}
              />
            </motion.svg>
          )}

          {/* Animated Crimson Targeting Spotlight Frame */}
          {spotlightRect && (
            <motion.div
              aria-hidden="true"
              initial={{
                opacity: 0,
                top: spotlightRect.top,
                left: spotlightRect.left,
                width: spotlightRect.width,
                height: spotlightRect.height,
              }}
              animate={{
                opacity: 1,
                top: spotlightRect.top,
                left: spotlightRect.left,
                width: spotlightRect.width,
                height: spotlightRect.height,
                transition: SAMARITAN_SPRINGS.surface,
              }}
              exit={{
                opacity: 0,
                scale: 0.97,
                transition: SAMARITAN_TRANSITIONS.exitSurface,
              }}
              className="pointer-events-none fixed rounded-[var(--sam-radius-md)] border-2 border-[var(--sam-accent)] shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_0_18px_var(--sam-accent-glow)]"
            />
          )}

          {/* Floating Spotlight Guidance Card */}
          <motion.div
            ref={cardRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={
              cardCoords
                ? { opacity: 0, scale: 0.95, top: cardCoords.top, left: cardCoords.left }
                : { opacity: 0, scale: 0.95 }
            }
            animate={
              cardCoords
                ? {
                    opacity: 1,
                    scale: 1,
                    top: cardCoords.top,
                    left: cardCoords.left,
                    transition: SAMARITAN_TRANSITIONS.surface,
                  }
                : { opacity: 0, scale: 0.95 }
            }
            exit={{
              opacity: 0,
              scale: 0.95,
              transition: SAMARITAN_TRANSITIONS.exitSurface,
            }}
            style={
              cardCoords
                ? undefined
                : { top: -9999, left: -9999, visibility: "hidden" }
            }
            className={cn(
              "pointer-events-auto fixed w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-[var(--sam-radius-lg)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] text-[var(--sam-text-primary)] shadow-[var(--sam-shadow-lg)] will-change-transform",
              className
            )}
          >
            {/* Top Crimson Precision Beam */}
            <div
              aria-hidden="true"
              className="h-[2px] w-full bg-[var(--sam-accent)]"
            />

            {/* Alloy Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--sam-border)] bg-[var(--sam-bg-header)] px-4 py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <svg
                  width="8"
                  height="7"
                  viewBox="0 0 10 9"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <polygon points="5,0 10,9 0,9" fill="var(--sam-accent)" />
                </svg>
                <h3
                  id={titleId}
                  className="truncate sam-font-display text-xs font-semibold uppercase tracking-[0.11em] text-[var(--sam-text-primary)]"
                >
                  {activeStep.title}
                </h3>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span className="rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-surface)] px-1.5 py-0.5 sam-font-telemetry text-[10px] font-semibold text-[var(--sam-text-secondary)]">
                  {String(stepIndex + 1).padStart(2, "0")} /{" "}
                  {String(totalSteps).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  aria-label="Close tour"
                  onClick={handleClose}
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[var(--sam-radius-xs)] text-[var(--sam-text-secondary)] transition-colors hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {activeStep.cover && (
              <div className="border-b border-[var(--sam-border)] bg-[var(--sam-bg-subtle)]">
                {activeStep.cover}
              </div>
            )}

            {/* Step Description */}
            <div className="px-4 py-3.5 sam-font-sans text-[13px] leading-relaxed text-[var(--sam-text-secondary)]">
              {activeStep.description}
            </div>

            {/* Footer Controls */}
            <div className="flex items-center justify-between gap-3 border-t border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] px-4 py-2.5">
              {/* Step Indicator Bars */}
              <div className="flex items-center gap-1">
                {steps.map((s, idx) => (
                  <button
                    key={s.key ?? idx}
                    type="button"
                    aria-label={`Jump to step ${idx + 1}`}
                    onClick={() => goToStep(idx)}
                    className={cn(
                      "h-1.5 cursor-pointer rounded-[var(--sam-radius-xs)] transition-all duration-150",
                      idx === stepIndex
                        ? "w-5 bg-[var(--sam-accent)]"
                        : "w-2 bg-[var(--sam-border-control)] hover:bg-[var(--sam-border-control-hover)]"
                    )}
                  />
                ))}
              </div>

              {/* Navigation Buttons */}
              <div className="flex items-center gap-2">
                {stepIndex > 0 && (
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] px-2.5 text-xs font-medium text-[var(--sam-text-primary)] transition-colors hover:border-[var(--sam-border-control-hover)] hover:bg-[var(--sam-bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>{activeStep.prevButtonText ?? "Prev"}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[var(--sam-radius-sm)] border border-[var(--sam-accent)] bg-[var(--sam-accent)] px-3 text-xs font-medium text-white shadow-[var(--sam-shadow-sm)] transition-colors hover:bg-[var(--sam-accent-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]"
                >
                  <span>
                    {activeStep.nextButtonText ??
                      (isLastStep ? "Finish" : "Next")}
                  </span>
                  {!isLastStep && <ChevronRight className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
