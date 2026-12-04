"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Clock, X } from "lucide-react";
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

export interface TimePickerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (time: string) => void;
  showSeconds?: boolean;
  hourStep?: number;
  minuteStep?: number;
  secondStep?: number;
  placeholder?: string;
  allowClear?: boolean;
  disabled?: boolean;
  size?: ComponentSize;
  status?: FieldStatus;
  className?: string;
  dropdownClassName?: string;
  id?: string;
  onBlur?: () => void;
}

interface TimeParts {
  hour: number;
  minute: number;
  second: number;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function parseTime(str: string | undefined): TimeParts {
  if (!str) return { hour: 0, minute: 0, second: 0 };
  const parts = str.split(":").map((p) => Number(p));
  const hour =
    Number.isFinite(parts[0]) && parts[0] >= 0 && parts[0] <= 23 ? parts[0] : 0;
  const minute =
    Number.isFinite(parts[1]) && parts[1] >= 0 && parts[1] <= 59 ? parts[1] : 0;
  const second =
    Number.isFinite(parts[2]) && parts[2] >= 0 && parts[2] <= 59 ? parts[2] : 0;
  return { hour, minute, second };
}

function formatTime(parts: TimeParts, showSeconds: boolean): string {
  return showSeconds
    ? `${pad2(parts.hour)}:${pad2(parts.minute)}:${pad2(parts.second)}`
    : `${pad2(parts.hour)}:${pad2(parts.minute)}`;
}

function buildSteps(maxExclusive: number, step: number): number[] {
  const safeStep = Math.max(1, Math.floor(step));
  const items: number[] = [];
  for (let i = 0; i < maxExclusive; i += safeStep) {
    items.push(i);
  }
  return items;
}

export function TimePicker({
  value: controlledValue,
  defaultValue = "",
  onChange,
  showSeconds = true,
  hourStep = 1,
  minuteStep = 1,
  secondStep = 1,
  placeholder,
  allowClear = true,
  disabled = false,
  size: sizeProp,
  status,
  className,
  dropdownClassName,
  id,
  onBlur,
}: TimePickerProps) {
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
  const [draft, setDraft] = useState<TimeParts>(() => parseTime(value));
  const [activeCol, setActiveCol] = useState<0 | 1 | 2>(0);

  const hourColRef = useRef<HTMLDivElement>(null);
  const minuteColRef = useRef<HTMLDivElement>(null);
  const secondColRef = useRef<HTMLDivElement>(null);

  const hours = useMemo(() => buildSteps(24, hourStep), [hourStep]);
  const minutes = useMemo(() => buildSteps(60, minuteStep), [minuteStep]);
  const seconds = useMemo(() => buildSteps(60, secondStep), [secondStep]);

  const close = useCallback(() => {
    setOpen(false);
    onBlur?.();
  }, [onBlur]);

  useDismiss(open, containerRef, close, panelRef);

  useEffect(() => {
    if (!open) return;
    const scrollColumn = (ref: React.RefObject<HTMLDivElement | null>, val: number) => {
      const container = ref.current;
      if (!container) return;
      const target = container.querySelector<HTMLElement>(
        `[data-time-val="${val}"]`
      );
      if (target) {
        container.scrollTop = Math.max(0, target.offsetTop - 64);
      }
    };
    const frame = requestAnimationFrame(() => {
      scrollColumn(hourColRef, draft.hour);
      scrollColumn(minuteColRef, draft.minute);
      if (showSeconds) {
        scrollColumn(secondColRef, draft.second);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [open, draft.hour, draft.minute, draft.second, showSeconds]);

  const openPicker = () => {
    if (disabled) return;
    samaritanAudio.play("aperture");
    setDraft(parseTime(value));
    setActiveCol(0);
    setOpen(true);
  };

  const handleConfirm = () => {
    samaritanAudio.play("lock");
    setValue(formatTime(draft, showSeconds));
    close();
  };

  const handleNow = () => {
    const now = new Date();
    const next: TimeParts = {
      hour: now.getHours(),
      minute: now.getMinutes(),
      second: now.getSeconds(),
    };
    samaritanAudio.play("lock");
    setDraft(next);
    setValue(formatTime(next, showSeconds));
    close();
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
        openPicker();
      }
      return;
    }

    const colCount = showSeconds ? 3 : 2;
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveCol((prev) => ((prev + 1) % colCount) as 0 | 1 | 2);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveCol((prev) => ((prev - 1 + colCount) % colCount) as 0 | 1 | 2);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const dir = e.key === "ArrowDown" ? 1 : -1;
      const list =
        activeCol === 0 ? hours : activeCol === 1 ? minutes : seconds;
      const key =
        activeCol === 0 ? "hour" : activeCol === 1 ? "minute" : "second";
      setDraft((prev) => {
        const idx = list.indexOf(prev[key]);
        const nextIdx =
          idx === -1
            ? 0
            : (idx + dir + list.length) % list.length;
        return { ...prev, [key]: list[nextIdx] };
      });
    } else if (e.key === "Enter") {
      e.preventDefault();
      handleConfirm();
    }
  };

  const resolvedPlaceholder = placeholder ?? (showSeconds ? "HH:MM:SS" : "HH:MM");

  const columns: Array<{
    key: "hour" | "minute" | "second";
    label: string;
    items: number[];
    ref: React.RefObject<HTMLDivElement | null>;
    colIdx: 0 | 1 | 2;
  }> = [
    { key: "hour", label: "HR", items: hours, ref: hourColRef, colIdx: 0 },
    { key: "minute", label: "MIN", items: minutes, ref: minuteColRef, colIdx: 1 },
    ...(showSeconds
      ? [
          {
            key: "second" as const,
            label: "SEC",
            items: seconds,
            ref: secondColRef,
            colIdx: 2 as const,
          },
        ]
      : []),
  ];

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
          else openPicker();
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
          {value || resolvedPlaceholder}
        </span>

        <div className="flex shrink-0 items-center gap-1 text-[var(--sam-text-tertiary)]">
          {allowClear && !disabled && value && (
            <button
              type="button"
              tabIndex={-1}
              aria-label="Clear time"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleClear}
              className="p-0.5 transition-colors hover:text-[var(--sam-text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <Clock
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
          aria-label="Time picker"
          {...APERTURE_POPOVER_MOTION}
          style={{ transformOrigin: "top left" }}
          className={cn(
            "rounded-[var(--sam-radius-md)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] shadow-[var(--sam-shadow-md)]",
            showSeconds ? "w-[228px]" : "w-[164px]",
            dropdownClassName
          )}
        >
            {/* Column Headers */}
            <div
              className={cn(
                "grid border-b border-[var(--sam-border-subtle)] bg-[var(--sam-bg-header)]/60 rounded-t-[calc(var(--sam-radius-md)-1px)]",
                showSeconds ? "grid-cols-3" : "grid-cols-2"
              )}
            >
              {columns.map((col) => (
                <div
                  key={col.key}
                  className={cn(
                    "sam-font-mono py-1.5 text-center text-[10px] font-medium uppercase tracking-[0.1em]",
                    activeCol === col.colIdx
                      ? "text-[var(--sam-accent-text)]"
                      : "text-[var(--sam-text-tertiary)]"
                  )}
                >
                  {col.label}
                </div>
              ))}
            </div>

            {/* Scrollable Time Columns */}
            <div
              className={cn(
                "grid divide-x divide-[var(--sam-border-subtle)]",
                showSeconds ? "grid-cols-3" : "grid-cols-2"
              )}
            >
              {columns.map((col) => (
                <div
                  key={col.key}
                  ref={col.ref}
                  onMouseEnter={() => setActiveCol(col.colIdx)}
                  className="no-scrollbar h-48 overflow-y-auto p-1 space-y-0.5"
                >
                  {col.items.map((num) => {
                    const isSelected = draft[col.key] === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        data-time-val={num}
                        onClick={() => {
                          samaritanAudio.play("click");
                          setActiveCol(col.colIdx);
                          setDraft((prev) => ({ ...prev, [col.key]: num }));
                        }}
                        className={cn(
                          "sam-font-telemetry flex h-7 w-full cursor-pointer items-center justify-center rounded-[var(--sam-radius-xs)] text-[12px] transition-colors duration-100",
                          isSelected
                            ? "bg-[var(--sam-accent)] font-semibold text-white shadow-[var(--sam-shadow-sm)]"
                            : "text-[var(--sam-text-primary)] hover:bg-[var(--sam-bg-hover)]"
                        )}
                      >
                        {pad2(num)}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Footer: NOW & OK */}
            <div className="flex items-center justify-between gap-2 border-t border-[var(--sam-border-subtle)] px-2.5 py-2">
              <button
                type="button"
                onClick={handleNow}
                className="sam-font-mono cursor-pointer rounded-[var(--sam-radius-xs)] px-2 py-1 text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--sam-accent-text)] transition-colors hover:bg-[var(--sam-accent-soft)]"
              >
                NOW
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="sam-font-mono cursor-pointer rounded-[var(--sam-radius-sm)] bg-[var(--sam-accent)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-white shadow-[var(--sam-shadow-sm)] transition-colors hover:bg-[var(--sam-accent-hover)] active:bg-[var(--sam-accent-active)]"
              >
                OK
              </button>
            </div>
        </motion.div>
      </FloatingPortal>
    </div>
  );
}
