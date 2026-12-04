"use client";

import React, { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_EASING, SAMARITAN_TRANSITIONS } from "../../tokens/motion";
import { Button } from "../general/Button";

export interface ModalProps {
  open: boolean;
  onCancel?: () => void;
  onOk?: () => void;
  title?: React.ReactNode;
  code?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode | null;
  okText?: string;
  cancelText?: string;
  okDanger?: boolean;
  confirmLoading?: boolean;
  width?: number | string;
  centered?: boolean;
  maskClosable?: boolean;
  closable?: boolean;
  className?: string;
}

export function Modal({
  open,
  onCancel,
  onOk,
  title,
  code,
  children,
  footer,
  okText = "Confirm",
  cancelText = "Cancel",
  okDanger = false,
  confirmLoading = false,
  width = 520,
  centered = true,
  maskClosable = true,
  closable = true,
  className,
}: ModalProps) {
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
        onCancel?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, closable, onCancel]);

  if (!mounted) return null;

  const dialogWidth = typeof width === "number" ? `${width}px` : width;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          key="sam-modal"
          className={cn(
            "fixed inset-0 z-50 flex justify-center p-4 sm:p-6 overflow-y-auto",
            centered ? "items-center" : "items-start pt-16 sm:pt-24"
          )}
        >
          {/* Backdrop Scrim */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: SAMARITAN_TRANSITIONS.surface }}
            exit={{ opacity: 0, transition: SAMARITAN_TRANSITIONS.exitSurface }}
            onClick={() => {
              if (maskClosable && closable) onCancel?.();
            }}
            className="fixed inset-0 bg-[var(--sam-bg-overlay)] backdrop-blur-[2px]"
          />

          {/* Aperture Dialog Panel */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              transition: SAMARITAN_TRANSITIONS.surface,
            }}
            exit={{
              opacity: 0,
              scale: 0.95,
              y: 10,
              transition: SAMARITAN_TRANSITIONS.exitSurface,
            }}
            style={{ width: dialogWidth, maxWidth: "100%" }}
            className={cn(
              "relative z-10 flex flex-col overflow-hidden rounded-[var(--sam-radius-lg)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] text-[var(--sam-text-primary)] shadow-[var(--sam-shadow-lg)] will-change-transform",
              className
            )}
          >
            {/* Top Crimson Precision Beam */}
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              animate={{
                scaleX: 1,
                transition: { duration: 0.18, ease: SAMARITAN_EASING.fluid },
              }}
              exit={{
                scaleX: 0,
                transition: { duration: 0.15, ease: SAMARITAN_EASING.exit },
              }}
              style={{ transformOrigin: "center" }}
              className="h-[2px] w-full bg-[var(--sam-accent)]"
            />

            {/* Institutional Alloy Header */}
            {(title || closable) && (
              <div className="flex items-center justify-between gap-3 px-4 py-3 bg-[var(--sam-bg-header)] border-b border-[var(--sam-border)]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <svg
                    width="9"
                    height="8"
                    viewBox="0 0 10 9"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <polygon points="5,0 10,9 0,9" fill="var(--sam-accent)" />
                  </svg>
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
                  {closable && (
                    <button
                      type="button"
                      aria-label="Close modal"
                      onClick={() => {
                        samaritanAudio.play("click");
                        onCancel?.();
                      }}
                      className="rounded-[var(--sam-radius-xs)] p-1 text-[var(--sam-text-secondary)] hover:text-[var(--sam-text-primary)] hover:bg-[var(--sam-bg-hover)] transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Dialog Content */}
            <div className="px-5 py-4 text-sm text-[var(--sam-text-primary)] leading-relaxed">
              {children}
            </div>

            {/* Footer */}
            {footer !== null && (
              <div className="flex items-center justify-end gap-2 px-5 py-3 bg-[var(--sam-bg-subtle)] border-t border-[var(--sam-border)]">
                {footer !== undefined ? (
                  footer
                ) : (
                  <>
                    <Button
                      variant="default"
                      size="sm"
                      disabled={confirmLoading}
                      onClick={onCancel}
                    >
                      {cancelText}
                    </Button>
                    <Button
                      variant="primary"
                      danger={okDanger}
                      size="sm"
                      loading={confirmLoading}
                      onClick={onOk}
                    >
                      {okText}
                    </Button>
                  </>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
