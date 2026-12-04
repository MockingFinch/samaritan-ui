"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MoreHorizontal,
} from "lucide-react";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_SPRINGS, SAMARITAN_TRANSITIONS } from "../../tokens/motion";
import type { ComponentSize } from "../../types";

/* ==========================================================================
   PAGINATION TYPES & WINDOW ALGORITHM
   ========================================================================== */

export interface PaginationProps {
  current?: number;
  defaultCurrent?: number;
  total: number;
  pageSize?: number;
  defaultPageSize?: number;
  pageSizeOptions?: number[];
  onChange?: (page: number, pageSize: number) => void;
  onShowSizeChange?: (current: number, size: number) => void;
  showSizeChanger?: boolean;
  showQuickJumper?: boolean;
  showTotal?: (total: number, range: [number, number]) => React.ReactNode;
  simple?: boolean;
  size?: ComponentSize;
  disabled?: boolean;
  hideOnSinglePage?: boolean;
  className?: string;
}

type PageToken =
  | { type: "page"; page: number }
  | { type: "jump-prev" }
  | { type: "jump-next" };

function buildPageWindow(current: number, totalPages: number): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => ({
      type: "page",
      page: i + 1,
    }));
  }

  const tokens: PageToken[] = [{ type: "page", page: 1 }];
  let start = Math.max(2, current - 1);
  let end = Math.min(totalPages - 1, current + 1);

  if (current <= 3) {
    start = 2;
    end = 4;
  } else if (current >= totalPages - 2) {
    start = totalPages - 3;
    end = totalPages - 1;
  }

  if (start > 2) {
    tokens.push({ type: "jump-prev" });
  }
  for (let p = start; p <= end; p++) {
    tokens.push({ type: "page", page: p });
  }
  if (end < totalPages - 1) {
    tokens.push({ type: "jump-next" });
  }

  tokens.push({ type: "page", page: totalPages });
  return tokens;
}

const TILE_SIZE: Record<
  ComponentSize,
  { tile: string; input: string; text: string; icon: string }
> = {
  sm: {
    tile: "h-7 min-w-7 px-1.5 text-[11px]",
    input: "h-7 px-2 text-[11px]",
    text: "text-xs",
    icon: "h-3.5 w-3.5",
  },
  md: {
    tile: "h-8 min-w-8 px-2 text-xs",
    input: "h-8 px-2.5 text-xs",
    text: "text-xs",
    icon: "h-3.5 w-3.5",
  },
  lg: {
    tile: "h-10 min-w-10 px-2.5 text-[13px]",
    input: "h-10 px-3 text-[13px]",
    text: "text-[13px]",
    icon: "h-4 w-4",
  },
};

/* ==========================================================================
   APERTURE PAGE SIZE SELECTOR (Obsidian-Contrast Safe)
   ========================================================================== */

function PageSizeSelector({
  value,
  options,
  size,
  disabled,
  onSelect,
}: {
  value: number;
  options: number[];
  size: ComponentSize;
  disabled: boolean;
  onSelect: (nextSize: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const sz = TILE_SIZE[size];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-flex">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Items per page"
        onClick={() => {
          if (disabled) return;
          samaritanAudio.play(open ? "click" : "aperture");
          setOpen((prev) => !prev);
        }}
        className={cn(
          "sam-font-telemetry inline-flex items-center gap-1.5 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-primary)] transition-colors duration-150",
          "hover:border-[var(--sam-border-control-hover)] hover:bg-[var(--sam-bg-hover)]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--sam-bg-canvas)]",
          sz.input,
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
        )}
      >
        <span>{value} / page</span>
        <ChevronDown
          className={cn(
            "h-3 w-3 text-[var(--sam-text-tertiary)] transition-transform duration-150",
            open && "rotate-180 text-[var(--sam-accent-text)]"
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="sam-page-size-menu"
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: SAMARITAN_TRANSITIONS.aperture,
            }}
            exit={{
              opacity: 0,
              y: -6,
              scale: 0.96,
              transition: SAMARITAN_TRANSITIONS.exit,
            }}
            style={{ transformOrigin: "top center" }}
            className="absolute right-0 top-[calc(100%+4px)] z-50 min-w-[116px] rounded-[var(--sam-radius-md)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] p-1 shadow-[var(--sam-shadow-md)] will-change-transform"
          >
            {options.map((opt) => {
              const selected = opt === value;
              return (
                <button
                  key={opt}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    samaritanAudio.play("click");
                    onSelect(opt);
                    setOpen(false);
                  }}
                  className={cn(
                    "sam-font-telemetry flex w-full items-center justify-between gap-2 rounded-[var(--sam-radius-xs)] px-2.5 py-1.5 text-left text-xs transition-colors duration-100 cursor-pointer",
                    selected
                      ? "bg-[var(--sam-accent-soft)] font-medium text-[var(--sam-text-primary)]"
                      : "text-[var(--sam-text-secondary)] hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-text-primary)]"
                  )}
                >
                  <span>{opt} / page</span>
                  {selected && (
                    <Check
                      className="h-3 w-3 shrink-0 text-[var(--sam-accent-text)]"
                      strokeWidth={2.5}
                    />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ==========================================================================
   PAGINATION COMPONENT
   ========================================================================== */

export function Pagination({
  current: controlledCurrent,
  defaultCurrent = 1,
  total,
  pageSize: controlledPageSize,
  defaultPageSize = 10,
  pageSizeOptions = [10, 20, 50, 100],
  onChange,
  onShowSizeChange,
  showSizeChanger = false,
  showQuickJumper = false,
  showTotal,
  simple = false,
  size: propSize,
  disabled = false,
  hideOnSinglePage = false,
  className,
}: PaginationProps) {
  const { size: configSize } = useSamaritanConfig();
  const size = propSize ?? configSize;
  const sz = TILE_SIZE[size];
  const instanceId = useId();

  const [internalPage, setInternalPage] = useState(defaultCurrent);
  const [internalPageSize, setInternalPageSize] = useState(defaultPageSize);
  const [jumpInput, setJumpInput] = useState("");
  const [simpleInput, setSimpleInput] = useState(String(controlledCurrent ?? defaultCurrent));

  const pageSize = Math.max(1, controlledPageSize ?? internalPageSize);
  const totalPages = Math.max(1, Math.ceil(Math.max(0, total) / pageSize));
  const rawCurrent = controlledCurrent ?? internalPage;
  const current = Math.max(1, Math.min(totalPages, rawCurrent));

  useEffect(() => {
    setSimpleInput(String(current));
  }, [current]);

  const goToPage = useCallback(
    (next: number, nextSize = pageSize) => {
      if (disabled) return;
      const maxPages = Math.max(1, Math.ceil(Math.max(0, total) / nextSize));
      const clamped = Math.max(1, Math.min(maxPages, Math.round(next)));
      if (clamped === current && nextSize === pageSize) return;
      samaritanAudio.play("click");
      if (controlledCurrent === undefined) {
        setInternalPage(clamped);
      }
      onChange?.(clamped, nextSize);
    },
    [disabled, pageSize, total, current, controlledCurrent, onChange]
  );

  const handleSizeChange = useCallback(
    (nextSize: number) => {
      if (disabled || nextSize === pageSize) return;
      const nextTotalPages = Math.max(1, Math.ceil(Math.max(0, total) / nextSize));
      const nextPage = Math.min(current, nextTotalPages);
      if (controlledPageSize === undefined) {
        setInternalPageSize(nextSize);
      }
      if (controlledCurrent === undefined) {
        setInternalPage(nextPage);
      }
      onShowSizeChange?.(nextPage, nextSize);
      onChange?.(nextPage, nextSize);
    },
    [
      disabled,
      pageSize,
      total,
      current,
      controlledPageSize,
      controlledCurrent,
      onShowSizeChange,
      onChange,
    ]
  );

  const commitJump = (raw: string, resetAfter: boolean) => {
    const parsed = parseInt(raw.trim(), 10);
    if (!Number.isNaN(parsed)) {
      goToPage(parsed);
    } else if (!resetAfter) {
      setSimpleInput(String(current));
    }
    if (resetAfter) {
      setJumpInput("");
    }
  };

  const pageTokens = useMemo(
    () => buildPageWindow(current, totalPages),
    [current, totalPages]
  );

  if (hideOnSinglePage && totalPages <= 1) {
    return null;
  }

  const rangeStart = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const rangeEnd = Math.min(total, current * pageSize);

  const navBtnClass = (isDisabled: boolean) =>
    cn(
      "inline-flex items-center justify-center rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-primary)] transition-colors duration-150 select-none",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--sam-bg-canvas)]",
      sz.tile,
      isDisabled
        ? "cursor-not-allowed opacity-40"
        : "cursor-pointer hover:border-[var(--sam-border-control-hover)] hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-accent-text)]"
    );

  if (simple) {
    return (
      <nav
        aria-label="Pagination"
        className={cn("inline-flex items-center gap-2", className)}
      >
        <button
          type="button"
          aria-label="Previous page"
          disabled={disabled || current <= 1}
          onClick={() => goToPage(current - 1)}
          className={navBtnClass(disabled || current <= 1)}
        >
          <ChevronLeft className={sz.icon} />
        </button>

        <div className="inline-flex items-center gap-1.5">
          <input
            type="text"
            inputMode="numeric"
            aria-label="Current page"
            disabled={disabled}
            value={simpleInput}
            onChange={(e) => setSimpleInput(e.target.value.replace(/[^\d]/g, ""))}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                commitJump(simpleInput, false);
              }
            }}
            onBlur={() => commitJump(simpleInput, false)}
            className={cn(
              "sam-font-telemetry w-11 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-input)] text-center text-[var(--sam-text-primary)] shadow-[var(--sam-shadow-input)] transition-colors",
              "hover:border-[var(--sam-border-control-hover)] focus:border-[var(--sam-border-focus)] focus:outline-none",
              sz.input,
              disabled && "cursor-not-allowed opacity-50"
            )}
          />
          <span className="sam-font-telemetry text-xs text-[var(--sam-text-tertiary)]">
            / {totalPages}
          </span>
        </div>

        <button
          type="button"
          aria-label="Next page"
          disabled={disabled || current >= totalPages}
          onClick={() => goToPage(current + 1)}
          className={navBtnClass(disabled || current >= totalPages)}
        >
          <ChevronRight className={sz.icon} />
        </button>
      </nav>
    );
  }

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        "flex flex-wrap items-center gap-2 sam-font-sans",
        className
      )}
    >
      {showTotal && (
        <div
          className={cn(
            "sam-font-telemetry mr-1 text-[var(--sam-text-secondary)]",
            sz.text
          )}
        >
          {showTotal(total, [rangeStart, rangeEnd])}
        </div>
      )}

      <ul className="m-0 flex list-none items-center gap-1 p-0">
        {/* Previous */}
        <li>
          <button
            type="button"
            aria-label="Previous page"
            disabled={disabled || current <= 1}
            onClick={() => goToPage(current - 1)}
            className={navBtnClass(disabled || current <= 1)}
          >
            <ChevronLeft className={sz.icon} />
          </button>
        </li>

        {/* Smart Page Tiles */}
        {pageTokens.map((token, idx) => {
          if (token.type === "jump-prev" || token.type === "jump-next") {
            const isPrev = token.type === "jump-prev";
            return (
              <li key={`${token.type}-${idx}`}>
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={isPrev ? "Previous 5 pages" : "Next 5 pages"}
                  onClick={() => goToPage(current + (isPrev ? -5 : 5))}
                  className={cn(
                    "group inline-flex items-center justify-center rounded-[var(--sam-radius-sm)] border border-transparent bg-transparent text-[var(--sam-text-tertiary)] transition-colors duration-150",
                    "hover:border-[var(--sam-border-control)] hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-accent-text)]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]",
                    sz.tile,
                    disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer"
                  )}
                >
                  <MoreHorizontal className={cn(sz.icon, "group-hover:hidden")} />
                  {isPrev ? (
                    <ChevronsLeft
                      className={cn(sz.icon, "hidden group-hover:block")}
                    />
                  ) : (
                    <ChevronsRight
                      className={cn(sz.icon, "hidden group-hover:block")}
                    />
                  )}
                </button>
              </li>
            );
          }

          const isActive = token.page === current;
          return (
            <li key={token.page}>
              <button
                type="button"
                disabled={disabled}
                aria-label={`Page ${token.page}`}
                aria-current={isActive ? "page" : undefined}
                onClick={() => goToPage(token.page)}
                className={cn(
                  "sam-font-telemetry relative inline-flex items-center justify-center overflow-hidden rounded-[var(--sam-radius-sm)] border font-medium tabular-nums transition-colors duration-150 select-none",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--sam-bg-canvas)]",
                  sz.tile,
                  isActive
                    ? "border-[var(--sam-accent)] text-white"
                    : "border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-primary)] hover:border-[var(--sam-border-control-hover)] hover:bg-[var(--sam-bg-hover)]",
                  disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={`sam-pagination-active-${instanceId}`}
                    transition={SAMARITAN_SPRINGS.indicator}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[var(--sam-accent)] shadow-[var(--sam-shadow-sm)]"
                  />
                )}
                <span className="relative z-10">{token.page}</span>
              </button>
            </li>
          );
        })}

        {/* Next */}
        <li>
          <button
            type="button"
            aria-label="Next page"
            disabled={disabled || current >= totalPages}
            onClick={() => goToPage(current + 1)}
            className={navBtnClass(disabled || current >= totalPages)}
          >
            <ChevronRight className={sz.icon} />
          </button>
        </li>
      </ul>

      {/* Size Changer */}
      {showSizeChanger && (
        <PageSizeSelector
          value={pageSize}
          options={pageSizeOptions}
          size={size}
          disabled={disabled}
          onSelect={handleSizeChange}
        />
      )}

      {/* Quick Jumper */}
      {showQuickJumper && (
        <div
          className={cn(
            "inline-flex items-center gap-1.5 text-[var(--sam-text-secondary)]",
            sz.text
          )}
        >
          <span className="sam-font-sans">Go to</span>
          <input
            type="text"
            inputMode="numeric"
            aria-label="Jump to page"
            disabled={disabled}
            value={jumpInput}
            placeholder={String(current)}
            onChange={(e) => setJumpInput(e.target.value.replace(/[^\d]/g, ""))}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                commitJump(jumpInput, true);
              }
            }}
            onBlur={() => {
              if (jumpInput.trim()) commitJump(jumpInput, true);
            }}
            className={cn(
              "sam-font-telemetry w-12 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-input)] text-center text-[var(--sam-text-primary)] placeholder:text-[var(--sam-text-tertiary)] shadow-[var(--sam-shadow-input)] transition-colors",
              "hover:border-[var(--sam-border-control-hover)] focus:border-[var(--sam-border-focus)] focus:outline-none",
              sz.input,
              disabled && "cursor-not-allowed opacity-50"
            )}
          />
        </div>
      )}
    </nav>
  );
}
