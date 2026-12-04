"use client";

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_SPRINGS } from "../../tokens/motion";
import type { ComponentSize, FieldStatus } from "../../types";
import {
  CONTROL_SIZE,
  getStatusBorderClass,
  useControllableState,
} from "./_shared";

export interface InputNumberProps {
  value?: number | null;
  defaultValue?: number | null;
  onChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  addonBefore?: React.ReactNode;
  addonAfter?: React.ReactNode;
  controls?: boolean;
  formatter?: (value: number | null) => string;
  parser?: (displayValue: string) => string;
  size?: ComponentSize;
  status?: FieldStatus;
  disabled?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  className?: string;
  wrapperClassName?: string;
  id?: string;
  name?: string;
  "aria-label"?: string;
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  onPressEnter?: (value: number | null) => void;
}

function getDecimalPlaces(num: number): number {
  if (!Number.isFinite(num)) return 0;
  const str = num.toString().toLowerCase();
  if (str.includes("e-")) {
    const [base, exp] = str.split("e-");
    const baseDecimals = base.includes(".") ? base.split(".")[1].length : 0;
    return baseDecimals + Number(exp);
  }
  return str.includes(".") ? str.split(".")[1].length : 0;
}

function clampAndRound(
  num: number,
  min?: number,
  max?: number,
  precision?: number
): number {
  let clamped = num;
  if (min !== undefined && clamped < min) clamped = min;
  if (max !== undefined && clamped > max) clamped = max;
  if (precision !== undefined) {
    const fixed = Number(clamped.toFixed(Math.max(0, precision)));
    return Object.is(fixed, -0) ? 0 : fixed;
  }
  return Object.is(clamped, -0) ? 0 : clamped;
}

function formatNumericValue(
  val: number | null,
  precision?: number,
  formatter?: (value: number | null) => string
): string {
  if (val === null || !Number.isFinite(val)) return "";
  if (formatter) return formatter(val);
  if (precision !== undefined) {
    return val.toFixed(Math.max(0, precision));
  }
  return String(val);
}

export const InputNumber = forwardRef<HTMLInputElement, InputNumberProps>(
  function InputNumber(
    {
      value: controlledValue,
      defaultValue = null,
      onChange,
      min,
      max,
      step = 1,
      precision,
      prefix,
      suffix,
      addonBefore,
      addonAfter,
      controls = true,
      formatter,
      parser,
      size: sizeProp,
      status,
      disabled = false,
      readOnly = false,
      placeholder = "0",
      className,
      wrapperClassName,
      id,
      name,
      "aria-label": ariaLabel,
      onFocus,
      onBlur,
      onPressEnter,
    },
    forwardedRef
  ) {
    const { size: configSize } = useSamaritanConfig();
    const size = sizeProp ?? configSize;
    const sz = CONTROL_SIZE[size];

    const inputRef = useRef<HTMLInputElement>(null);
    useImperativeHandle(forwardedRef, () => inputRef.current as HTMLInputElement);

    const [value, setValue] = useControllableState<number | null>(
      controlledValue,
      defaultValue,
      onChange
    );

    const [focused, setFocused] = useState(false);
    const [draft, setDraft] = useState<string>(() =>
      formatNumericValue(value, precision, formatter)
    );

    // Sync displayed string with controlled/external value when not actively typing
    useEffect(() => {
      if (!focused) {
        setDraft(formatNumericValue(value, precision, formatter));
      }
    }, [value, precision, formatter, focused]);

    const commitRaw = useCallback(
      (raw: string): number | null => {
        const cleaned = (parser ? parser(raw) : raw).trim();
        if (cleaned === "" || cleaned === "-" || cleaned === "." || cleaned === "-.") {
          setValue(null);
          setDraft("");
          return null;
        }
        const parsed = Number(cleaned);
        if (!Number.isFinite(parsed)) {
          setDraft(formatNumericValue(value, precision, formatter));
          return value;
        }
        const next = clampAndRound(parsed, min, max, precision);
        setValue(next);
        setDraft(formatNumericValue(next, precision, formatter));
        return next;
      },
      [parser, setValue, value, precision, formatter, min, max]
    );

    const stepBy = useCallback(
      (direction: 1 | -1, multiplier = 1) => {
        if (disabled || readOnly) return;
        const delta = step * multiplier * direction;
        const base =
          value !== null && Number.isFinite(value)
            ? value
            : min !== undefined && min > 0
              ? min - delta
              : 0;
        const autoPrecision =
          precision !== undefined
            ? precision
            : Math.max(getDecimalPlaces(base), getDecimalPlaces(step));
        const rawNext = Number((base + delta).toFixed(Math.min(10, autoPrecision)));
        const next = clampAndRound(rawNext, min, max, precision);
        if (next === value) return;
        samaritanAudio.play("click");
        setValue(next);
        setDraft(formatNumericValue(next, precision, formatter));
      },
      [disabled, readOnly, step, value, min, max, precision, setValue, formatter]
    );

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (disabled || readOnly) return;
      const raw = e.target.value;
      const stripped = parser ? parser(raw) : raw;
      // Allow intermediate numeric typing states
      if (/^-?\d*\.?\d*$/.test(stripped.trim())) {
        setDraft(raw);
        const trimmed = stripped.trim();
        if (trimmed === "") {
          setValue(null);
        } else if (trimmed !== "-" && trimmed !== "." && trimmed !== "-.") {
          const parsed = Number(trimmed);
          if (Number.isFinite(parsed)) {
            const bounded =
              (min === undefined || parsed >= min) &&
              (max === undefined || parsed <= max);
            if (bounded) {
              const next =
                precision !== undefined
                  ? Number(parsed.toFixed(Math.max(0, precision)))
                  : parsed;
              setValue(Object.is(next, -0) ? 0 : next);
            }
          }
        }
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (disabled || readOnly) return;
      if (e.key === "ArrowUp") {
        e.preventDefault();
        stepBy(1, e.shiftKey ? 10 : 1);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        stepBy(-1, e.shiftKey ? 10 : 1);
      } else if (e.key === "Enter") {
        const committed = commitRaw(draft);
        onPressEnter?.(committed);
      }
    };

    const canDecrement =
      !disabled &&
      !readOnly &&
      (min === undefined || value === null || value > min);
    const canIncrement =
      !disabled &&
      !readOnly &&
      (max === undefined || value === null || value < max);

    const stepBtnWidth = size === "sm" ? "w-6" : size === "lg" ? "w-9" : "w-7";

    const controlBox = (
      <div
        data-focused={focused ? "true" : undefined}
        className={cn(
          "sam-focus-underline relative flex w-full items-stretch border bg-[var(--sam-bg-input)] shadow-[var(--sam-shadow-input)] transition-colors duration-150",
          !addonBefore && "rounded-l-[var(--sam-radius-sm)]",
          !addonAfter && "rounded-r-[var(--sam-radius-sm)]",
          sz.height,
          getStatusBorderClass(status),
          disabled &&
            "cursor-not-allowed bg-[var(--sam-bg-subtle)] text-[var(--sam-text-disabled)] opacity-75 shadow-none hover:border-[var(--sam-border-control)]",
          addonBefore && "border-l-0",
          addonAfter && "border-r-0",
          !addonBefore && !addonAfter && wrapperClassName
        )}
      >
        <div className={cn("flex min-w-0 flex-1 items-center gap-2", sz.px)}>
          {prefix && (
            <span className="flex shrink-0 items-center text-[var(--sam-text-tertiary)]">
              {prefix}
            </span>
          )}

          <input
            ref={inputRef}
            id={id}
            name={name}
            type="text"
            inputMode="decimal"
            role="spinbutton"
            aria-label={ariaLabel}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={value ?? undefined}
            aria-invalid={status === "error" || undefined}
            value={draft}
            placeholder={placeholder}
            disabled={disabled}
            readOnly={readOnly}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              commitRaw(draft);
              onBlur?.(e);
            }}
            className={cn(
              "sam-font-telemetry h-full w-full min-w-0 bg-transparent text-[var(--sam-text-primary)] placeholder:text-[var(--sam-text-tertiary)] focus:outline-none disabled:cursor-not-allowed disabled:text-[var(--sam-text-disabled)]",
              sz.text,
              className
            )}
          />

          {suffix && (
            <span className="sam-font-mono flex shrink-0 items-center text-[11px] uppercase tracking-[0.04em] text-[var(--sam-text-tertiary)]">
              {suffix}
            </span>
          )}
        </div>

        {controls && (
          <div className="flex shrink-0 items-stretch border-l border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] rounded-r-[calc(var(--sam-radius-sm)-1px)] overflow-hidden">
            <motion.button
              type="button"
              tabIndex={-1}
              aria-label="Decrease value"
              disabled={!canDecrement}
              whileTap={canDecrement ? { scale: 0.9 } : undefined}
              transition={SAMARITAN_SPRINGS.tactile}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => stepBy(-1)}
              className={cn(
                "flex items-center justify-center border-r border-[var(--sam-border-control)] text-[var(--sam-text-secondary)] transition-colors duration-100",
                stepBtnWidth,
                canDecrement
                  ? "cursor-pointer hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-accent-text)] active:bg-[var(--sam-bg-active)]"
                  : "cursor-not-allowed text-[var(--sam-text-disabled)] opacity-45"
              )}
            >
              <Minus className="h-3.5 w-3.5" strokeWidth={2.2} />
            </motion.button>
            <motion.button
              type="button"
              tabIndex={-1}
              aria-label="Increase value"
              disabled={!canIncrement}
              whileTap={canIncrement ? { scale: 0.9 } : undefined}
              transition={SAMARITAN_SPRINGS.tactile}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => stepBy(1)}
              className={cn(
                "flex items-center justify-center text-[var(--sam-text-secondary)] transition-colors duration-100",
                stepBtnWidth,
                canIncrement
                  ? "cursor-pointer hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-accent-text)] active:bg-[var(--sam-bg-active)]"
                  : "cursor-not-allowed text-[var(--sam-text-disabled)] opacity-45"
              )}
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
            </motion.button>
          </div>
        )}
      </div>
    );

    if (!addonBefore && !addonAfter) {
      return controlBox;
    }

    return (
      <div className={cn("flex w-full items-stretch", wrapperClassName)}>
        {addonBefore && (
          <span
            className={cn(
              "sam-font-mono flex shrink-0 items-center rounded-l-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-header)] px-2.5 text-[11px] uppercase tracking-[0.06em] text-[var(--sam-text-secondary)]",
              sz.height
            )}
          >
            {addonBefore}
          </span>
        )}
        <div className="min-w-0 flex-1">{controlBox}</div>
        {addonAfter && (
          <span
            className={cn(
              "sam-font-mono flex shrink-0 items-center rounded-r-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-header)] px-2.5 text-[11px] uppercase tracking-[0.06em] text-[var(--sam-text-secondary)]",
              sz.height
            )}
          >
            {addonAfter}
          </span>
        )}
      </div>
    );
  }
);
