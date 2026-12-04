"use client";

import React, { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_TRANSITIONS } from "../../tokens/motion";
import type { Placement } from "../../types";

export interface DrawerProps {
  open: boolean;
  onClose?: () => void;
  title?: React.ReactNode;
  code?: string;
  extra?: React.ReactNode;
  footer?: React.ReactNode;
  placement?: Placement;
  size?: number | string;
  maskClosable?: boolean;
  closable?: boolean;
  children?: React.ReactNode;
  className?: string;
}

const SLIDE_OFFSET: Record<Placement, { x?: string; y?: string }> = {
  right: { x: "100%" },
  left: { x: "-100%" },
  top: { y: "-100%" },
  bottom: { y: "100%" },
};

const POSITION_CLASS: Record<Placement, string> = {
  right: "inset-y-0 right-0 border-l rounded-l-[var(--sam-radius-lg)]",
  left: "inset-y-0 left-0 border-r rounded-r-[var(--sam-radius-lg)]",
  top: "inset-x-0 top-0 border-b rounded-b-[var(--sam-radius-lg)]",
  bottom: "inset-x-0 bottom-0 border-t rounded-t-[var(--sam-radius-lg)]",
};

export function Drawer({
  open,
  onClose,
  title,
  code,
  extra,
  footer,
  placement = "right",
  size = 440,
  maskClosable = true,
  closable = true,
  children,
  className,
}: DrawerProps) {
  const [mounted, setMounted] = useState(false);
  const titleId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    samaritanAudio.play("aperture");
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && closable) {
        e.preventDefault();
        onClose?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, closable, onClose]);

  if (!mounted) return null;

  const isHorizontal = placement === "left" || placement === "right";
  const resolvedDim = typeof size === "number" ? `${size}px` : size;
  const panelStyle: React.CSSProperties = isHorizontal
    ? { width: resolvedDim, maxWidth: "100vw" }
    : { height: resolvedDim, maxHeight: "90vh" };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div key="sam-drawer" className="fixed inset-0 z-50">
          {/* Backdrop Veil */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: SAMARITAN_TRANSITIONS.surface }}
            exit={{ opacity: 0, transition: SAMARITAN_TRANSITIONS.exitSurface }}
            onClick={() => {
              if (maskClosable && closable) onClose?.();
            }}
            className="fixed inset-0 bg-[var(--sam-bg-overlay)] backdrop-blur-[2px]"
          />

          {/* Pure GPU translate3d Slide Panel */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            initial={SLIDE_OFFSET[placement]}
            animate={{ x: 0, y: 0, transition: SAMARITAN_TRANSITIONS.drawer }}
            exit={{
              ...SLIDE_OFFSET[placement],
              transition: SAMARITAN_TRANSITIONS.exitDrawer,
            }}
            style={panelStyle}
            className={cn(
              "fixed z-10 flex flex-col overflow-hidden border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] text-[var(--sam-text-primary)] shadow-[var(--sam-shadow-lg)] will-change-transform",
              POSITION_CLASS[placement],
              className
            )}
          >
            {/* Accent edge rail */}
            <div
              aria-hidden="true"
              className={cn(
                "absolute bg-[var(--sam-accent)]",
                placement === "right" && "left-0 top-0 bottom-0 w-[2px]",
                placement === "left" && "right-0 top-0 bottom-0 w-[2px]",
                placement === "top" && "bottom-0 left-0 right-0 h-[2px]",
                placement === "bottom" && "top-0 left-0 right-0 h-[2px]"
              )}
            />

            {/* Header */}
            {(title || extra || closable) && (
              <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-[var(--sam-bg-header)] border-b border-[var(--sam-border)] shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  {closable && (
                    <button
                      type="button"
                      aria-label="Close drawer"
                      onClick={() => {
                        samaritanAudio.play("click");
                        onClose?.();
                      }}
                      className="rounded-[var(--sam-radius-xs)] p-1 -ml-1 text-[var(--sam-text-secondary)] hover:text-[var(--sam-text-primary)] hover:bg-[var(--sam-bg-hover)] transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  {title && (
                    <h2
                      id={titleId}
                      className="sam-font-display text-xs sm:text-[13px] font-semibold uppercase tracking-[0.11em] text-[var(--sam-text-primary)] truncate"
                    >
                      {title}
                    </h2>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {code && (
                    <span className="sam-font-telemetry rounded-[var(--sam-radius-xs)] text-[10px] tracking-[0.1em] uppercase px-1.5 py-0.5 border border-[var(--sam-border-strong)] bg-[var(--sam-bg-surface)] text-[var(--sam-text-secondary)]">
                      {code}
                    </span>
                  )}
                  {extra}
                </div>
              </div>
            )}

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 text-sm leading-relaxed">
              {children}
            </div>

            {/* Optional Sticky Footer */}
            {footer && (
              <div className="shrink-0 flex items-center justify-end gap-2 px-5 py-3.5 bg-[var(--sam-bg-subtle)] border-t border-[var(--sam-border)]">
                {footer}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
