"use client";

import React, {
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { motion } from "framer-motion";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_SPRINGS } from "../../tokens/motion";
import type { ComponentSize } from "../../types";

export interface SegmentedOption<T extends string | number = string> {
  label: ReactNode;
  value: T;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SegmentedProps<T extends string | number = string> {
  options: Array<T | SegmentedOption<T>>;
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
  size?: ComponentSize;
  block?: boolean;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

const OPTION_SIZE_CLASSES: Record<ComponentSize, string> = {
  sm: "h-6 px-2.5 text-[11px] gap-1.5",
  md: "h-8 px-3.5 text-xs gap-1.5",
  lg: "h-10 px-4 text-[13px] gap-2",
};

function normalizeOption<T extends string | number>(
  opt: T | SegmentedOption<T>
): SegmentedOption<T> {
  if (typeof opt === "object" && opt !== null && "value" in opt) {
    return opt;
  }
  return { label: String(opt), value: opt };
}

export function Segmented<T extends string | number = string>({
  options,
  value: controlledValue,
  defaultValue,
  onChange,
  size: propSize,
  block = false,
  disabled = false,
  className,
  "aria-label": ariaLabel = "Segmented control",
}: SegmentedProps<T>) {
  const { size: configSize } = useSamaritanConfig();
  const size = propSize ?? configSize;
  const instanceId = useId();
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const normalizedOptions = useMemo(
    () => options.map(normalizeOption),
    [options]
  );

  const fallbackInitial = useMemo<T | undefined>(() => {
    if (defaultValue !== undefined) return defaultValue;
    return normalizedOptions.find((o) => !o.disabled)?.value ?? normalizedOptions[0]?.value;
  }, [defaultValue, normalizedOptions]);

  const [internalValue, setInternalValue] = useState<T | undefined>(
    fallbackInitial
  );

  const currentValue =
    controlledValue !== undefined ? controlledValue : internalValue;

  const selectValue = (nextVal: T, isItemDisabled?: boolean) => {
    if (disabled || isItemDisabled || nextVal === currentValue) return;
    samaritanAudio.play("click");
    if (controlledValue === undefined) {
      setInternalValue(nextVal);
    }
    onChange?.(nextVal);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (disabled) return;
    const enabledIndices = normalizedOptions
      .map((opt, i) => (opt.disabled ? -1 : i))
      .filter((i) => i !== -1);
    if (enabledIndices.length === 0) return;

    const pos = enabledIndices.indexOf(idx);
    let targetIdx: number | null = null;

    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      targetIdx = enabledIndices[(pos + 1) % enabledIndices.length];
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      targetIdx =
        enabledIndices[
          (pos - 1 + enabledIndices.length) % enabledIndices.length
        ];
    } else if (e.key === "Home") {
      targetIdx = enabledIndices[0];
    } else if (e.key === "End") {
      targetIdx = enabledIndices[enabledIndices.length - 1];
    }

    if (targetIdx !== null) {
      e.preventDefault();
      const targetOption = normalizedOptions[targetIdx];
      selectValue(targetOption.value, targetOption.disabled);
      buttonRefs.current[targetIdx]?.focus();
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      className={cn(
        "relative inline-flex items-center rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-canvas)] p-[3px] shadow-[var(--sam-shadow-input)]",
        block && "flex w-full",
        disabled && "opacity-55",
        className
      )}
    >
      {normalizedOptions.map((opt, idx) => {
        const isActive = opt.value === currentValue;
        const isDisabled = disabled || Boolean(opt.disabled);

        return (
          <button
            key={String(opt.value)}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isActive}
            tabIndex={isActive ? 0 : -1}
            disabled={isDisabled}
            onClick={() => selectValue(opt.value, opt.disabled)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              "relative z-10 inline-flex select-none items-center justify-center whitespace-nowrap rounded-[var(--sam-radius-xs)] sam-font-sans font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--sam-bg-canvas)]",
              OPTION_SIZE_CLASSES[size],
              block && "flex-1",
              isDisabled ? "cursor-not-allowed opacity-45" : "cursor-pointer",
              isActive
                ? "text-[var(--sam-text-primary)]"
                : "text-[var(--sam-text-secondary)] hover:text-[var(--sam-text-primary)]"
            )}
          >
            {isActive && (
              <motion.span
                layoutId={`sam-segmented-shuttle-${instanceId}`}
                transition={SAMARITAN_SPRINGS.indicator}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-control)] shadow-[var(--sam-shadow-sm)] will-change-transform"
              >
                <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[var(--sam-accent)]" />
              </motion.span>
            )}
            {opt.icon && (
              <span
                className={cn(
                  "inline-flex shrink-0 items-center justify-center [&>svg]:h-3.5 [&>svg]:w-3.5",
                  isActive
                    ? "text-[var(--sam-accent-text)]"
                    : "text-[var(--sam-text-tertiary)]"
                )}
              >
                {opt.icon}
              </span>
            )}
            <span className="truncate">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
