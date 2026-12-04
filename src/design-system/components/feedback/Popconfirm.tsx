"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_TRANSITIONS } from "../../tokens/motion";
import type { Placement } from "../../types";
import { FloatingPortal } from "../data-entry/_portal";
import { Button } from "../general/Button";

export interface PopconfirmProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  okText?: string;
  cancelText?: string;
  okDanger?: boolean;
  placement?: Placement;
  disabled?: boolean;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
  children: React.ReactNode;
  className?: string;
}

export function Popconfirm({
  title,
  description,
  okText = "Confirm",
  cancelText = "Cancel",
  okDanger = true,
  placement = "top",
  disabled = false,
  onConfirm,
  onCancel,
  children,
  className,
}: PopconfirmProps) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDocDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (containerRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleConfirm = async () => {
    if (!onConfirm) {
      setOpen(false);
      return;
    }
    try {
      setConfirming(true);
      await onConfirm();
      setOpen(false);
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div ref={containerRef} className={cn("relative inline-flex", className)}>
      <span
        onClick={() => {
          if (disabled) return;
          samaritanAudio.play("click");
          setOpen((o) => !o);
        }}
        className="inline-flex"
      >
        {children}
      </span>

      <FloatingPortal
        open={open}
        anchorRef={containerRef}
        panelRef={panelRef}
        placement={placement}
        gap={8}
      >
        <motion.div
          role="dialog"
          aria-modal="false"
          initial={{ opacity: 0, scale: 0.95, y: placement === "top" ? 6 : -6 }}
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
            transition: SAMARITAN_TRANSITIONS.aperture,
          }}
          exit={{
            opacity: 0,
            scale: 0.95,
            y: placement === "top" ? 6 : -6,
            transition: SAMARITAN_TRANSITIONS.exit,
          }}
          className="w-68 overflow-hidden rounded-[var(--sam-radius-md)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] text-[var(--sam-text-primary)] shadow-[var(--sam-shadow-lg)]"
        >
            <div className="h-[2px] w-full bg-[var(--sam-warning)]" />
            <div className="p-3.5 space-y-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[var(--sam-warning)]" />
                <div className="min-w-0 flex-1">
                  <div className="sam-font-display text-xs font-semibold tracking-[0.06em] text-[var(--sam-text-primary)]">
                    {title}
                  </div>
                  {description && (
                    <div className="mt-1 text-xs text-[var(--sam-text-secondary)] leading-relaxed">
                      {description}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-end gap-1.5">
                <Button
                  variant="default"
                  size="sm"
                  disabled={confirming}
                  onClick={() => {
                    setOpen(false);
                    onCancel?.();
                  }}
                >
                  {cancelText}
                </Button>
                <Button
                  variant="primary"
                  danger={okDanger}
                  size="sm"
                  loading={confirming}
                  onClick={handleConfirm}
                >
                  {okText}
                </Button>
              </div>
            </div>
        </motion.div>
      </FloatingPortal>
    </div>
  );
}
