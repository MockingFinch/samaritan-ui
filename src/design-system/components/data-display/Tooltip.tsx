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
import { cn } from "../../lib/cn";
import { SAMARITAN_TRANSITIONS } from "../../tokens/motion";
import type { Placement } from "../../types";

export interface TooltipProps {
  title: ReactNode;
  placement?: Placement;
  delayMs?: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}

interface FloatingCoords {
  top: number;
  left: number;
}

const GAP = 8;

const MOTION_OFFSET: Record<Placement, { x: number; y: number }> = {
  top: { x: 0, y: 4 },
  bottom: { x: 0, y: -4 },
  left: { x: 4, y: 0 },
  right: { x: -4, y: 0 },
};

const CARET_CLASS: Record<Placement, string> = {
  top: "left-1/2 -bottom-[4px] -translate-x-1/2 rotate-45 border-r border-b",
  bottom: "left-1/2 -top-[4px] -translate-x-1/2 rotate-45 border-l border-t",
  left: "top-1/2 -right-[4px] -translate-y-1/2 rotate-45 border-r border-t",
  right: "top-1/2 -left-[4px] -translate-y-1/2 rotate-45 border-l border-b",
};

function computeCoords(
  triggerRect: DOMRect,
  tipRect: DOMRect,
  placement: Placement
): FloatingCoords {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const pad = 8;

  let top = 0;
  let left = 0;

  switch (placement) {
    case "top":
      top = triggerRect.top - tipRect.height - GAP;
      left = triggerRect.left + (triggerRect.width - tipRect.width) / 2;
      break;
    case "bottom":
      top = triggerRect.bottom + GAP;
      left = triggerRect.left + (triggerRect.width - tipRect.width) / 2;
      break;
    case "left":
      top = triggerRect.top + (triggerRect.height - tipRect.height) / 2;
      left = triggerRect.left - tipRect.width - GAP;
      break;
    case "right":
      top = triggerRect.top + (triggerRect.height - tipRect.height) / 2;
      left = triggerRect.right + GAP;
      break;
  }

  return {
    top: Math.max(pad, Math.min(top, vh - tipRect.height - pad)),
    left: Math.max(pad, Math.min(left, vw - tipRect.width - pad)),
  };
}

export function Tooltip({
  title,
  placement = "top",
  delayMs = 90,
  open: controlledOpen,
  onOpenChange,
  disabled = false,
  children,
  className,
}: TooltipProps) {
  const [mounted, setMounted] = useState(false);
  const [internalOpen, setInternalOpen] = useState(false);
  const [coords, setCoords] = useState<FloatingCoords | null>(null);
  const triggerRef = useRef<HTMLSpanElement | null>(null);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const tooltipId = useId();

  const isOpen =
    !disabled &&
    title !== null &&
    title !== undefined &&
    title !== "" &&
    (controlledOpen !== undefined ? controlledOpen : internalOpen);

  useEffect(() => {
    setMounted(true);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const setOpenState = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) {
        setInternalOpen(next);
      }
      onOpenChange?.(next);
    },
    [controlledOpen, onOpenChange]
  );

  const scheduleOpen = () => {
    if (disabled) return;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    if (delayMs <= 0) {
      setOpenState(true);
    } else {
      timerRef.current = window.setTimeout(() => {
        setOpenState(true);
      }, delayMs);
    }
  };

  const closeImmediately = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setOpenState(false);
  }, [setOpenState]);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current || !tipRef.current) return;
    const triggerRect = triggerRef.current.getBoundingClientRect();
    const tipRect = tipRef.current.getBoundingClientRect();
    setCoords(computeCoords(triggerRect, tipRect, placement));
  }, [placement]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePosition();
  }, [isOpen, title, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeImmediately();
    };

    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, updatePosition, closeImmediately]);

  const offset = MOTION_OFFSET[placement];

  return (
    <>
      <span
        ref={triggerRef}
        aria-describedby={isOpen ? tooltipId : undefined}
        onMouseEnter={scheduleOpen}
        onMouseLeave={closeImmediately}
        onFocus={scheduleOpen}
        onBlur={closeImmediately}
        className="inline-flex align-middle"
      >
        {children}
      </span>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <div
                key="sam-tooltip"
                ref={tipRef}
                style={
                  coords
                    ? { top: coords.top, left: coords.left }
                    : { top: -9999, left: -9999, visibility: "hidden" }
                }
                className="pointer-events-none fixed z-50"
              >
                <motion.div
                  id={tooltipId}
                  role="tooltip"
                  initial={{ opacity: 0, x: offset.x, y: offset.y, scale: 0.95 }}
                  animate={{
                    opacity: 1,
                    x: 0,
                    y: 0,
                    scale: 1,
                    transition: SAMARITAN_TRANSITIONS.micro,
                  }}
                  exit={{
                    opacity: 0,
                    x: offset.x,
                    y: offset.y,
                    scale: 0.95,
                    transition: SAMARITAN_TRANSITIONS.exit,
                  }}
                  className={cn(
                    "relative max-w-xs rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-inverse)] px-2.5 py-1.5 sam-font-sans text-[11px] font-medium leading-snug text-[var(--sam-text-inverse)] shadow-[var(--sam-shadow-md)] will-change-transform",
                    className
                  )}
                >
                  {title}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute h-1.5 w-1.5 border-[var(--sam-border-strong)] bg-[var(--sam-bg-inverse)]",
                      CARET_CLASS[placement]
                    )}
                  />
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
