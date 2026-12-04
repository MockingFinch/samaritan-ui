"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SAMARITAN_TRANSITIONS } from "../../tokens/motion";
import type { ComponentSize, FieldStatus } from "../../types";

/** Unified height, padding, and font scale across all Data Entry controls */
export const CONTROL_SIZE: Record<
  ComponentSize,
  {
    height: string;
    minHeight: string;
    px: string;
    text: string;
    icon: string;
    tag: string;
  }
> = {
  sm: {
    height: "h-7",
    minHeight: "min-h-7",
    px: "px-2",
    text: "text-[12px]",
    icon: "h-3.5 w-3.5",
    tag: "h-5 text-[11px] px-1.5",
  },
  md: {
    height: "h-9",
    minHeight: "min-h-9",
    px: "px-3",
    text: "text-[13px]",
    icon: "h-4 w-4",
    tag: "h-6 text-[11px] px-2",
  },
  lg: {
    height: "h-11",
    minHeight: "min-h-11",
    px: "px-3.5",
    text: "text-[14px]",
    icon: "h-4 w-4",
    tag: "h-7 text-[12px] px-2.5",
  },
};

export function getStatusBorderClass(status?: FieldStatus): string {
  if (status === "error") {
    return "border-[var(--sam-error)] hover:border-[var(--sam-error)]";
  }
  if (status === "warning") {
    return "border-[var(--sam-warning)] hover:border-[var(--sam-warning)]";
  }
  return "border-[var(--sam-border-control)] hover:border-[var(--sam-border-control-hover)]";
}

/** Shared GPU-composited aperture popover animation preset with smooth symmetric exit */
export const APERTURE_POPOVER_MOTION = {
  initial: { opacity: 0, y: -6, scale: 0.96 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SAMARITAN_TRANSITIONS.aperture,
  },
  exit: {
    opacity: 0,
    y: -6,
    scale: 0.96,
    transition: SAMARITAN_TRANSITIONS.exit,
  },
} as const;

/** Controlled + Uncontrolled state hook */
export function useControllableState<T>(
  controlledValue: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void
): [T, (next: T | ((prev: T) => T)) => void] {
  const [uncontrolled, setUncontrolled] = useState<T>(defaultValue);
  const isControlled = controlledValue !== undefined;
  const current = isControlled ? controlledValue : uncontrolled;
  const currentRef = useRef(current);
  currentRef.current = current;

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === "function"
          ? (next as (prev: T) => T)(currentRef.current)
          : next;
      if (!isControlled) {
        setUncontrolled(resolved);
      }
      onChange?.(resolved);
    },
    [isControlled, onChange]
  );

  return [current, setValue];
}

/** Dismiss popovers on outside pointer click or Escape key */
export function useDismiss(
  open: boolean,
  ref: React.RefObject<HTMLElement | null>,
  onClose: () => void,
  extraRef?: React.RefObject<HTMLElement | null>
) {
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (ref.current?.contains(target)) return;
      if (extraRef?.current?.contains(target)) return;
      onClose();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, ref, extraRef, onClose]);
}
