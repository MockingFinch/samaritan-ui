"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_SPRINGS, SAMARITAN_TRANSITIONS } from "../../tokens/motion";
import type { ComponentSize, FieldStatus } from "../../types";
import { useControllableState } from "./_shared";

export type SliderMark =
  | React.ReactNode
  | { label: React.ReactNode; style?: React.CSSProperties };

export interface SliderTooltipConfig {
  open?: boolean;
  formatter?: (value: number) => React.ReactNode;
}

export interface SliderBaseProps {
  min?: number;
  max?: number;
  step?: number;
  marks?: Record<number, SliderMark>;
  tooltip?: boolean | SliderTooltipConfig;
  disabled?: boolean;
  size?: ComponentSize;
  status?: FieldStatus;
  className?: string;
  id?: string;
  "aria-label"?: string;
}

export interface SliderSingleProps extends SliderBaseProps {
  range?: false;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  onChangeComplete?: (value: number) => void;
}

export interface SliderRangeProps extends SliderBaseProps {
  range: true;
  value?: [number, number];
  defaultValue?: [number, number];
  onChange?: (value: [number, number]) => void;
  onChangeComplete?: (value: [number, number]) => void;
}

export type SliderProps = SliderSingleProps | SliderRangeProps;

function countStepDecimals(step: number): number {
  const s = step.toString();
  if (!s.includes(".")) return 0;
  return s.split(".")[1].length;
}

function snapValue(val: number, min: number, max: number, step: number): number {
  const clamped = Math.min(max, Math.max(min, val));
  if (step <= 0) return clamped;
  const decimals = countStepDecimals(step);
  const steps = Math.round((clamped - min) / step);
  const snapped = min + steps * step;
  const bounded = Math.min(max, Math.max(min, snapped));
  return Number(bounded.toFixed(decimals));
}

function toPercent(val: number, min: number, max: number): number {
  if (max === min) return 0;
  return ((val - min) / (max - min)) * 100;
}

export function Slider(props: SliderProps) {
  const {
    min = 0,
    max = 100,
    step = 1,
    marks,
    tooltip = true,
    disabled = false,
    size: sizeProp,
    status,
    className,
    id,
    "aria-label": ariaLabel,
  } = props;

  const isRange = props.range === true;
  const { size: configSize } = useSamaritanConfig();
  const size = sizeProp ?? configSize;

  const trackRef = useRef<HTMLDivElement>(null);
  const draggingThumbRef = useRef<0 | 1 | null>(null);
  const [activeThumb, setActiveThumb] = useState<0 | 1 | null>(null);
  const [hoveredThumb, setHoveredThumb] = useState<0 | 1 | null>(null);
  const [focusedThumb, setFocusedThumb] = useState<0 | 1 | null>(null);

  const [singleVal, setSingleVal] = useControllableState<number>(
    !isRange ? props.value : undefined,
    !isRange ? (props.defaultValue ?? min) : min,
    !isRange ? props.onChange : undefined
  );

  const [rangeVal, setRangeVal] = useControllableState<[number, number]>(
    isRange ? props.value : undefined,
    isRange ? (props.defaultValue ?? [min, max]) : [min, max],
    isRange ? props.onChange : undefined
  );

  const values: [number] | [number, number] = useMemo(() => {
    if (isRange) {
      const a = snapValue(rangeVal[0], min, max, step);
      const b = snapValue(rangeVal[1], min, max, step);
      return a <= b ? [a, b] : [b, a];
    }
    return [snapValue(singleVal, min, max, step)];
  }, [isRange, rangeVal, singleVal, min, max, step]);

  const valuesRef = useRef(values);
  valuesRef.current = values;

  const tooltipConfig: {
    enabled: boolean;
    alwaysOpen?: boolean;
    formatter: (val: number) => React.ReactNode;
  } = useMemo(() => {
    if (tooltip === false) {
      return { enabled: false, formatter: (v) => v };
    }
    if (tooltip === true) {
      return { enabled: true, formatter: (v) => v };
    }
    return {
      enabled: tooltip.open !== false,
      alwaysOpen: tooltip.open === true,
      formatter: tooltip.formatter ?? ((v) => v),
    };
  }, [tooltip]);

  const clientXToValue = useCallback(
    (clientX: number): number => {
      const rect = trackRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) return min;
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      return snapValue(min + ratio * (max - min), min, max, step);
    },
    [min, max, step]
  );

  const commitValueAtThumb = useCallback(
    (thumbIndex: 0 | 1, nextVal: number) => {
      if (isRange) {
        const current = valuesRef.current as [number, number];
        const nextPair: [number, number] =
          thumbIndex === 0
            ? [Math.min(nextVal, current[1]), current[1]]
            : [current[0], Math.max(nextVal, current[0])];
        if (nextPair[0] !== current[0] || nextPair[1] !== current[1]) {
          setRangeVal(nextPair);
        }
      } else {
        const current = valuesRef.current[0];
        if (nextVal !== current) {
          setSingleVal(nextVal);
        }
      }
    },
    [isRange, setRangeVal, setSingleVal]
  );

  const fireChangeComplete = useCallback(() => {
    if (isRange) {
      props.onChangeComplete?.(valuesRef.current as [number, number]);
    } else {
      props.onChangeComplete?.(valuesRef.current[0]);
    }
  }, [isRange, props]);

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();
    const nextVal = clientXToValue(e.clientX);
    let targetThumb: 0 | 1 = 0;

    if (isRange) {
      const [start, end] = valuesRef.current as [number, number];
      const distStart = Math.abs(nextVal - start);
      const distEnd = Math.abs(nextVal - end);
      targetThumb = distEnd < distStart ? 1 : 0;
    }

    draggingThumbRef.current = targetThumb;
    setActiveThumb(targetThumb);
    samaritanAudio.play("click");
    commitValueAtThumb(targetThumb, nextVal);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || draggingThumbRef.current === null) return;
    const nextVal = clientXToValue(e.clientX);
    commitValueAtThumb(draggingThumbRef.current, nextVal);
  };

  const handleTrackPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingThumbRef.current === null) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    draggingThumbRef.current = null;
    setActiveThumb(null);
    fireChangeComplete();
  };

  const handleThumbKeyDown = (
    thumbIndex: 0 | 1,
    e: React.KeyboardEvent<HTMLDivElement>
  ) => {
    if (disabled) return;
    const current = values[thumbIndex] ?? min;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      next = snapValue(current + step, min, max, step);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      next = snapValue(current - step, min, max, step);
    } else if (e.key === "PageUp") {
      next = snapValue(current + step * 10, min, max, step);
    } else if (e.key === "PageDown") {
      next = snapValue(current - step * 10, min, max, step);
    } else if (e.key === "Home") {
      next = min;
    } else if (e.key === "End") {
      next = max;
    }
    if (next !== null) {
      e.preventDefault();
      samaritanAudio.play("keystroke");
      commitValueAtThumb(thumbIndex, next);
      fireChangeComplete();
    }
  };

  const fillStartPct = isRange ? toPercent(values[0], min, max) : 0;
  const fillEndPct = isRange
    ? toPercent((values as [number, number])[1], min, max)
    : toPercent(values[0], min, max);

  const trackHeightClass =
    size === "sm" ? "h-1.5" : size === "lg" ? "h-2.5" : "h-2";
  const thumbSizeClass =
    size === "sm"
      ? "h-3.5 w-3.5"
      : size === "lg"
        ? "h-5 w-5"
        : "h-[18px] w-[18px]";

  const markEntries = useMemo(() => {
    if (!marks) return [];
    return Object.entries(marks)
      .map(([k, v]) => ({ value: Number(k), mark: v }))
      .filter((entry) => Number.isFinite(entry.value) && entry.value >= min && entry.value <= max)
      .sort((a, b) => a.value - b.value);
  }, [marks, min, max]);

  const activeAccentClass =
    status === "error"
      ? "bg-[var(--sam-error)]"
      : status === "warning"
        ? "bg-[var(--sam-warning)]"
        : "bg-[var(--sam-accent)]";

  return (
    <div
      id={id}
      className={cn(
        "relative w-full select-none py-2",
        markEntries.length > 0 && "pb-7",
        disabled && "opacity-55",
        className
      )}
    >
      {/* Interactive Track Hit Area */}
      <div
        ref={trackRef}
        onPointerDown={handleTrackPointerDown}
        onPointerMove={handleTrackPointerMove}
        onPointerUp={handleTrackPointerUp}
        onPointerCancel={handleTrackPointerUp}
        className={cn(
          "relative flex w-full touch-none items-center py-2",
          disabled ? "cursor-not-allowed" : "cursor-pointer"
        )}
      >
        {/* Machined Recessed/Elevated Rail */}
        <div
          className={cn(
            "relative w-full overflow-hidden rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)]",
            trackHeightClass
          )}
        >
          {/* Active Crimson Range Fill */}
          <div
            className={cn("absolute inset-y-0", activeAccentClass)}
            style={{
              left: `${fillStartPct}%`,
              width: `${Math.max(0, fillEndPct - fillStartPct)}%`,
            }}
          />
        </div>

        {/* Mark Tick Indicators */}
        {markEntries.map(({ value: markVal }) => {
          const pct = toPercent(markVal, min, max);
          const inFill = pct >= fillStartPct && pct <= fillEndPct;
          return (
            <span
              key={`tick-${markVal}`}
              aria-hidden="true"
              style={{ left: `${pct}%` }}
              className={cn(
                "pointer-events-none absolute top-1/2 h-2 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-[1px]",
                inFill ? "bg-white/80" : "bg-[var(--sam-border-strong)]"
              )}
            />
          );
        })}

        {/* Thumbs */}
        {values.map((thumbVal, idx) => {
          const thumbIdx = idx as 0 | 1;
          const pct = toPercent(thumbVal, min, max);
          const isDragging = activeThumb === thumbIdx;
          const showTip =
            tooltipConfig.enabled &&
            (tooltipConfig.alwaysOpen ||
              isDragging ||
              hoveredThumb === thumbIdx ||
              focusedThumb === thumbIdx);

          return (
            <div
              key={thumbIdx}
              style={{ left: `${pct}%` }}
              className={cn(
                "absolute top-1/2 -translate-x-1/2 -translate-y-1/2",
                isDragging ? "z-30" : "z-20"
              )}
            >
              {/* Floating Telemetry Readout Tooltip */}
              <AnimatePresence>
                {showTip && (
                  <motion.div
                    key={`slider-tip-${idx}`}
                    initial={{ opacity: 0, y: 5, scale: 0.92 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      transition: SAMARITAN_TRANSITIONS.micro,
                    }}
                    exit={{
                      opacity: 0,
                      y: 5,
                      scale: 0.92,
                      transition: SAMARITAN_TRANSITIONS.exit,
                    }}
                    className="sam-font-telemetry pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-inverse)] px-2 py-0.5 text-[11px] font-medium leading-tight text-[var(--sam-text-inverse)] shadow-[var(--sam-shadow-sm)]"
                  >
                    {tooltipConfig.formatter(thumbVal)}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Machined Precision Thumb */}
              <motion.div
                role="slider"
                tabIndex={disabled ? -1 : 0}
                aria-label={
                  ariaLabel
                    ? isRange
                      ? `${ariaLabel} ${thumbIdx === 0 ? "minimum" : "maximum"}`
                      : ariaLabel
                    : isRange
                      ? thumbIdx === 0
                        ? "Range start"
                        : "Range end"
                      : "Slider value"
                }
                aria-valuemin={
                  isRange && thumbIdx === 1 ? values[0] : min
                }
                aria-valuemax={
                  isRange && thumbIdx === 0
                    ? (values as [number, number])[1]
                    : max
                }
                aria-valuenow={thumbVal}
                aria-disabled={disabled}
                animate={{
                  scale: isDragging ? 1.12 : hoveredThumb === thumbIdx ? 1.06 : 1,
                }}
                transition={SAMARITAN_SPRINGS.tactile}
                onMouseEnter={() => !disabled && setHoveredThumb(thumbIdx)}
                onMouseLeave={() =>
                  setHoveredThumb((prev) => (prev === thumbIdx ? null : prev))
                }
                onFocus={() => setFocusedThumb(thumbIdx)}
                onBlur={() =>
                  setFocusedThumb((prev) => (prev === thumbIdx ? null : prev))
                }
                onKeyDown={(e) => handleThumbKeyDown(thumbIdx, e)}
                onPointerDown={(e) => {
                  if (disabled) return;
                  e.stopPropagation();
                  draggingThumbRef.current = thumbIdx;
                  setActiveThumb(thumbIdx);
                  samaritanAudio.play("click");
                  trackRef.current?.setPointerCapture(e.pointerId);
                }}
                className={cn(
                  "flex items-center justify-center rounded-[var(--sam-radius-sm)] border-2 bg-[var(--sam-bg-elevated)] shadow-[var(--sam-shadow-sm)] transition-colors duration-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sam-accent)]",
                  thumbSizeClass,
                  status === "error"
                    ? "border-[var(--sam-error)]"
                    : status === "warning"
                      ? "border-[var(--sam-warning)]"
                      : "border-[var(--sam-accent)]",
                  isDragging && "shadow-[0_0_12px_var(--sam-accent-glow)]",
                  disabled ? "cursor-not-allowed" : "cursor-grab active:cursor-grabbing"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "block w-[2px] rounded-full",
                    size === "sm" ? "h-1.5" : "h-2",
                    activeAccentClass
                  )}
                />
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Mark Labels */}
      {markEntries.length > 0 && (
        <div className="relative mt-0.5 w-full">
          {markEntries.map(({ value: markVal, mark }) => {
            const pct = toPercent(markVal, min, max);
            const isObj =
              typeof mark === "object" && mark !== null && "label" in mark;
            const label = isObj ? mark.label : mark;
            const style = isObj ? mark.style : undefined;
            const inRange = isRange
              ? markVal >= values[0] && markVal <= (values as [number, number])[1]
              : markVal <= values[0];

            return (
              <button
                key={`label-${markVal}`}
                type="button"
                disabled={disabled}
                onClick={() => {
                  if (disabled) return;
                  samaritanAudio.play("click");
                  if (isRange) {
                    const [start, end] = values as [number, number];
                    const thumb: 0 | 1 =
                      Math.abs(markVal - end) < Math.abs(markVal - start) ? 1 : 0;
                    commitValueAtThumb(thumb, markVal);
                  } else {
                    commitValueAtThumb(0, markVal);
                  }
                  fireChangeComplete();
                }}
                style={{ left: `${pct}%`, ...style }}
                className={cn(
                  "sam-font-telemetry absolute top-0 -translate-x-1/2 whitespace-nowrap text-[11px] transition-colors duration-100",
                  inRange
                    ? "font-medium text-[var(--sam-text-primary)]"
                    : "text-[var(--sam-text-tertiary)] hover:text-[var(--sam-text-primary)]",
                  disabled ? "cursor-not-allowed" : "cursor-pointer"
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
