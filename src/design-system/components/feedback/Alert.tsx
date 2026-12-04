"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, X, XOctagon } from "lucide-react";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_EASING, SAMARITAN_TRANSITIONS } from "../../tokens/motion";
import type { SemanticStatus } from "../../types";

export interface AlertProps {
  type?: SemanticStatus;
  message: React.ReactNode;
  description?: React.ReactNode;
  showIcon?: boolean;
  icon?: React.ReactNode;
  closable?: boolean;
  onClose?: () => void;
  action?: React.ReactNode;
  banner?: boolean;
  hazard?: boolean;
  className?: string;
}

const ALERT_STYLES: Record<
  SemanticStatus,
  {
    border: string;
    bg: string;
    bar: string;
    iconColor: string;
    Icon: typeof Info;
  }
> = {
  info: {
    border: "border-[var(--sam-info-border)]",
    bg: "bg-[var(--sam-info-soft)]",
    bar: "bg-[var(--sam-info)]",
    iconColor: "text-[var(--sam-info)]",
    Icon: Info,
  },
  success: {
    border: "border-[var(--sam-success-border)]",
    bg: "bg-[var(--sam-success-soft)]",
    bar: "bg-[var(--sam-success)]",
    iconColor: "text-[var(--sam-success)]",
    Icon: CheckCircle2,
  },
  warning: {
    border: "border-[var(--sam-warning-border)]",
    bg: "bg-[var(--sam-warning-soft)]",
    bar: "bg-[var(--sam-warning)]",
    iconColor: "text-[var(--sam-warning)]",
    Icon: AlertTriangle,
  },
  error: {
    border: "border-[var(--sam-error-border)]",
    bg: "bg-[var(--sam-error-soft)]",
    bar: "bg-[var(--sam-error)]",
    iconColor: "text-[var(--sam-error)]",
    Icon: XOctagon,
  },
};

export function Alert({
  type = "info",
  message,
  description,
  showIcon = true,
  icon,
  closable = false,
  onClose,
  action,
  banner = false,
  hazard = false,
  className,
}: AlertProps) {
  const [visible, setVisible] = useState(true);
  const pendingCloseRef = useRef(false);
  const style = ALERT_STYLES[type];
  const DefaultIcon = style.Icon;

  const handleClose = () => {
    samaritanAudio.play("click");
    pendingCloseRef.current = true;
    setVisible(false);
  };

  return (
    <AnimatePresence
      initial={false}
      onExitComplete={() => {
        if (pendingCloseRef.current) {
          pendingCloseRef.current = false;
          onClose?.();
        }
      }}
    >
      {visible && (
        <motion.div
          key="sam-alert"
          role="alert"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0, transition: SAMARITAN_TRANSITIONS.aperture }}
          exit={{
            opacity: 0,
            height: 0,
            marginTop: 0,
            marginBottom: 0,
            transition: {
              height: { duration: 0.2, ease: SAMARITAN_EASING.exit },
              marginTop: { duration: 0.2, ease: SAMARITAN_EASING.exit },
              marginBottom: { duration: 0.2, ease: SAMARITAN_EASING.exit },
              opacity: { duration: 0.15, ease: SAMARITAN_EASING.exit },
            },
          }}
          className={cn(
            "relative overflow-hidden flex items-stretch border",
            banner ? "border-x-0 rounded-none" : "rounded-[var(--sam-radius-md)]",
            style.border,
            style.bg,
            className
          )}
        >
          <div
            aria-hidden="true"
            className={cn(
              "shrink-0",
              hazard && type === "error"
                ? "w-2.5 sam-hazard-crimson border-r border-[var(--sam-error-border)]"
                : cn("w-[3px]", style.bar)
            )}
          />

          <div
            className={cn(
              "flex-1 flex items-start gap-3 px-3.5",
              description ? "py-3" : "py-2.5"
            )}
          >
            {showIcon && (
              <span className={cn("shrink-0 mt-0.5", style.iconColor)}>
                {icon ?? <DefaultIcon className="w-4 h-4" />}
              </span>
            )}

            <div className="flex-1 min-w-0">
              <div className="sam-font-display font-semibold text-xs sm:text-[13px] tracking-[0.06em] text-[var(--sam-text-primary)] leading-snug">
                {message}
              </div>
              {description && (
                <div className="mt-1 text-xs text-[var(--sam-text-secondary)] leading-relaxed">
                  {description}
                </div>
              )}
            </div>

            {action && <div className="shrink-0 self-center">{action}</div>}

            {closable && (
              <button
                type="button"
                aria-label="Close alert"
                onClick={handleClose}
                className="shrink-0 rounded-[var(--sam-radius-xs)] p-1 text-[var(--sam-text-tertiary)] hover:text-[var(--sam-text-primary)] hover:bg-[var(--sam-bg-hover)] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
