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
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_TRANSITIONS } from "../../tokens/motion";
import type { Placement } from "../../types";

export interface PopoverProps {
  title?: ReactNode;
  content?: ReactNode;
  trigger?: "hover" | "click";
  placement?: Placement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
  overlayClassName?: string;
}

interface FloatingCoords {
  top: number;
  left: number;
}

const GAP = 10;

const MOTION_OFFSET: Record<Placement, { x: number; y: number }> = {
  top: { x: 0, y: 6 },
  bottom: { x: 0, y: -6 },
  left: { x: 6, y: 0 },
  right: { x: -6, y: 0 },
};

function computeCoords(
  triggerRect: DOMRect,
  panelRect: DOMRect,
  placement: Placement
): FloatingCoords {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const pad = 10;

  let top = 0;
  let left = 0;

  switch (placement) {
    case "top":
      top = triggerRect.top - panelRect.height - GAP;
      left = triggerRect.left + (triggerRect.width - panelRect.width) / 2;
      break;
    case "bottom":
      top = triggerRect.bottom + GAP;
      left = triggerRect.left + (triggerRect.width - panelRect.width) / 2;
      break;
    case "left":
      top = triggerRect.top + (triggerRect.height - panelRect.height) / 2;
      left = triggerRect.left - panelRect.width - GAP;
      break;
    case "right":
      top = triggerRect.top + (triggerRect.height - panelRect.height) / 2;
      left = triggerRect.right + GAP;
      break;
  }

  return {
    top: Math.max(pad, Math.min(top, vh - panelRect.height - pad)),
    left: Math.max(pad, Math.min(left, vw - panelRect.width - pad)),
  };
}

export function Popover({
  title,
  content,
  trigger = "click",
  placement = "top",
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  children,
  className,
  overlayClassName,
}: PopoverProps) {
  const [mounted, setMounted] = useState(false);
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [coords, setCoords] = useState<FloatingCoords | null>(null);
  const triggerRef = useRef<HTMLSpanElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);
  const panelId = useId();
  const titleId = useId();

  const isOpen =
    !disabled &&
    (controlledOpen !== undefined ? controlledOpen : internalOpen);

  useEffect(() => {
    setMounted(true);
    return () => {
      if (hoverCloseTimerRef.current !== null) {
        window.clearTimeout(hoverCloseTimerRef.current);
      }
    };
  }, []);

  const setOpenState = useCallback(
    (next: boolean) => {
      if (disabled && next) return;
      if (next && !isOpen) {
        samaritanAudio.play("click");
      }
      if (controlledOpen === undefined) {
        setInternalOpen(next);
      }
      onOpenChange?.(next);
    },
    [controlledOpen, disabled, isOpen, onOpenChange]
  );

  const cancelHoverClose = () => {
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  const scheduleHoverClose = () => {
    cancelHoverClose();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setOpenState(false);
    }, 130);
  };

  const updatePosition = useCallback(() => {
    if (!triggerRef.current || !panelRef.current) return;
    const triggerRect = triggerRef.current.getBoundingClientRect();
    const panelRect = panelRef.current.getBoundingClientRect();
    setCoords(computeCoords(triggerRect, panelRect, placement));
  }, [placement]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePosition();
  }, [isOpen, title, content, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (
        triggerRef.current?.contains(target) ||
        panelRef.current?.contains(target)
      ) {
        return;
      }
      setOpenState(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpenState(false);
      }
    };

    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, updatePosition, setOpenState]);

  const offset = MOTION_OFFSET[placement];

  return (
    <>
      <span
        ref={triggerRef}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={
          trigger === "click"
            ? () => setOpenState(!isOpen)
            : undefined
        }
        onMouseEnter={
          trigger === "hover"
            ? () => {
                cancelHoverClose();
                setOpenState(true);
              }
            : undefined
        }
        onMouseLeave={
          trigger === "hover" ? scheduleHoverClose : undefined
        }
        className={cn("inline-flex align-middle", className)}
      >
        {children}
      </span>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <div
                key="sam-popover"
                ref={panelRef}
                onMouseEnter={
                  trigger === "hover" ? cancelHoverClose : undefined
                }
                onMouseLeave={
                  trigger === "hover" ? scheduleHoverClose : undefined
                }
                style={
                  coords
                    ? { top: coords.top, left: coords.left }
                    : { top: -9999, left: -9999, visibility: "hidden" }
                }
                className="fixed z-50"
              >
                <motion.div
                  id={panelId}
                  role="dialog"
                  aria-labelledby={title ? titleId : undefined}
                  initial={{
                    opacity: 0,
                    x: offset.x,
                    y: offset.y,
                    scale: 0.95,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                    y: 0,
                    scale: 1,
                    transition: SAMARITAN_TRANSITIONS.aperture,
                  }}
                  exit={{
                    opacity: 0,
                    x: offset.x,
                    y: offset.y,
                    scale: 0.95,
                    transition: SAMARITAN_TRANSITIONS.exit,
                  }}
                  className={cn(
                    "min-w-[200px] max-w-sm overflow-hidden rounded-[var(--sam-radius-md)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] text-[var(--sam-text-primary)] shadow-[var(--sam-shadow-md)] will-change-transform",
                    overlayClassName
                  )}
                >
                  <div
                    aria-hidden="true"
                    className="h-[2px] w-full bg-[var(--sam-accent)]"
                  />
                  {title !== undefined && (
                    <div
                      id={titleId}
                      className="border-b border-[var(--sam-border)] bg-[var(--sam-bg-header)] px-3.5 py-2 sam-font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-primary)]"
                    >
                      {title}
                    </div>
                  )}
                  {content !== undefined && (
                    <div className="px-3.5 py-3 sam-font-sans text-xs leading-relaxed text-[var(--sam-text-secondary)]">
                      {content}
                    </div>
                  )}
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
