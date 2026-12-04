"use client";

import React, { useCallback, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, ChevronDown, ChevronRight, X } from "lucide-react";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_TRANSITIONS } from "../../tokens/motion";
import type { ComponentSize, FieldStatus } from "../../types";
import { FloatingPortal } from "./_portal";
import {
  APERTURE_POPOVER_MOTION,
  CONTROL_SIZE,
  getStatusBorderClass,
  useControllableState,
  useDismiss,
} from "./_shared";

export interface CascaderOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
  children?: CascaderOption[];
}

export interface CascaderProps {
  options: CascaderOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[], selectedOptions: CascaderOption[]) => void;
  expandTrigger?: "click" | "hover";
  changeOnSelect?: boolean;
  displayRender?: (
    labels: React.ReactNode[],
    selectedOptions: CascaderOption[]
  ) => React.ReactNode;
  placeholder?: string;
  allowClear?: boolean;
  disabled?: boolean;
  size?: ComponentSize;
  status?: FieldStatus;
  prefix?: React.ReactNode;
  notFoundContent?: React.ReactNode;
  className?: string;
  dropdownClassName?: string;
  id?: string;
  onBlur?: () => void;
}

function resolveOptionPath(
  options: CascaderOption[],
  path: string[]
): CascaderOption[] {
  const result: CascaderOption[] = [];
  let level = options;
  for (const key of path) {
    const found = level.find((o) => o.value === key);
    if (!found) break;
    result.push(found);
    level = found.children ?? [];
  }
  return result;
}

function buildColumns(
  options: CascaderOption[],
  activePath: string[]
): CascaderOption[][] {
  const columns: CascaderOption[][] = [options];
  let level = options;
  for (const key of activePath) {
    const found = level.find((o) => o.value === key);
    if (found && found.children && found.children.length > 0) {
      columns.push(found.children);
      level = found.children;
    } else {
      break;
    }
  }
  return columns;
}

export function Cascader({
  options,
  value: controlledValue,
  defaultValue = [],
  onChange,
  expandTrigger = "click",
  changeOnSelect = false,
  displayRender,
  placeholder = "Select hierarchy path",
  allowClear = true,
  disabled = false,
  size: sizeProp,
  status,
  prefix,
  notFoundContent = "NO OPTIONS",
  className,
  dropdownClassName,
  id,
  onBlur,
}: CascaderProps) {
  const { size: configSize } = useSamaritanConfig();
  const size = sizeProp ?? configSize;
  const sz = CONTROL_SIZE[size];
  const popoverId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const [value, setValue] = useControllableState<string[]>(
    controlledValue,
    defaultValue
  );

  const [open, setOpen] = useState(false);
  const [activePath, setActivePath] = useState<string[]>(value);
  const [focusedCol, setFocusedCol] = useState(0);

  const close = useCallback(() => {
    setOpen(false);
    onBlur?.();
  }, [onBlur]);

  useDismiss(open, containerRef, close, panelRef);

  const selectedOptions = useMemo(
    () => resolveOptionPath(options, value),
    [options, value]
  );

  const columns = useMemo(
    () => buildColumns(options, activePath),
    [options, activePath]
  );

  const commitSelection = useCallback(
    (nextPath: string[]) => {
      const resolved = resolveOptionPath(options, nextPath);
      setValue(nextPath);
      onChange?.(nextPath, resolved);
    },
    [options, setValue, onChange]
  );

  const openDropdown = useCallback(() => {
    if (disabled) return;
    samaritanAudio.play("aperture");
    setActivePath(value);
    setFocusedCol(Math.max(0, value.length - 1));
    setOpen(true);
  }, [disabled, value]);

  const handleOptionClick = (colIdx: number, opt: CascaderOption) => {
    if (opt.disabled) return;
    const nextPath = [...activePath.slice(0, colIdx), opt.value];
    setActivePath(nextPath);

    const hasChildren = Boolean(opt.children && opt.children.length > 0);
    if (!hasChildren) {
      samaritanAudio.play("lock");
      commitSelection(nextPath);
      close();
    } else {
      samaritanAudio.play("click");
      setFocusedCol(colIdx + 1);
      if (changeOnSelect) {
        commitSelection(nextPath);
      }
    }
  };

  const handleOptionHover = (colIdx: number, opt: CascaderOption) => {
    if (expandTrigger !== "hover" || opt.disabled) return;
    if (opt.children && opt.children.length > 0) {
      const nextPath = [...activePath.slice(0, colIdx), opt.value];
      setActivePath(nextPath);
      setFocusedCol(colIdx);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    samaritanAudio.play("click");
    setActivePath([]);
    setFocusedCol(0);
    commitSelection([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (!open) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        openDropdown();
      }
      return;
    }

    const safeColIdx = Math.min(focusedCol, columns.length - 1);
    const colOptions = columns[safeColIdx] ?? [];
    const currentKey = activePath[safeColIdx];
    const currentIdx = colOptions.findIndex((o) => o.value === currentKey);

    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (colOptions.length === 0) return;
      for (let step = 1; step <= colOptions.length; step++) {
        const nextIdx =
          currentIdx === -1
            ? (step - 1) % colOptions.length
            : (currentIdx + step) % colOptions.length;
        const candidate = colOptions[nextIdx];
        if (candidate && !candidate.disabled) {
          setActivePath([...activePath.slice(0, safeColIdx), candidate.value]);
          break;
        }
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (colOptions.length === 0) return;
      for (let step = 1; step <= colOptions.length; step++) {
        const nextIdx =
          currentIdx === -1
            ? colOptions.length - step
            : (currentIdx - step + colOptions.length) % colOptions.length;
        const candidate = colOptions[nextIdx];
        if (candidate && !candidate.disabled) {
          setActivePath([...activePath.slice(0, safeColIdx), candidate.value]);
          break;
        }
      }
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      const selected = colOptions[currentIdx];
      if (selected?.children && selected.children.length > 0) {
        const firstEnabled = selected.children.find((c) => !c.disabled);
        setFocusedCol(safeColIdx + 1);
        if (firstEnabled) {
          setActivePath([
            ...activePath.slice(0, safeColIdx + 1),
            firstEnabled.value,
          ]);
        }
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (safeColIdx > 0) {
        setFocusedCol(safeColIdx - 1);
        setActivePath(activePath.slice(0, safeColIdx));
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = colOptions[currentIdx];
      if (target && !target.disabled) {
        handleOptionClick(safeColIdx, target);
      }
    }
  };

  const renderedDisplay = useMemo(() => {
    if (selectedOptions.length === 0) return null;
    const labels = selectedOptions.map((o) => o.label);
    if (displayRender) {
      return displayRender(labels, selectedOptions);
    }
    return (
      <span className="inline-flex min-w-0 items-center gap-1 truncate">
        {labels.map((lbl, idx) => (
          <React.Fragment key={selectedOptions[idx].value}>
            {idx > 0 && (
              <span
                aria-hidden="true"
                className="sam-font-mono text-[11px] text-[var(--sam-text-tertiary)]"
              >
                /
              </span>
            )}
            <span
              className={cn(
                "truncate",
                idx === labels.length - 1
                  ? "font-medium text-[var(--sam-text-primary)]"
                  : "text-[var(--sam-text-secondary)]"
              )}
            >
              {lbl}
            </span>
          </React.Fragment>
        ))}
      </span>
    );
  }, [selectedOptions, displayRender]);

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <div
        id={id}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={open}
        aria-controls={popoverId}
        aria-disabled={disabled}
        aria-invalid={status === "error" || undefined}
        data-focused={open ? "true" : undefined}
        onClick={() => {
          if (disabled) return;
          if (open) close();
          else openDropdown();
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
        {prefix && (
          <span className="flex shrink-0 items-center text-[var(--sam-text-tertiary)]">
            {prefix}
          </span>
        )}

        <div className={cn("sam-font-sans min-w-0 flex-1 truncate", sz.text)}>
          {renderedDisplay ?? (
            <span className="text-[var(--sam-text-tertiary)]">
              {placeholder}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1 text-[var(--sam-text-tertiary)]">
          {allowClear && !disabled && value.length > 0 && (
            <button
              type="button"
              tabIndex={-1}
              aria-label="Clear selection"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleClear}
              className="p-0.5 transition-colors hover:text-[var(--sam-text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 transition-transform duration-150",
              open && "rotate-180 text-[var(--sam-accent-text)]"
            )}
          />
        </div>
      </div>

      <FloatingPortal open={open} anchorRef={containerRef} panelRef={panelRef}>
        <motion.div
          id={popoverId}
          role="menu"
          {...APERTURE_POPOVER_MOTION}
          style={{ transformOrigin: "top left" }}
          className={cn(
            "max-w-[min(92vw,720px)] overflow-x-auto rounded-[var(--sam-radius-md)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] shadow-[var(--sam-shadow-md)]",
            dropdownClassName
          )}
        >
            {options.length === 0 ? (
              <div className="sam-font-mono px-5 py-6 text-center text-[11px] uppercase tracking-[0.08em] text-[var(--sam-text-tertiary)]">
                {notFoundContent}
              </div>
            ) : (
              <div className="flex items-stretch divide-x divide-[var(--sam-border-subtle)]">
                {columns.map((col, colIdx) => (
                  <motion.div
                    key={`col-${colIdx}-${activePath.slice(0, colIdx).join("/")}`}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={SAMARITAN_TRANSITIONS.micro}
                    className="flex max-h-64 min-w-[168px] flex-col overflow-y-auto p-1"
                  >
                    <div className="sam-font-mono mb-1 flex items-center justify-between rounded-[var(--sam-radius-xs)] bg-[var(--sam-bg-subtle)] px-2 py-1 text-[9px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)]">
                      <span>LVL 0{colIdx + 1}</span>
                      <span>{col.length}</span>
                    </div>

                    <div className="space-y-0.5">
                      {col.map((opt) => {
                        const isInActive = activePath[colIdx] === opt.value;
                        const isCommitted =
                          value[colIdx] === opt.value &&
                          value.slice(0, colIdx).join("/") ===
                            activePath.slice(0, colIdx).join("/");
                        const hasChildren = Boolean(
                          opt.children && opt.children.length > 0
                        );

                        return (
                          <div
                            key={opt.value}
                            role="menuitem"
                            aria-disabled={opt.disabled}
                            onMouseEnter={() => handleOptionHover(colIdx, opt)}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              handleOptionClick(colIdx, opt);
                            }}
                            className={cn(
                              "sam-font-sans flex cursor-pointer items-center justify-between gap-2 rounded-[var(--sam-radius-xs)] px-2.5 py-1.5 text-[13px] transition-colors duration-100",
                              isInActive
                                ? "bg-[var(--sam-accent-soft)] font-medium text-[var(--sam-text-primary)]"
                                : "text-[var(--sam-text-primary)] hover:bg-[var(--sam-bg-hover)]",
                              opt.disabled &&
                                "cursor-not-allowed text-[var(--sam-text-disabled)] opacity-45 hover:bg-transparent"
                            )}
                          >
                            <span className="truncate">{opt.label}</span>
                            {hasChildren ? (
                              <ChevronRight
                                className={cn(
                                  "h-3.5 w-3.5 shrink-0",
                                  isInActive
                                    ? "text-[var(--sam-accent-text)]"
                                    : "text-[var(--sam-text-tertiary)]"
                                )}
                              />
                            ) : isCommitted ? (
                              <Check
                                className="h-3.5 w-3.5 shrink-0 text-[var(--sam-accent-text)]"
                                strokeWidth={2.5}
                              />
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
        </motion.div>
      </FloatingPortal>
    </div>
  );
}
