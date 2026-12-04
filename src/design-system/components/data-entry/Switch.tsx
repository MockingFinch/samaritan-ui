"use client";

import React, { forwardRef } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_SPRINGS } from "../../tokens/motion";
import { useControllableState } from "./_shared";

export interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  size?: "sm" | "md";
  checkedChildren?: React.ReactNode;
  unCheckedChildren?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  id?: string;
  "aria-label"?: string;
}

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  function Switch(
    {
      checked: controlledChecked,
      defaultChecked = false,
      onChange,
      size = "md",
      checkedChildren,
      unCheckedChildren,
      loading = false,
      disabled = false,
      className,
      id,
      "aria-label": ariaLabel,
    },
    ref
  ) {
    const [checked, setChecked] = useControllableState<boolean>(
      controlledChecked,
      defaultChecked,
      onChange
    );

    const isBlocked = disabled || loading;

    const handleToggle = () => {
      if (isBlocked) return;
      samaritanAudio.play("click");
      setChecked((prev) => !prev);
    };

    const isSm = size === "sm";
    const hasLabels =
      checkedChildren !== undefined || unCheckedChildren !== undefined;

    return (
      <button
        ref={ref}
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel}
        aria-busy={loading || undefined}
        disabled={isBlocked}
        onClick={handleToggle}
        className={cn(
          "relative inline-flex shrink-0 select-none items-center rounded-[var(--sam-radius-sm)] border transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sam-accent)]",
          isSm ? "h-5 min-w-[36px]" : "h-6 min-w-[46px]",
          checked
            ? "border-[var(--sam-accent)] bg-[var(--sam-accent)]"
            : "border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] hover:border-[var(--sam-border-control-hover)]",
          isBlocked ? "cursor-not-allowed opacity-55" : "cursor-pointer",
          className
        )}
      >
        {/* Inner telemetry label track */}
        <span
          className={cn(
            "sam-font-mono flex w-full items-center whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.06em] transition-all duration-150",
            hasLabels
              ? checked
                ? isSm
                  ? "justify-start pl-1.5 pr-5 text-white"
                  : "justify-start pl-2 pr-6 text-white"
                : isSm
                ? "justify-end pl-5 pr-1.5 text-[var(--sam-text-secondary)]"
                : "justify-end pl-6 pr-2 text-[var(--sam-text-secondary)]"
              : "pointer-events-none"
          )}
        >
          {checked ? checkedChildren : unCheckedChildren}
        </span>

        {/* Machined rectangular metallic shuttle gliding inside recessed track */}
        <span
          className={cn(
            "pointer-events-none absolute inset-[2px] flex items-center",
            checked ? "justify-end" : "justify-start"
          )}
        >
          <motion.span
            layout="position"
            transition={SAMARITAN_SPRINGS.tactile}
            className={cn(
              "flex items-center justify-center rounded-[var(--sam-radius-xs)] border shadow-[var(--sam-shadow-sm)]",
              isSm ? "h-3.5 w-3.5" : "h-[18px] w-[18px]",
              checked
                ? "border-white/80 bg-white text-[var(--sam-accent)]"
                : "border-[var(--sam-border-control-hover)] bg-[var(--sam-text-primary)]/90 text-[var(--sam-text-inverse)]"
            )}
          >
            {loading ? (
              <Loader2
                className={cn(
                  "animate-sam-spin",
                  isSm ? "h-2.5 w-2.5" : "h-3 w-3"
                )}
              />
            ) : (
              /* Precision vertical machined grip notch */
              <span
                className={cn(
                  "block w-[1.5px]",
                  isSm ? "h-2" : "h-2.5",
                  checked
                    ? "bg-[var(--sam-accent)]/70"
                    : "bg-[var(--sam-border-strong)]"
                )}
              />
            )}
          </motion.span>
        </span>
      </button>
    );
  }
);
