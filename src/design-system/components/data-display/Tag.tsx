"use client";

import React, { useRef, useState, type MouseEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_SPRINGS, SAMARITAN_TRANSITIONS } from "../../tokens/motion";

export type TagColor =
  | "default"
  | "crimson"
  | "success"
  | "warning"
  | "error"
  | "info"
  | "alloy";

export type TagVariant = "filled" | "outlined" | "bracket" | "slash";

export interface TagProps {
  color?: TagColor;
  variant?: TagVariant;
  closable?: boolean;
  onClose?: (e: MouseEvent<HTMLButtonElement>) => void;
  icon?: ReactNode;
  children?: ReactNode;
  className?: string;
}

const FILLED_COLOR_CLASSES: Record<TagColor, string> = {
  default:
    "bg-[var(--sam-bg-control)] border-[var(--sam-border-control)] text-[var(--sam-text-secondary)]",
  crimson:
    "bg-[var(--sam-accent-soft)] border-[var(--sam-accent-border)] text-[var(--sam-accent-text)]",
  success:
    "bg-[var(--sam-success-soft)] border-[var(--sam-success-border)] text-[var(--sam-success)]",
  warning:
    "bg-[var(--sam-warning-soft)] border-[var(--sam-warning-border)] text-[var(--sam-warning)]",
  error:
    "bg-[var(--sam-error-soft)] border-[var(--sam-error-border)] text-[var(--sam-error)]",
  info: "bg-[var(--sam-info-soft)] border-[var(--sam-info-border)] text-[var(--sam-info)]",
  alloy:
    "bg-[var(--sam-bg-header)] border-[var(--sam-border-strong)] text-[var(--sam-text-primary)]",
};

const OUTLINED_COLOR_CLASSES: Record<TagColor, string> = {
  default:
    "bg-transparent border-[var(--sam-border-control)] text-[var(--sam-text-secondary)]",
  crimson:
    "bg-transparent border-[var(--sam-accent-border)] text-[var(--sam-accent-text)]",
  success:
    "bg-transparent border-[var(--sam-success-border)] text-[var(--sam-success)]",
  warning:
    "bg-transparent border-[var(--sam-warning-border)] text-[var(--sam-warning)]",
  error:
    "bg-transparent border-[var(--sam-error-border)] text-[var(--sam-error)]",
  info: "bg-transparent border-[var(--sam-info-border)] text-[var(--sam-info)]",
  alloy:
    "bg-transparent border-[var(--sam-border-strong)] text-[var(--sam-text-primary)]",
};

const ACCENT_GLYPH_COLOR: Record<TagColor, string> = {
  default: "text-[var(--sam-text-tertiary)]",
  crimson: "text-[var(--sam-accent-text)]",
  success: "text-[var(--sam-success)]",
  warning: "text-[var(--sam-warning)]",
  error: "text-[var(--sam-error)]",
  info: "text-[var(--sam-info)]",
  alloy: "text-[var(--sam-text-secondary)]",
};

export function Tag({
  color = "default",
  variant = "filled",
  closable = false,
  onClose,
  icon,
  children,
  className,
}: TagProps) {
  const [visible, setVisible] = useState(true);
  const closeEventRef = useRef<MouseEvent<HTMLButtonElement> | null>(null);

  const handleClose = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    samaritanAudio.play("click");
    closeEventRef.current = e;
    setVisible(false);
  };

  const variantClasses =
    variant === "outlined"
      ? cn("border", OUTLINED_COLOR_CLASSES[color])
      : variant === "bracket"
        ? cn(
            "border border-transparent bg-[var(--sam-bg-subtle)]/80 sam-font-telemetry uppercase tracking-[0.06em]",
            ACCENT_GLYPH_COLOR[color]
          )
        : variant === "slash"
          ? cn(
              "border bg-[var(--sam-bg-surface)] sam-font-telemetry uppercase tracking-[0.06em]",
              OUTLINED_COLOR_CLASSES[color]
            )
          : cn("border", FILLED_COLOR_CLASSES[color]);

  return (
    <AnimatePresence
      initial={false}
      onExitComplete={() => {
        if (closeEventRef.current) {
          const ev = closeEventRef.current;
          closeEventRef.current = null;
          onClose?.(ev);
        }
      }}
    >
      {visible && (
        <motion.span
          key="sam-tag"
          layout
          initial={{ opacity: 0, scale: 0.88 }}
          animate={{
            opacity: 1,
            scale: 1,
            transition: SAMARITAN_TRANSITIONS.aperture,
          }}
          exit={{
            opacity: 0,
            scale: 0.82,
            transition: SAMARITAN_TRANSITIONS.exit,
          }}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-[var(--sam-radius-xs)] px-2 py-0.5 text-[11px] font-medium leading-tight whitespace-nowrap will-change-transform",
            variantClasses,
            className
          )}
        >
          {variant === "bracket" && (
            <span
              aria-hidden="true"
              className="opacity-70 select-none font-bold"
            >
              [
            </span>
          )}
          {variant === "slash" && (
            <span
              aria-hidden="true"
              className={cn("select-none font-bold", ACCENT_GLYPH_COLOR[color])}
            >
              //
            </span>
          )}
          {icon && (
            <span className="inline-flex shrink-0 items-center justify-center [&>svg]:h-3 [&>svg]:w-3">
              {icon}
            </span>
          )}
          <span className="truncate">{children}</span>
          {variant === "bracket" && (
            <span
              aria-hidden="true"
              className="opacity-70 select-none font-bold"
            >
              ]
            </span>
          )}
          {closable && (
            <button
              type="button"
              aria-label="Remove tag"
              onClick={handleClose}
              className="ml-0.5 inline-flex h-3.5 w-3.5 shrink-0 cursor-pointer items-center justify-center rounded-[2px] opacity-70 transition-colors hover:bg-current/15 hover:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--sam-border-focus)]"
            >
              <X className="h-2.5 w-2.5" />
            </button>
          )}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

export interface CheckableTagProps {
  checked: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  icon?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function CheckableTag({
  checked,
  onChange,
  disabled = false,
  icon,
  children,
  className,
}: CheckableTagProps) {
  return (
    <motion.button
      type="button"
      role="checkbox"
      aria-checked={checked}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      transition={SAMARITAN_SPRINGS.tactile}
      onClick={() => {
        if (disabled) return;
        samaritanAudio.play("click");
        onChange?.(!checked);
      }}
      className={cn(
        "inline-flex select-none items-center gap-1.5 rounded-[var(--sam-radius-xs)] border px-2.5 py-1 text-[11px] font-medium leading-tight transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--sam-bg-canvas)]",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        checked
          ? "border-[var(--sam-accent)] bg-[var(--sam-accent)] text-white shadow-[var(--sam-shadow-sm)]"
          : "border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-secondary)] hover:border-[var(--sam-border-control-hover)] hover:text-[var(--sam-text-primary)]",
        className
      )}
    >
      {icon && (
        <span className="inline-flex shrink-0 items-center justify-center [&>svg]:h-3 [&>svg]:w-3">
          {icon}
        </span>
      )}
      <span>{children}</span>
    </motion.button>
  );
}
