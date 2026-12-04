"use client";

import React, { useEffect, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_EASING, SAMARITAN_SPRINGS } from "../../tokens/motion";

export type CalendarMode = "month" | "year";

export interface CalendarProps {
  value?: string;
  defaultValue?: string;
  onSelect?: (dateStr: string) => void;
  onPanelChange?: (dateStr: string, mode: CalendarMode) => void;
  mode?: CalendarMode;
  defaultMode?: CalendarMode;
  fullscreen?: boolean;
  cellRender?: (dateStr: string) => ReactNode;
  disabledDate?: (dateStr: string) => boolean;
  className?: string;
}

interface ParsedDate {
  year: number;
  month: number; // 0-indexed (0..11)
  day: number;
}

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;
const MONTH_SHORT = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
] as const;

const SSR_FALLBACK_DATE: ParsedDate = { year: 2026, month: 0, day: 1 };

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatIsoDate(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${pad2(month + 1)}-${pad2(day)}`;
}

function parseIsoDate(iso?: string): ParsedDate | null {
  if (!iso) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

function getFirstWeekday(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 1)).getUTCDay();
}

interface CalendarDayCell {
  iso: string;
  year: number;
  month: number;
  day: number;
  inCurrentMonth: boolean;
}

function buildMonthGrid(year: number, month: number): CalendarDayCell[] {
  const firstDayOfWeek = getFirstWeekday(year, month);
  const daysInMonth = getDaysInMonth(year, month);

  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;
  const daysInPrevMonth = getDaysInMonth(prevYear, prevMonth);

  const nextMonth = month === 11 ? 0 : month + 1;
  const nextYear = month === 11 ? year + 1 : year;

  const cells: CalendarDayCell[] = [];

  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i;
    cells.push({
      iso: formatIsoDate(prevYear, prevMonth, day),
      year: prevYear,
      month: prevMonth,
      day,
      inCurrentMonth: false,
    });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      iso: formatIsoDate(year, month, d),
      year,
      month,
      day: d,
      inCurrentMonth: true,
    });
  }

  let trailingDay = 1;
  while (cells.length < 42) {
    cells.push({
      iso: formatIsoDate(nextYear, nextMonth, trailingDay),
      year: nextYear,
      month: nextMonth,
      day: trailingDay,
      inCurrentMonth: false,
    });
    trailingDay += 1;
  }

  return cells;
}

export function Calendar({
  value: controlledValue,
  defaultValue,
  onSelect,
  onPanelChange,
  mode: controlledMode,
  defaultMode = "month",
  fullscreen = true,
  cellRender,
  disabledDate,
  className,
}: CalendarProps) {
  const initialParsed =
    parseIsoDate(controlledValue) ??
    parseIsoDate(defaultValue) ??
    SSR_FALLBACK_DATE;

  const [internalValue, setInternalValue] = useState<string>(
    defaultValue ?? ""
  );
  const [internalMode, setInternalMode] = useState<CalendarMode>(defaultMode);
  const [viewYear, setViewYear] = useState<number>(initialParsed.year);
  const [viewMonth, setViewMonth] = useState<number>(initialParsed.month);
  const [navDirection, setNavDirection] = useState<1 | -1>(1);
  // Populated client-side after mount so SSR and initial hydration always match
  const [todayIso, setTodayIso] = useState<string | null>(null);

  const selectedIso =
    controlledValue !== undefined ? controlledValue : internalValue;
  const currentMode =
    controlledMode !== undefined ? controlledMode : internalMode;

  useEffect(() => {
    const now = new Date();
    const localIso = formatIsoDate(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    setTodayIso(localIso);
    if (!controlledValue && !defaultValue) {
      setViewYear(now.getFullYear());
      setViewMonth(now.getMonth());
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const parsed = parseIsoDate(controlledValue);
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
    }
  }, [controlledValue]);

  const gridCells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const setMode = (nextMode: CalendarMode) => {
    if (nextMode === currentMode) return;
    samaritanAudio.play("click");
    if (controlledMode === undefined) {
      setInternalMode(nextMode);
    }
    onPanelChange?.(formatIsoDate(viewYear, viewMonth, 1), nextMode);
  };

  const stepPanel = (delta: -1 | 1) => {
    samaritanAudio.play("click");
    setNavDirection(delta);
    if (currentMode === "year") {
      const nextYear = viewYear + delta;
      setViewYear(nextYear);
      onPanelChange?.(formatIsoDate(nextYear, viewMonth, 1), currentMode);
      return;
    }

    let nextMonth = viewMonth + delta;
    let nextYear = viewYear;
    if (nextMonth < 0) {
      nextMonth = 11;
      nextYear -= 1;
    } else if (nextMonth > 11) {
      nextMonth = 0;
      nextYear += 1;
    }
    setViewYear(nextYear);
    setViewMonth(nextMonth);
    onPanelChange?.(formatIsoDate(nextYear, nextMonth, 1), currentMode);
  };

  const handleSelectDate = (cell: CalendarDayCell) => {
    if (disabledDate?.(cell.iso)) return;
    samaritanAudio.play("click");
    if (controlledValue === undefined) {
      setInternalValue(cell.iso);
    }
    if (!cell.inCurrentMonth) {
      setNavDirection(
        cell.year > viewYear ||
          (cell.year === viewYear && cell.month > viewMonth)
          ? 1
          : -1
      );
      setViewYear(cell.year);
      setViewMonth(cell.month);
    }
    onSelect?.(cell.iso);
  };

  const handleSelectMonth = (monthIdx: number) => {
    samaritanAudio.play("click");
    setViewMonth(monthIdx);
    const selectedParsed = parseIsoDate(selectedIso);
    const maxDay = getDaysInMonth(viewYear, monthIdx);
    const targetDay = Math.min(selectedParsed?.day ?? 1, maxDay);
    const iso = formatIsoDate(viewYear, monthIdx, targetDay);
    if (controlledMode === undefined) {
      setInternalMode("month");
    }
    onPanelChange?.(iso, "month");
    if (!disabledDate?.(iso)) {
      if (controlledValue === undefined) {
        setInternalValue(iso);
      }
      onSelect?.(iso);
    }
  };

  const handleToday = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();
    const iso = formatIsoDate(y, m, d);
    samaritanAudio.play("click");
    setTodayIso(iso);
    setNavDirection(
      y > viewYear || (y === viewYear && m > viewMonth) ? 1 : -1
    );
    setViewYear(y);
    setViewMonth(m);
    if (controlledMode === undefined) {
      setInternalMode("month");
    }
    if (!disabledDate?.(iso)) {
      if (controlledValue === undefined) {
        setInternalValue(iso);
      }
      onSelect?.(iso);
    }
  };

  const selectedParsed = parseIsoDate(selectedIso);
  const viewKey =
    currentMode === "month" ? `${viewYear}-${viewMonth}` : `y-${viewYear}`;

  return (
    <div
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] text-[var(--sam-text-primary)]",
        !fullscreen && "max-w-[332px]",
        className
      )}
    >
      {/* Alloy Header Strip */}
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-2 border-b border-[var(--sam-border)] bg-[var(--sam-bg-header)]",
          fullscreen ? "px-4 py-2.5" : "px-3 py-2"
        )}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label={currentMode === "month" ? "Previous month" : "Previous year"}
            onClick={() => stepPanel(-1)}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-secondary)] transition-colors hover:border-[var(--sam-border-control-hover)] hover:text-[var(--sam-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <div className="flex items-center gap-1.5 px-1.5">
            {currentMode === "month" && (
              <span className="sam-font-display text-xs font-semibold uppercase tracking-[0.11em] text-[var(--sam-text-primary)]">
                {fullscreen
                  ? MONTH_NAMES[viewMonth]
                  : MONTH_SHORT[viewMonth]}
              </span>
            )}
            <span className="sam-font-telemetry text-xs font-semibold tracking-[0.06em] text-[var(--sam-accent-text)]">
              {viewYear}
            </span>
          </div>

          <button
            type="button"
            aria-label={currentMode === "month" ? "Next month" : "Next year"}
            onClick={() => stepPanel(1)}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-secondary)] transition-colors hover:border-[var(--sam-border-control-hover)] hover:text-[var(--sam-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToday}
            className="inline-flex h-7 cursor-pointer items-center rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] px-2.5 sam-font-display text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--sam-text-primary)] transition-colors hover:border-[var(--sam-accent-text)] hover:text-[var(--sam-accent-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]"
          >
            Today
          </button>

          {/* Compact Month / Year Mode Toggle */}
          <div
            role="group"
            aria-label="Calendar view mode"
            className="inline-flex rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-canvas)] p-[2px]"
          >
            {(["month", "year"] as const).map((m) => {
              const isActive = currentMode === m;
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setMode(m)}
                  className={cn(
                    "relative cursor-pointer rounded-[var(--sam-radius-xs)] px-2 py-0.5 sam-font-display text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--sam-border-focus)]",
                    isActive
                      ? "bg-[var(--sam-bg-control)] text-[var(--sam-text-primary)] shadow-[var(--sam-shadow-sm)]"
                      : "text-[var(--sam-text-tertiary)] hover:text-[var(--sam-text-primary)]"
                  )}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Calendar Body */}
      <div className={cn("overflow-hidden", fullscreen ? "p-3" : "p-2.5")}>
        <AnimatePresence mode="wait" initial={false}>
          {currentMode === "month" ? (
            <motion.div
              key={viewKey}
              initial={{ opacity: 0, x: navDirection * 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: navDirection * -12 }}
              transition={{ duration: 0.13, ease: SAMARITAN_EASING.fluid }}
              className="will-change-transform"
            >
              {/* Weekday Header Row */}
              <div className="mb-1.5 grid grid-cols-7 gap-1">
                {WEEKDAYS.map((dayName) => (
                  <div
                    key={dayName}
                    className={cn(
                      "sam-font-telemetry text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]",
                      fullscreen ? "px-2 py-1 text-left" : "py-1 text-center"
                    )}
                  >
                    {fullscreen ? dayName : dayName.slice(0, 2)}
                  </div>
                ))}
              </div>

              {/* 6x7 Date Matrix */}
              <div
                role="grid"
                aria-label={`${MONTH_NAMES[viewMonth]} ${viewYear}`}
                className="grid grid-cols-7 gap-1"
              >
                {gridCells.map((cell) => {
                  const isSelected = cell.iso === selectedIso;
                  const isToday = todayIso !== null && cell.iso === todayIso;
                  const isDisabled = Boolean(disabledDate?.(cell.iso));
                  const customContent = cellRender?.(cell.iso);

                  if (fullscreen) {
                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        role="gridcell"
                        aria-selected={isSelected}
                        aria-label={cell.iso}
                        disabled={isDisabled}
                        onClick={() => handleSelectDate(cell)}
                        className={cn(
                          "group relative flex min-h-[82px] flex-col items-stretch justify-start rounded-[var(--sam-radius-xs)] border p-1.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]",
                          isDisabled
                            ? "cursor-not-allowed opacity-35"
                            : "cursor-pointer",
                          isSelected
                            ? "border-[var(--sam-accent-border)] bg-[var(--sam-accent-soft)]"
                            : isToday
                              ? "border-[var(--sam-accent-text)] bg-[var(--sam-bg-surface)] hover:bg-[var(--sam-bg-hover)]"
                              : cell.inCurrentMonth
                                ? "border-[var(--sam-border-subtle)] bg-[var(--sam-bg-surface)] hover:border-[var(--sam-border-control)] hover:bg-[var(--sam-bg-hover)]/65"
                                : "border-transparent bg-[var(--sam-bg-subtle)]/40 text-[var(--sam-text-disabled)] hover:bg-[var(--sam-bg-hover)]/40"
                        )}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={cn(
                              "inline-flex h-5 min-w-[22px] items-center justify-center rounded-[var(--sam-radius-xs)] px-1 sam-font-telemetry text-[11px] font-semibold leading-none",
                              isSelected
                                ? "bg-[var(--sam-accent)] text-white"
                                : isToday
                                  ? "text-[var(--sam-accent-text)]"
                                  : cell.inCurrentMonth
                                    ? "text-[var(--sam-text-primary)]"
                                    : "text-[var(--sam-text-disabled)]"
                            )}
                          >
                            {pad2(cell.day)}
                          </span>
                          {isToday && !isSelected && (
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-full bg-[var(--sam-accent)]"
                            />
                          )}
                        </div>
                        {customContent && (
                          <div className="mt-1.5 flex-1 overflow-hidden text-[11px] leading-snug text-[var(--sam-text-secondary)]">
                            {customContent}
                          </div>
                        )}
                      </button>
                    );
                  }

                  return (
                    <motion.button
                      key={cell.iso}
                      type="button"
                      role="gridcell"
                      aria-selected={isSelected}
                      aria-label={cell.iso}
                      disabled={isDisabled}
                      whileTap={isDisabled ? undefined : { scale: 0.94 }}
                      transition={SAMARITAN_SPRINGS.tactile}
                      onClick={() => handleSelectDate(cell)}
                      className={cn(
                        "relative flex h-8 flex-col items-center justify-center rounded-[var(--sam-radius-xs)] border sam-font-telemetry text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]",
                        isDisabled
                          ? "cursor-not-allowed opacity-35"
                          : "cursor-pointer",
                        isSelected
                          ? "border-[var(--sam-accent)] bg-[var(--sam-accent)] font-semibold text-white shadow-[var(--sam-shadow-sm)]"
                          : isToday
                            ? "border-[var(--sam-accent-text)] bg-[var(--sam-accent-soft)] font-semibold text-[var(--sam-accent-text)]"
                            : cell.inCurrentMonth
                              ? "border-transparent text-[var(--sam-text-primary)] hover:border-[var(--sam-border-control)] hover:bg-[var(--sam-bg-hover)]"
                              : "border-transparent text-[var(--sam-text-disabled)] hover:bg-[var(--sam-bg-hover)]/50"
                      )}
                    >
                      <span>{cell.day}</span>
                      {customContent && (
                        <span className="mt-0.5 max-w-full truncate text-[9px] leading-none opacity-85">
                          {customContent}
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={viewKey}
              initial={{ opacity: 0, x: navDirection * 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: navDirection * -12 }}
              transition={{ duration: 0.13, ease: SAMARITAN_EASING.fluid }}
              role="grid"
              aria-label={`Months in ${viewYear}`}
              className="grid grid-cols-3 gap-2 will-change-transform"
            >
              {MONTH_SHORT.map((shortLabel, mIdx) => {
                const isSelectedMonth =
                  selectedParsed?.year === viewYear &&
                  selectedParsed?.month === mIdx;
                const isCurrentViewMonth = mIdx === viewMonth;

                return (
                  <button
                    key={shortLabel}
                    type="button"
                    role="gridcell"
                    aria-selected={isSelectedMonth}
                    onClick={() => handleSelectMonth(mIdx)}
                    className={cn(
                      "flex cursor-pointer flex-col items-center justify-center rounded-[var(--sam-radius-xs)] border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]",
                      fullscreen ? "h-20 gap-1" : "h-12 gap-0.5",
                      isSelectedMonth
                        ? "border-[var(--sam-accent)] bg-[var(--sam-accent)] text-white shadow-[var(--sam-shadow-sm)]"
                        : isCurrentViewMonth
                          ? "border-[var(--sam-accent-border)] bg-[var(--sam-accent-soft)] text-[var(--sam-accent-text)]"
                          : "border-[var(--sam-border-subtle)] bg-[var(--sam-bg-surface)] text-[var(--sam-text-primary)] hover:border-[var(--sam-border-control)] hover:bg-[var(--sam-bg-hover)]"
                    )}
                  >
                    <span className="sam-font-display text-xs font-semibold uppercase tracking-[0.11em]">
                      {fullscreen ? MONTH_NAMES[mIdx] : shortLabel}
                    </span>
                    <span
                      className={cn(
                        "sam-font-telemetry text-[10px]",
                        isSelectedMonth
                          ? "text-white/80"
                          : "text-[var(--sam-text-tertiary)]"
                      )}
                    >
                      {pad2(mIdx + 1)}/{viewYear}
                    </span>
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
