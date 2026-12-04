"use client";

import React, { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_SPRINGS, SAMARITAN_TRANSITIONS } from "../../tokens/motion";
import type { ComponentSize } from "../../types";
import { useControllableState } from "./_shared";

export type RateGlyph = "triangle" | "diamond" | "star";

export interface RateProps {
  count?: number;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  onHoverChange?: (value: number) => void;
  allowHalf?: boolean;
  allowClear?: boolean;
  glyph?: RateGlyph;
  tooltips?: string[];
  character?: React.ReactNode;
  disabled?: boolean;
  size?: ComponentSize;
  className?: string;
  id?: string;
  "aria-label"?: string;
}

const GLYPH_SIZE: Record<ComponentSize, number> = {
  sm: 16,
  md: 20,
  lg: 25,
};

function RateGlyphIcon({
  glyph,
  size,
  filled,
}: {
  glyph: RateGlyph;
  size: number;
  filled: boolean;
}) {
  const fillColor = filled ? "var(--sam-accent)" : "transparent";
  const strokeColor = filled
    ? "var(--sam-accent)"
    : "var(--sam-border-control-hover)";

  if (glyph === "diamond") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="block"
      >
        <polygon
          points="12,2.5 21.5,12 12,21.5 2.5,12"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="1.75"
          strokeLinejoin="miter"
        />
      </svg>
    );
  }

  if (glyph === "star") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="block"
      >
        <polygon
          points="12,2.4 14.9,8.4 21.5,9.3 16.7,13.9 17.9,20.5 12,17.3 6.1,20.5 7.3,13.9 2.5,9.3 9.1,8.4"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="1.6"
          strokeLinejoin="miter"
        />
      </svg>
    );
  }

  // Default: Samaritan signature delta triangle
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="block"
    >
      <polygon
        points="12,3 22,20.5 2,20.5"
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth="1.75"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export function Rate({
  count = 5,
  value: controlledValue,
  defaultValue = 0,
  onChange,
  onHoverChange,
  allowHalf = false,
  allowClear = true,
  glyph = "triangle",
  tooltips,
  character,
  disabled = false,
  size: sizeProp,
  className,
  id,
  "aria-label": ariaLabel = "Rating",
}: RateProps) {
  const { size: configSize } = useSamaritanConfig();
  const size = sizeProp ?? configSize;
  const px = GLYPH_SIZE[size];

  const [value, setValue] = useControllableState<number>(
    controlledValue,
    defaultValue,
    onChange
  );

  const [hoverValue, setHoverValue] = useState<number | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const displayValue = hoverValue !== null ? hoverValue : value;

  const commit = useCallback(
    (nextVal: number) => {
      if (disabled) return;
      const resolved = allowClear && nextVal === value ? 0 : nextVal;
      samaritanAudio.play("click");
      setValue(resolved);
    },
    [disabled, allowClear, value, setValue]
  );

  const handleHover = useCallback(
    (nextVal: number | null, idx: number | null) => {
      if (disabled) return;
      setHoverValue(nextVal);
      setHoveredIndex(idx);
      onHoverChange?.(nextVal ?? 0);
    },
    [disabled, onHoverChange]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const step = allowHalf ? 0.5 : 1;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      samaritanAudio.play("click");
      setValue(Math.min(count, value + step));
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      samaritanAudio.play("click");
      setValue(Math.max(0, value - step));
    } else if (e.key === "Home") {
      e.preventDefault();
      setValue(allowClear ? 0 : step);
    } else if (e.key === "End") {
      e.preventDefault();
      setValue(count);
    } else if ((e.key === "Backspace" || e.key === "0") && allowClear) {
      e.preventDefault();
      setValue(0);
    }
  };

  return (
    <div
      id={id}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={count}
      aria-valuenow={value}
      aria-disabled={disabled}
      onKeyDown={handleKeyDown}
      onMouseLeave={() => handleHover(null, null)}
      className={cn(
        "inline-flex select-none items-center gap-1.5 rounded-[var(--sam-radius-sm)] px-1 py-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sam-accent)]",
        disabled && "opacity-50",
        className
      )}
    >
      {Array.from({ length: count }, (_, idx) => {
        const fullValue = idx + 1;
        const halfValue = idx + 0.5;
        const isFull = displayValue >= fullValue;
        const isHalf = !isFull && allowHalf && displayValue >= halfValue;
        const tooltipText = tooltips?.[idx];
        const showTooltip =
          Boolean(tooltipText) && hoveredIndex === idx && !disabled;

        const renderVisual = (filled: boolean) =>
          character ? (
            <span
              className={cn(
                "inline-flex items-center justify-center transition-colors duration-100",
                filled
                  ? "text-[var(--sam-accent)]"
                  : "text-[var(--sam-text-disabled)]"
              )}
              style={{ fontSize: px, lineHeight: 1 }}
            >
              {character}
            </span>
          ) : (
            <RateGlyphIcon glyph={glyph} size={px} filled={filled} />
          );

        return (
          <motion.div
            key={idx}
            whileHover={disabled ? undefined : { scale: 1.16 }}
            whileTap={disabled ? undefined : { scale: 0.9 }}
            transition={SAMARITAN_SPRINGS.tactile}
            className={cn(
              "relative inline-flex items-center justify-center",
              disabled ? "cursor-not-allowed" : "cursor-pointer"
            )}
          >
            {/* Optional Tooltip */}
            <AnimatePresence>
              {showTooltip && (
                <motion.span
                  key={`rate-tip-${idx}`}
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
                  className="sam-font-mono pointer-events-none absolute bottom-[calc(100%+7px)] left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-inverse)] px-2 py-0.5 text-[10px] uppercase tracking-[0.06em] text-[var(--sam-text-inverse)] shadow-[var(--sam-shadow-sm)]"
                >
                  {tooltipText}
                </motion.span>
              )}
            </AnimatePresence>

            {/* Base empty layer */}
            <div className="relative" style={{ width: px, height: px }}>
              {renderVisual(false)}

              {/* Filled overlay (100% or crisp 50% clip) */}
              {(isFull || isHalf) && (
                <div
                  className={cn(
                    "pointer-events-none absolute inset-y-0 left-0 overflow-hidden",
                    isFull ? "w-full" : "w-1/2"
                  )}
                >
                  <div style={{ width: px, height: px }}>
                    {renderVisual(true)}
                  </div>
                </div>
              )}

              {/* Interactive Hit Halves */}
              {allowHalf ? (
                <>
                  <button
                    type="button"
                    tabIndex={-1}
                    disabled={disabled}
                    aria-label={`Rate ${halfValue} of ${count}`}
                    onMouseEnter={() => handleHover(halfValue, idx)}
                    onClick={() => commit(halfValue)}
                    className={cn(
                      "absolute inset-y-0 left-0 z-10 w-1/2 bg-transparent focus:outline-none",
                      disabled ? "cursor-not-allowed" : "cursor-pointer"
                    )}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    disabled={disabled}
                    aria-label={`Rate ${fullValue} of ${count}`}
                    onMouseEnter={() => handleHover(fullValue, idx)}
                    onClick={() => commit(fullValue)}
                    className={cn(
                      "absolute inset-y-0 right-0 z-10 w-1/2 bg-transparent focus:outline-none",
                      disabled ? "cursor-not-allowed" : "cursor-pointer"
                    )}
                  />
                </>
              ) : (
                <button
                  type="button"
                  tabIndex={-1}
                  disabled={disabled}
                  aria-label={`Rate ${fullValue} of ${count}`}
                  onMouseEnter={() => handleHover(fullValue, idx)}
                  onClick={() => commit(fullValue)}
                  className={cn(
                    "absolute inset-0 z-10 bg-transparent focus:outline-none",
                    disabled ? "cursor-not-allowed" : "cursor-pointer"
                  )}
                />
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
