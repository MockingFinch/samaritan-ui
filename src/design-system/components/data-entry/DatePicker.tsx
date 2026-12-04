"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  X,
} from "lucide-react";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import type { ComponentSize, FieldStatus } from "../../types";
import { FloatingPortal } from "./_portal";
import {
  APERTURE_POPOVER_MOTION,
  CONTROL_SIZE,
  getStatusBorderClass,
  useControllableState,
  useDismiss,
} from "./_shared";

/* ==========================================================================
   PURE ISO DATE MATH (SSR-SAFE, ZERO TIMEZONE DRIFT)
   ========================================================================== */

const FALLBACK_ISO = "2026-12-04";

const MONTH_NAMES = [
  "JANUARY",
  "FEBRUARY",
  "MARCH",
  "APRIL",
  "MAY",
  "JUNE",
  "JULY",
  "AUGUST",
  "SEPTEMBER",
  "OCTOBER",
  "NOVEMBER",
  "DECEMBER",
] as const;

const WEEKDAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"] as const;

interface YearMonth {
  year: number;
  month: number; // 0-indexed (0..11)
}

interface CalendarCell {
  iso: string;
  day: number;
  inCurrentMonth: boolean;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatIso(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${pad2(month + 1)}-${pad2(day)}`;
}

function parseIso(iso: string | undefined): {
  year: number;
  month: number;
  day: number;
} | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const maxDays = getDaysInMonth(y, m - 1);
  if (d > maxDays) return null;
  return { year: y, month: m - 1, day: d };
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

function getWeekdayOfFirst(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 1)).getUTCDay();
}

function shiftMonth(ym: YearMonth, deltaMonths: number): YearMonth {
  const total = ym.year * 12 + ym.month + deltaMonths;
  const year = Math.floor(total / 12);
  const month = ((total % 12) + 12) % 12;
  return { year, month };
}

function shiftIsoDays(iso: string, deltaDays: number): string {
  const parsed = parseIso(iso) ?? parseIso(FALLBACK_ISO)!;
  const dt = new Date(Date.UTC(parsed.year, parsed.month, parsed.day + deltaDays));
  return formatIso(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
}

function getClientTodayIso(): string {
  const now = new Date();
  return formatIso(now.getFullYear(), now.getMonth(), now.getDate());
}

function buildMonthGrid(year: number, month: number): CalendarCell[] {
  const firstDow = getWeekdayOfFirst(year, month);
  const daysInMonth = getDaysInMonth(year, month);
  const prevYm = shiftMonth({ year, month }, -1);
  const prevDays = getDaysInMonth(prevYm.year, prevYm.month);
  const nextYm = shiftMonth({ year, month }, 1);

  const cells: CalendarCell[] = [];

  for (let i = firstDow - 1; i >= 0; i--) {
    const day = prevDays - i;
    cells.push({
      iso: formatIso(prevYm.year, prevYm.month, day),
      day,
      inCurrentMonth: false,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({
      iso: formatIso(year, month, day),
      day,
      inCurrentMonth: true,
    });
  }

  let nextDay = 1;
  while (cells.length < 42) {
    cells.push({
      iso: formatIso(nextYm.year, nextYm.month, nextDay),
      day: nextDay,
      inCurrentMonth: false,
    });
    nextDay += 1;
  }

  return cells;
}

function initialYearMonth(iso?: string): YearMonth {
  const parsed = parseIso(iso) ?? parseIso(FALLBACK_ISO)!;
  return { year: parsed.year, month: parsed.month };
}

/* ==========================================================================
   DATE PICKER
   ========================================================================== */

export interface DatePickerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (date: string) => void;
  placeholder?: string;
  allowClear?: boolean;
  disabled?: boolean;
  disabledDate?: (isoDate: string) => boolean;
  min?: string;
  max?: string;
  size?: ComponentSize;
  status?: FieldStatus;
  className?: string;
  dropdownClassName?: string;
  id?: string;
  onBlur?: () => void;
}

export function DatePicker({
  value: controlledValue,
  defaultValue = "",
  onChange,
  placeholder = "YYYY-MM-DD",
  allowClear = true,
  disabled = false,
  disabledDate,
  min,
  max,
  size: sizeProp,
  status,
  className,
  dropdownClassName,
  id,
  onBlur,
}: DatePickerProps) {
  const { size: configSize } = useSamaritanConfig();
  const size = sizeProp ?? configSize;
  const sz = CONTROL_SIZE[size];
  const dialogId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const [value, setValue] = useControllableState<string>(
    controlledValue,
    defaultValue,
    onChange
  );

  const [open, setOpen] = useState(false);
  const [view, setView] = useState<YearMonth>(() => initialYearMonth(value));
  const [focusedIso, setFocusedIso] = useState<string>(() =>
    parseIso(value) ? value : FALLBACK_ISO
  );
  // Populated post-mount so SSR and initial hydration never diverge
  const [todayIso, setTodayIso] = useState<string | null>(null);

  useEffect(() => {
    setTodayIso(getClientTodayIso());
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    onBlur?.();
  }, [onBlur]);

  useDismiss(open, containerRef, close, panelRef);

  const isCellDisabled = useCallback(
    (iso: string) => {
      if (min && iso < min) return true;
      if (max && iso > max) return true;
      return disabledDate ? disabledDate(iso) : false;
    },
    [min, max, disabledDate]
  );

  const cells = useMemo(
    () => buildMonthGrid(view.year, view.month),
    [view.year, view.month]
  );

  const openCalendar = () => {
    if (disabled) return;
    samaritanAudio.play("aperture");
    const anchor = parseIso(value)
      ? value
      : todayIso ?? FALLBACK_ISO;
    setView(initialYearMonth(anchor));
    setFocusedIso(anchor);
    setOpen(true);
  };

  const selectDate = (iso: string) => {
    if (isCellDisabled(iso)) return;
    samaritanAudio.play("lock");
    setValue(iso);
    setView(initialYearMonth(iso));
    setFocusedIso(iso);
    close();
  };

  const handleToday = () => {
    const today = getClientTodayIso();
    setTodayIso(today);
    setView(initialYearMonth(today));
    setFocusedIso(today);
    if (!isCellDisabled(today)) {
      selectDate(today);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    samaritanAudio.play("click");
    setValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (!open) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        openCalendar();
      }
      return;
    }

    let delta = 0;
    if (e.key === "ArrowLeft") delta = -1;
    else if (e.key === "ArrowRight") delta = 1;
    else if (e.key === "ArrowUp") delta = -7;
    else if (e.key === "ArrowDown") delta = 7;

    if (delta !== 0) {
      e.preventDefault();
      const nextIso = shiftIsoDays(focusedIso, delta);
      setFocusedIso(nextIso);
      setView(initialYearMonth(nextIso));
    } else if (e.key === "Enter") {
      e.preventDefault();
      selectDate(focusedIso);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <div
        id={id}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={open}
        aria-controls={dialogId}
        aria-disabled={disabled}
        aria-invalid={status === "error" || undefined}
        data-focused={open ? "true" : undefined}
        onClick={() => {
          if (disabled) return;
          if (open) close();
          else openCalendar();
        }}
        onKeyDown={handleKeyDown}
        className={cn(
          "sam-focus-underline relative flex w-full items-center justify-between gap-2 rounded-[var(--sam-radius-sm)] border bg-[var(--sam-bg-input)] shadow-[var(--sam-shadow-input)] transition-colors duration-150 focus:outline-none",
          sz.height,
          sz.px,
          getStatusBorderClass(status),
          disabled
            ? "cursor-not-allowed bg-[var(--sam-bg-subtle)] opacity-70 shadow-none hover:border-[var(--sam-border-control)]"
            : "cursor-pointer"
        )}
      >
        <span
          className={cn(
            "sam-font-telemetry truncate",
            sz.text,
            value
              ? "text-[var(--sam-text-primary)]"
              : "text-[var(--sam-text-tertiary)]"
          )}
        >
          {value || placeholder}
        </span>

        <div className="flex shrink-0 items-center gap-1 text-[var(--sam-text-tertiary)]">
          {allowClear && !disabled && value && (
            <button
              type="button"
              tabIndex={-1}
              aria-label="Clear date"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleClear}
              className="p-0.5 transition-colors hover:text-[var(--sam-text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <Calendar
            className={cn(
              "h-3.5 w-3.5 transition-colors",
              open && "text-[var(--sam-accent-text)]"
            )}
          />
        </div>
      </div>

      <FloatingPortal open={open} anchorRef={containerRef} panelRef={panelRef}>
        <motion.div
          id={dialogId}
          role="dialog"
          aria-label="Calendar date picker"
          {...APERTURE_POPOVER_MOTION}
          style={{ transformOrigin: "top left" }}
          className={cn(
            "w-[280px] rounded-[var(--sam-radius-md)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] p-2.5 shadow-[var(--sam-shadow-md)]",
            dropdownClassName
          )}
        >
            {/* Navigation Header */}
            <div className="mb-2 flex items-center justify-between border-b border-[var(--sam-border-subtle)] pb-2">
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  aria-label="Previous year"
                  onClick={() => {
                    samaritanAudio.play("click");
                    setView((v) => ({ year: v.year - 1, month: v.month }));
                  }}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--sam-radius-xs)] text-[var(--sam-text-secondary)] transition-colors hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-text-primary)]"
                >
                  <ChevronsLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => {
                    samaritanAudio.play("click");
                    setView((v) => shiftMonth(v, -1));
                  }}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--sam-radius-xs)] text-[var(--sam-text-secondary)] transition-colors hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-text-primary)]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="sam-font-display text-[12px] font-semibold tracking-[0.08em] text-[var(--sam-text-primary)]">
                {MONTH_NAMES[view.month]}{" "}
                <span className="sam-font-telemetry text-[var(--sam-accent-text)]">
                  {view.year}
                </span>
              </div>

              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => {
                    samaritanAudio.play("click");
                    setView((v) => shiftMonth(v, 1));
                  }}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--sam-radius-xs)] text-[var(--sam-text-secondary)] transition-colors hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-text-primary)]"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Next year"
                  onClick={() => {
                    samaritanAudio.play("click");
                    setView((v) => ({ year: v.year + 1, month: v.month }));
                  }}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--sam-radius-xs)] text-[var(--sam-text-secondary)] transition-colors hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-text-primary)]"
                >
                  <ChevronsRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Weekday Header */}
            <div className="mb-1 grid grid-cols-7 gap-0.5">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="sam-font-mono py-1 text-center text-[10px] font-medium tracking-[0.06em] text-[var(--sam-text-tertiary)]"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Day Grid */}
            <div className="grid grid-cols-7 gap-0.5">
              {cells.map((cell) => {
                const isSelected = cell.iso === value;
                const isToday = todayIso !== null && cell.iso === todayIso;
                const isFocused = cell.iso === focusedIso;
                const cellDisabled = isCellDisabled(cell.iso);

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={cellDisabled}
                    aria-label={cell.iso}
                    aria-pressed={isSelected}
                    onClick={() => selectDate(cell.iso)}
                    className={cn(
                      "sam-font-telemetry relative flex h-8 w-full items-center justify-center rounded-[var(--sam-radius-xs)] text-[12px] transition-colors duration-100",
                      cellDisabled
                        ? "cursor-not-allowed text-[var(--sam-text-disabled)] opacity-35"
                        : "cursor-pointer",
                      isSelected
                        ? "bg-[var(--sam-accent)] font-semibold text-white shadow-[var(--sam-shadow-sm)]"
                        : isToday
                          ? "border border-[var(--sam-accent-border)] bg-[var(--sam-accent-soft)] font-medium text-[var(--sam-accent-text)] hover:bg-[var(--sam-accent)] hover:text-white"
                          : cell.inCurrentMonth
                            ? "text-[var(--sam-text-primary)] hover:bg-[var(--sam-bg-hover)]"
                            : "text-[var(--sam-text-tertiary)] opacity-55 hover:bg-[var(--sam-bg-hover)] hover:opacity-100",
                      isFocused &&
                        !isSelected &&
                        "ring-1 ring-[var(--sam-accent-border)]"
                    )}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>

            {/* Footer Actions */}
            <div className="mt-2 flex items-center justify-between border-t border-[var(--sam-border-subtle)] pt-2">
              <span className="sam-font-telemetry text-[11px] text-[var(--sam-text-tertiary)]">
                {value || "UNSET"}
              </span>
              <button
                type="button"
                onClick={handleToday}
                className="sam-font-mono cursor-pointer rounded-[var(--sam-radius-xs)] px-2 py-1 text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--sam-accent-text)] transition-colors hover:bg-[var(--sam-accent-soft)]"
              >
                TODAY
              </button>
            </div>
        </motion.div>
      </FloatingPortal>
    </div>
  );
}

/* ==========================================================================
   RANGE PICKER
   ========================================================================== */

export interface RangePickerProps {
  value?: [string, string];
  defaultValue?: [string, string];
  onChange?: (range: [string, string]) => void;
  placeholder?: [string, string];
  allowClear?: boolean;
  disabled?: boolean;
  disabledDate?: (isoDate: string) => boolean;
  size?: ComponentSize;
  status?: FieldStatus;
  className?: string;
  dropdownClassName?: string;
  id?: string;
  onBlur?: () => void;
}

export function RangePicker({
  value: controlledValue,
  defaultValue = ["", ""],
  onChange,
  placeholder = ["START DATE", "END DATE"],
  allowClear = true,
  disabled = false,
  disabledDate,
  size: sizeProp,
  status,
  className,
  dropdownClassName,
  id,
  onBlur,
}: RangePickerProps) {
  const { size: configSize } = useSamaritanConfig();
  const size = sizeProp ?? configSize;
  const sz = CONTROL_SIZE[size];
  const dialogId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const [range, setRange] = useControllableState<[string, string]>(
    controlledValue,
    defaultValue,
    onChange
  );

  const [open, setOpen] = useState(false);
  const [view, setView] = useState<YearMonth>(() =>
    initialYearMonth(range[0] || range[1])
  );
  const [draftStart, setDraftStart] = useState<string | null>(null);
  const [hoverIso, setHoverIso] = useState<string | null>(null);
  const [todayIso, setTodayIso] = useState<string | null>(null);

  useEffect(() => {
    setTodayIso(getClientTodayIso());
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setDraftStart(null);
    setHoverIso(null);
    onBlur?.();
  }, [onBlur]);

  useDismiss(open, containerRef, close, panelRef);

  const rightView = useMemo(() => shiftMonth(view, 1), [view]);
  const leftCells = useMemo(
    () => buildMonthGrid(view.year, view.month),
    [view.year, view.month]
  );
  const rightCells = useMemo(
    () => buildMonthGrid(rightView.year, rightView.month),
    [rightView.year, rightView.month]
  );

  const openCalendar = () => {
    if (disabled) return;
    samaritanAudio.play("aperture");
    const anchor = parseIso(range[0]) ? range[0] : todayIso ?? FALLBACK_ISO;
    setView(initialYearMonth(anchor));
    setDraftStart(null);
    setHoverIso(null);
    setOpen(true);
  };

  const handleCellClick = (iso: string) => {
    if (disabledDate?.(iso)) return;
    if (draftStart === null) {
      samaritanAudio.play("click");
      setDraftStart(iso);
      setHoverIso(iso);
    } else {
      const next: [string, string] =
        draftStart <= iso ? [draftStart, iso] : [iso, draftStart];
      samaritanAudio.play("lock");
      setRange(next);
      close();
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    samaritanAudio.play("click");
    setRange(["", ""]);
    setDraftStart(null);
    setHoverIso(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (!open && (e.key === "Enter" || e.key === " " || e.key === "ArrowDown")) {
      e.preventDefault();
      openCalendar();
    } else if (open && e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  // Determine active display/preview bounds
  const [previewStart, previewEnd] = useMemo((): [string, string] => {
    if (draftStart !== null) {
      if (!hoverIso) return [draftStart, draftStart];
      return draftStart <= hoverIso
        ? [draftStart, hoverIso]
        : [hoverIso, draftStart];
    }
    return range;
  }, [draftStart, hoverIso, range]);

  const hasValue = Boolean(range[0] || range[1]);

  const renderMonthPane = (ym: YearMonth, cells: CalendarCell[], isLeft: boolean) => (
    <div className="w-[248px]">
      <div className="mb-2 flex items-center justify-between border-b border-[var(--sam-border-subtle)] pb-2">
        {isLeft ? (
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              aria-label="Previous year"
              onClick={() => {
                samaritanAudio.play("click");
                setView((v) => ({ year: v.year - 1, month: v.month }));
              }}
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[var(--sam-radius-xs)] text-[var(--sam-text-secondary)] transition-colors hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-text-primary)]"
            >
              <ChevronsLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => {
                samaritanAudio.play("click");
                setView((v) => shiftMonth(v, -1));
              }}
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[var(--sam-radius-xs)] text-[var(--sam-text-secondary)] transition-colors hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-text-primary)]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <span className="w-12" />
        )}

        <div className="sam-font-display text-[11px] font-semibold tracking-[0.08em] text-[var(--sam-text-primary)]">
          {MONTH_NAMES[ym.month]}{" "}
          <span className="sam-font-telemetry text-[var(--sam-accent-text)]">
            {ym.year}
          </span>
        </div>

        {!isLeft ? (
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              aria-label="Next month"
              onClick={() => {
                samaritanAudio.play("click");
                setView((v) => shiftMonth(v, 1));
              }}
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[var(--sam-radius-xs)] text-[var(--sam-text-secondary)] transition-colors hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-text-primary)]"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Next year"
              onClick={() => {
                samaritanAudio.play("click");
                setView((v) => ({ year: v.year + 1, month: v.month }));
              }}
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[var(--sam-radius-xs)] text-[var(--sam-text-secondary)] transition-colors hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-text-primary)]"
            >
              <ChevronsRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <span className="w-12" />
        )}
      </div>

      <div className="mb-1 grid grid-cols-7">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="sam-font-mono py-1 text-center text-[10px] font-medium text-[var(--sam-text-tertiary)]"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-0.5">
        {cells.map((cell) => {
          const cellDisabled = Boolean(disabledDate?.(cell.iso));
          const isStart = cell.inCurrentMonth && previewStart === cell.iso;
          const isEnd = cell.inCurrentMonth && previewEnd === cell.iso;
          const isEndpoint = isStart || isEnd;
          const inBand =
            cell.inCurrentMonth &&
            Boolean(previewStart && previewEnd) &&
            cell.iso > previewStart &&
            cell.iso < previewEnd;
          const isToday =
            cell.inCurrentMonth && todayIso !== null && cell.iso === todayIso;

          return (
            <div
              key={cell.iso}
              className={cn(
                "relative flex items-center justify-center",
                inBand && "bg-[var(--sam-accent-soft)]",
                isStart &&
                  previewEnd &&
                  previewStart !== previewEnd &&
                  "rounded-l-[var(--sam-radius-xs)] bg-[var(--sam-accent-soft)]",
                isEnd &&
                  previewStart &&
                  previewStart !== previewEnd &&
                  "rounded-r-[var(--sam-radius-xs)] bg-[var(--sam-accent-soft)]"
              )}
            >
              <button
                type="button"
                disabled={cellDisabled || !cell.inCurrentMonth}
                aria-label={cell.iso}
                onMouseEnter={() => {
                  if (draftStart !== null && cell.inCurrentMonth && !cellDisabled) {
                    setHoverIso(cell.iso);
                  }
                }}
                onClick={() => cell.inCurrentMonth && handleCellClick(cell.iso)}
                className={cn(
                  "sam-font-telemetry relative z-10 flex h-8 w-full items-center justify-center rounded-[var(--sam-radius-xs)] text-[12px] transition-colors duration-100",
                  !cell.inCurrentMonth
                    ? "cursor-default text-[var(--sam-text-disabled)] opacity-30"
                    : cellDisabled
                      ? "cursor-not-allowed text-[var(--sam-text-disabled)] opacity-35"
                      : "cursor-pointer",
                  isEndpoint
                    ? "bg-[var(--sam-accent)] font-semibold text-white shadow-[var(--sam-shadow-sm)]"
                    : inBand
                      ? "font-medium text-[var(--sam-accent-text)] hover:bg-[var(--sam-accent-soft)]"
                      : isToday
                        ? "border border-[var(--sam-accent-border)] text-[var(--sam-accent-text)] hover:bg-[var(--sam-bg-hover)]"
                        : cell.inCurrentMonth
                          ? "text-[var(--sam-text-primary)] hover:bg-[var(--sam-bg-hover)]"
                          : ""
                )}
              >
                {cell.day}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <div
        id={id}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={open}
        aria-controls={dialogId}
        aria-disabled={disabled}
        aria-invalid={status === "error" || undefined}
        data-focused={open ? "true" : undefined}
        onClick={() => {
          if (disabled) return;
          if (open) close();
          else openCalendar();
        }}
        onKeyDown={handleKeyDown}
        className={cn(
          "sam-focus-underline relative flex w-full items-center justify-between gap-2 rounded-[var(--sam-radius-sm)] border bg-[var(--sam-bg-input)] shadow-[var(--sam-shadow-input)] transition-colors duration-150 focus:outline-none",
          sz.height,
          sz.px,
          getStatusBorderClass(status),
          disabled
            ? "cursor-not-allowed bg-[var(--sam-bg-subtle)] opacity-70 shadow-none hover:border-[var(--sam-border-control)]"
            : "cursor-pointer"
        )}
      >
        <div
          className={cn(
            "sam-font-telemetry flex min-w-0 flex-1 items-center gap-2",
            sz.text
          )}
        >
          <span
            className={cn(
              "truncate",
              range[0]
                ? "text-[var(--sam-text-primary)]"
                : "text-[var(--sam-text-tertiary)]"
            )}
          >
            {range[0] || placeholder[0]}
          </span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--sam-text-tertiary)]" />
          <span
            className={cn(
              "truncate",
              range[1]
                ? "text-[var(--sam-text-primary)]"
                : "text-[var(--sam-text-tertiary)]"
            )}
          >
            {range[1] || placeholder[1]}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1 text-[var(--sam-text-tertiary)]">
          {allowClear && !disabled && hasValue && (
            <button
              type="button"
              tabIndex={-1}
              aria-label="Clear date range"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleClear}
              className="p-0.5 transition-colors hover:text-[var(--sam-text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <Calendar
            className={cn(
              "h-3.5 w-3.5 transition-colors",
              open && "text-[var(--sam-accent-text)]"
            )}
          />
        </div>
      </div>

      <FloatingPortal open={open} anchorRef={containerRef} panelRef={panelRef}>
        <motion.div
          id={dialogId}
          role="dialog"
          aria-label="Date range picker"
          {...APERTURE_POPOVER_MOTION}
          style={{ transformOrigin: "top left" }}
          className={cn(
            "max-w-[94vw] overflow-x-auto rounded-[var(--sam-radius-md)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] p-3 shadow-[var(--sam-shadow-md)]",
            dropdownClassName
          )}
        >
            <div className="flex flex-col gap-4 sm:flex-row sm:divide-x sm:divide-[var(--sam-border-subtle)]">
              <div>{renderMonthPane(view, leftCells, true)}</div>
              <div className="sm:pl-4">
                {renderMonthPane(rightView, rightCells, false)}
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between border-t border-[var(--sam-border-subtle)] pt-2">
              <span className="sam-font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--sam-text-tertiary)]">
                {draftStart
                  ? `ANCHOR: ${draftStart} — SELECT END DATE`
                  : hasValue
                    ? `${range[0]} → ${range[1]}`
                    : "SELECT START & END BOUNDS"}
              </span>
              {draftStart && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftStart(null);
                    setHoverIso(null);
                  }}
                  className="sam-font-mono cursor-pointer rounded-[var(--sam-radius-xs)] px-2 py-0.5 text-[10px] uppercase tracking-[0.08em] text-[var(--sam-accent-text)] hover:bg-[var(--sam-accent-soft)]"
                >
                  RESET
                </button>
              )}
            </div>
        </motion.div>
      </FloatingPortal>
    </div>
  );
}
