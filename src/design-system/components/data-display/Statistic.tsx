"use client";

import React, { useEffect, useRef, useState, type ReactNode } from "react";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "../../lib/cn";

export type StatisticTrend = "up" | "down" | "flat";

export interface StatisticProps {
  title?: ReactNode;
  value: number | string;
  precision?: number;
  prefix?: ReactNode;
  suffix?: ReactNode;
  trend?: StatisticTrend;
  trendValue?: ReactNode;
  animate?: boolean;
  loading?: boolean;
  groupSeparator?: string;
  decimalSeparator?: string;
  valueClassName?: string;
  className?: string;
}

function formatNumericValue(
  raw: number,
  precision: number | undefined,
  groupSeparator: string,
  decimalSeparator: string
): string {
  const fixed =
    precision !== undefined ? raw.toFixed(precision) : String(raw);
  const [intPart, decPart] = fixed.split(".");
  const isNeg = intPart.startsWith("-");
  const digits = isNeg ? intPart.slice(1) : intPart;
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, groupSeparator);
  const signed = isNeg ? `-${grouped}` : grouped;
  return decPart !== undefined
    ? `${signed}${decimalSeparator}${decPart}`
    : signed;
}

const TREND_STYLE: Record<StatisticTrend, string> = {
  up: "border-[var(--sam-success-border)] bg-[var(--sam-success-soft)] text-[var(--sam-success)]",
  down: "border-[var(--sam-error-border)] bg-[var(--sam-error-soft)] text-[var(--sam-error)]",
  flat: "border-[var(--sam-border-control)] bg-[var(--sam-bg-subtle)] text-[var(--sam-text-secondary)]",
};

export function Statistic({
  title,
  value,
  precision,
  prefix,
  suffix,
  trend,
  trendValue,
  animate = false,
  loading = false,
  groupSeparator = ",",
  decimalSeparator = ".",
  valueClassName,
  className,
}: StatisticProps) {
  const isNumeric = typeof value === "number" && Number.isFinite(value);
  const [displayNum, setDisplayNum] = useState<number>(isNumeric ? value : 0);
  const prevTargetRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isNumeric) return;
    if (!animate) {
      setDisplayNum(value);
      prevTargetRef.current = value;
      return;
    }

    const from = prevTargetRef.current ?? 0;
    const to = value;
    prevTargetRef.current = to;

    const duration = 420;
    let rafId = 0;
    let startTs: number | null = null;

    const step = (ts: number) => {
      if (startTs === null) startTs = ts;
      const elapsed = ts - startTs;
      const t = Math.min(1, elapsed / duration);
      // Cubic ease-out matching Samaritan fluid deceleration
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayNum(from + (to - from) * eased);
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setDisplayNum(to);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [value, isNumeric, animate]);

  const formatted = isNumeric
    ? formatNumericValue(
        displayNum,
        precision,
        groupSeparator,
        decimalSeparator
      )
    : value;

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      {title !== undefined && (
        <div className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.11em] text-[var(--sam-text-tertiary)]">
          {title}
        </div>
      )}

      {loading ? (
        <div
          role="status"
          aria-label="Loading statistic"
          className="mt-0.5 flex flex-col gap-1.5"
        >
          <div className="h-7 w-28 rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-subtle)] sam-hatch sam-shimmer-bar" />
          <div className="h-3.5 w-16 rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-subtle)] sam-hatch sam-shimmer-bar" />
        </div>
      ) : (
        <>
          <div
            className={cn(
              "flex flex-wrap items-baseline gap-1.5 sam-font-telemetry text-2xl font-semibold leading-tight tracking-[-0.01em] text-[var(--sam-text-primary)]",
              valueClassName
            )}
          >
            {prefix !== undefined && (
              <span className="inline-flex items-center text-base text-[var(--sam-text-secondary)]">
                {prefix}
              </span>
            )}
            <span>{formatted}</span>
            {suffix !== undefined && (
              <span className="inline-flex items-center text-sm font-normal text-[var(--sam-text-secondary)]">
                {suffix}
              </span>
            )}
          </div>

          {(trend !== undefined || trendValue !== undefined) && (
            <div className="mt-0.5 flex items-center gap-1.5">
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-[var(--sam-radius-xs)] border px-1.5 py-0.5 sam-font-telemetry text-[11px] font-medium leading-none",
                  TREND_STYLE[trend ?? "flat"]
                )}
              >
                {trend === "up" && (
                  <TrendingUp className="h-3 w-3 shrink-0" aria-hidden="true" />
                )}
                {trend === "down" && (
                  <TrendingDown className="h-3 w-3 shrink-0" aria-hidden="true" />
                )}
                {trend === "flat" && (
                  <Minus className="h-3 w-3 shrink-0" aria-hidden="true" />
                )}
                {trendValue !== undefined && <span>{trendValue}</span>}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export interface StatisticCountdownProps {
  title?: ReactNode;
  /** Remaining duration in seconds (SSR/hydration-safe deterministic input) */
  value: number;
  format?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  onFinish?: () => void;
  onChange?: (remainingSeconds: number) => void;
  valueClassName?: string;
  className?: string;
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

function formatCountdown(totalSeconds: number, format: string): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hasDays = format.includes("DD");
  const hasHours = format.includes("HH");
  const hasMinutes = format.includes("mm");

  let rem = clamped;
  const days = hasDays ? Math.floor(rem / 86400) : 0;
  if (hasDays) rem -= days * 86400;

  const hours = hasHours ? Math.floor(rem / 3600) : 0;
  if (hasHours) rem -= hours * 3600;

  const minutes = hasMinutes ? Math.floor(rem / 60) : 0;
  if (hasMinutes) rem -= minutes * 60;

  const seconds = rem;

  return format
    .replace("DD", pad2(days))
    .replace("HH", pad2(hours))
    .replace("mm", pad2(minutes))
    .replace("ss", pad2(seconds));
}

export function StatisticCountdown({
  title,
  value,
  format = "HH:mm:ss",
  prefix,
  suffix,
  onFinish,
  onChange,
  valueClassName,
  className,
}: StatisticCountdownProps) {
  const initialSeconds = Math.max(0, Math.floor(value));
  const [remaining, setRemaining] = useState<number>(initialSeconds);
  const finishedRef = useRef<boolean>(initialSeconds === 0);
  const onFinishRef = useRef(onFinish);
  const onChangeRef = useRef(onChange);

  onFinishRef.current = onFinish;
  onChangeRef.current = onChange;

  useEffect(() => {
    const next = Math.max(0, Math.floor(value));
    setRemaining(next);
    finishedRef.current = next === 0;
  }, [value]);

  useEffect(() => {
    if (remaining <= 0) return;

    const timer = window.setInterval(() => {
      setRemaining((prev) => {
        const next = Math.max(0, prev - 1);
        onChangeRef.current?.(next);
        if (next === 0 && !finishedRef.current) {
          finishedRef.current = true;
          window.setTimeout(() => onFinishRef.current?.(), 0);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [remaining > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  const formatted = formatCountdown(remaining, format);
  const isCritical = remaining > 0 && remaining <= 10;

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      {title !== undefined && (
        <div className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.11em] text-[var(--sam-text-tertiary)]">
          {title}
        </div>
      )}
      <div
        role="timer"
        aria-live="off"
        className={cn(
          "flex flex-wrap items-baseline gap-1.5 sam-font-telemetry text-2xl font-semibold leading-tight tracking-[0.04em]",
          isCritical
            ? "text-[var(--sam-accent-text)]"
            : "text-[var(--sam-text-primary)]",
          valueClassName
        )}
      >
        {prefix !== undefined && (
          <span className="inline-flex items-center text-base text-[var(--sam-text-secondary)]">
            {prefix}
          </span>
        )}
        <span>{formatted}</span>
        {suffix !== undefined && (
          <span className="inline-flex items-center text-sm font-normal text-[var(--sam-text-secondary)]">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}
