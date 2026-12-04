"use client";

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_EASING, SAMARITAN_SPRINGS } from "../../tokens/motion";

export interface CarouselRef {
  next: () => void;
  prev: () => void;
  goTo: (slideIndex: number) => void;
}

export interface CarouselProps {
  children?: ReactNode;
  autoplay?: boolean;
  autoplaySpeed?: number;
  arrows?: boolean;
  dots?: boolean;
  dotPosition?: "bottom" | "top";
  initialSlide?: number;
  pauseOnHover?: boolean;
  beforeChange?: (current: number, next: number) => void;
  afterChange?: (current: number) => void;
  className?: string;
}

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? "100%" : "-100%",
    opacity: 0.4,
  }),
  center: {
    x: "0%",
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? "-100%" : "100%",
    opacity: 0.4,
  }),
};

export const Carousel = forwardRef<CarouselRef, CarouselProps>(
  function Carousel(
    {
      children,
      autoplay = false,
      autoplaySpeed = 4000,
      arrows = true,
      dots = true,
      dotPosition = "bottom",
      initialSlide = 0,
      pauseOnHover = true,
      beforeChange,
      afterChange,
      className,
    },
    ref
  ) {
    const slides = useMemo(
      () => React.Children.toArray(children).filter(Boolean),
      [children]
    );
    const total = slides.length;

    const clampedInitial =
      total > 0 ? Math.max(0, Math.min(initialSlide, total - 1)) : 0;

    const [[current, direction], setSlideState] = useState<[number, number]>([
      clampedInitial,
      1,
    ]);
    const [hovered, setHovered] = useState(false);

    // Keep index in bounds if children count shrinks
    const safeIndex = total > 0 ? current % total : 0;

    const navigateTo = useCallback(
      (targetIdx: number, explicitDir?: 1 | -1, silent = false) => {
        if (total <= 1) return;
        const normalized = ((targetIdx % total) + total) % total;
        if (normalized === safeIndex) return;
        const dir = explicitDir ?? (normalized > safeIndex ? 1 : -1);
        beforeChange?.(safeIndex, normalized);
        if (!silent) {
          samaritanAudio.play("click");
        }
        setSlideState([normalized, dir]);
        afterChange?.(normalized);
      },
      [total, safeIndex, beforeChange, afterChange]
    );

    const next = useCallback(
      (silent = false) => navigateTo(safeIndex + 1, 1, silent),
      [navigateTo, safeIndex]
    );

    const prev = useCallback(
      () => navigateTo(safeIndex - 1, -1),
      [navigateTo, safeIndex]
    );

    useImperativeHandle(
      ref,
      () => ({
        next: () => next(false),
        prev,
        goTo: (idx: number) => navigateTo(idx),
      }),
      [next, prev, navigateTo]
    );

    const isAutoplayActive = autoplay && total > 1 && !(pauseOnHover && hovered);

    useEffect(() => {
      if (!isAutoplayActive) return;
      const interval = window.setInterval(() => {
        next(true);
      }, Math.max(800, autoplaySpeed));
      return () => window.clearInterval(interval);
    }, [isAutoplayActive, autoplaySpeed, next]);

    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      }
    };

    if (total === 0) {
      return null;
    }

    const dotsBar = dots && total > 1 && (
      <div
        role="tablist"
        aria-label="Carousel slides"
        className={cn(
          "flex items-center justify-between gap-3 bg-[var(--sam-bg-header)]/80 px-3.5 py-2",
          dotPosition === "top"
            ? "border-b border-[var(--sam-border)]"
            : "border-t border-[var(--sam-border)]"
        )}
      >
        <div className="flex flex-1 items-center gap-1.5">
          {slides.map((_, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={`dot-${idx}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Go to slide ${idx + 1} of ${total}`}
                onClick={() => navigateTo(idx)}
                className={cn(
                  "relative h-1.5 cursor-pointer overflow-hidden rounded-[var(--sam-radius-xs)] transition-[width,background-color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]",
                  isActive
                    ? "w-8 bg-[var(--sam-border-strong)]"
                    : "w-3.5 bg-[var(--sam-border-control)] hover:bg-[var(--sam-border-control-hover)]"
                )}
              >
                {isActive &&
                  (isAutoplayActive ? (
                    <motion.span
                      key={`progress-${safeIndex}`}
                      aria-hidden="true"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: Math.max(0.8, autoplaySpeed / 1000),
                        ease: "linear",
                      }}
                      style={{ transformOrigin: "left" }}
                      className="absolute inset-0 bg-[var(--sam-accent)] will-change-transform"
                    />
                  ) : (
                    <motion.span
                      aria-hidden="true"
                      initial={{ scaleX: 0.4 }}
                      animate={{ scaleX: 1 }}
                      transition={SAMARITAN_SPRINGS.indicator}
                      style={{ transformOrigin: "left" }}
                      className="absolute inset-0 bg-[var(--sam-accent)] will-change-transform"
                    />
                  ))}
              </button>
            );
          })}
        </div>

        <span className="shrink-0 sam-font-telemetry text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]">
          {String(safeIndex + 1).padStart(2, "0")} /{" "}
          {String(total).padStart(2, "0")}
        </span>
      </div>
    );

    return (
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Content carousel"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={cn(
          "group relative flex w-full flex-col overflow-hidden rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]",
          className
        )}
      >
        {dotPosition === "top" && dotsBar}

        {/* Viewport Stage */}
        <div className="relative w-full overflow-hidden">
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.div
              key={safeIndex}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.2, ease: SAMARITAN_EASING.fluid }}
              className="w-full will-change-transform"
            >
              {slides[safeIndex]}
            </motion.div>
          </AnimatePresence>

          {/* Navigation Arrows */}
          {arrows && total > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous slide"
                onClick={prev}
                className="absolute left-2.5 top-1/2 z-10 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)]/92 text-[var(--sam-text-primary)] shadow-[var(--sam-shadow-sm)] backdrop-blur-xs transition-colors hover:border-[var(--sam-accent-text)] hover:text-[var(--sam-accent-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => next(false)}
                className="absolute right-2.5 top-1/2 z-10 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)]/92 text-[var(--sam-text-primary)] shadow-[var(--sam-shadow-sm)] backdrop-blur-xs transition-colors hover:border-[var(--sam-accent-text)] hover:text-[var(--sam-accent-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        {dotPosition === "bottom" && dotsBar}
      </div>
    );
  }
);
