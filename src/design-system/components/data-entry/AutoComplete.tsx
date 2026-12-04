"use client";

import React, { useCallback, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Search, X } from "lucide-react";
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

export interface AutoCompleteOption {
  value: string;
  label?: React.ReactNode;
  group?: string;
  disabled?: boolean;
  description?: string;
}

export interface AutoCompleteProps {
  options?: AutoCompleteOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSelect?: (value: string, option: AutoCompleteOption) => void;
  onSearch?: (value: string) => void;
  filterOption?:
    | boolean
    | ((inputValue: string, option: AutoCompleteOption) => boolean);
  allowClear?: boolean;
  placeholder?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  size?: ComponentSize;
  status?: FieldStatus;
  disabled?: boolean;
  readOnly?: boolean;
  notFoundContent?: React.ReactNode;
  open?: boolean;
  onDropdownVisibleChange?: (open: boolean) => void;
  className?: string;
  dropdownClassName?: string;
  id?: string;
  name?: string;
  onBlur?: () => void;
  onFocus?: () => void;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function renderHighlightedText(text: string, query: string): React.ReactNode {
  const trimmed = query.trim();
  if (!trimmed) return text;
  const regex = new RegExp(`(${escapeRegExp(trimmed)})`, "gi");
  const parts = text.split(regex);
  if (parts.length <= 1) return text;
  return parts.map((part, idx) =>
    part.toLowerCase() === trimmed.toLowerCase() ? (
      <mark
        key={idx}
        className="rounded-[2px] bg-[var(--sam-accent-soft)] px-0.5 font-semibold text-[var(--sam-accent-text)]"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export function AutoComplete({
  options = [],
  value: controlledValue,
  defaultValue = "",
  onChange,
  onSelect,
  onSearch,
  filterOption = true,
  allowClear = false,
  placeholder = "Type to search...",
  prefix,
  suffix,
  size: sizeProp,
  status,
  disabled = false,
  readOnly = false,
  notFoundContent = "NO MATCHING ENTRIES",
  open: controlledOpen,
  onDropdownVisibleChange,
  className,
  dropdownClassName,
  id,
  name,
  onBlur,
  onFocus,
}: AutoCompleteProps) {
  const { size: configSize } = useSamaritanConfig();
  const size = sizeProp ?? configSize;
  const sz = CONTROL_SIZE[size];
  const listId = useId();

  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [value, setValue] = useControllableState<string>(
    controlledValue,
    defaultValue,
    onChange
  );

  const [open, setOpen] = useControllableState<boolean>(
    controlledOpen,
    false,
    onDropdownVisibleChange
  );

  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const close = useCallback(() => {
    setOpen(false);
    setActiveIndex(0);
  }, [setOpen]);

  useDismiss(open, containerRef, close, panelRef);

  const filteredOptions = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q || filterOption === false) return options;
    return options.filter((opt) => {
      if (typeof filterOption === "function") {
        return filterOption(value, opt);
      }
      const labelStr = typeof opt.label === "string" ? opt.label : "";
      return (
        opt.value.toLowerCase().includes(q) ||
        labelStr.toLowerCase().includes(q) ||
        (opt.description?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [options, value, filterOption]);

  const groupedSections = useMemo(() => {
    const groups: Array<{
      group: string | null;
      items: Array<{ opt: AutoCompleteOption; flatIdx: number }>;
    }> = [];
    const map = new Map<
      string | null,
      Array<{ opt: AutoCompleteOption; flatIdx: number }>
    >();

    filteredOptions.forEach((opt, flatIdx) => {
      const key = opt.group ?? null;
      let bucket = map.get(key);
      if (!bucket) {
        bucket = [];
        map.set(key, bucket);
        groups.push({ group: key, items: bucket });
      }
      bucket.push({ opt, flatIdx });
    });

    return groups;
  }, [filteredOptions]);

  const handleSelectOption = useCallback(
    (opt: AutoCompleteOption) => {
      if (opt.disabled) return;
      samaritanAudio.play("click");
      setValue(opt.value);
      onSelect?.(opt.value, opt);
      close();
    },
    [setValue, onSelect, close]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    setValue(next);
    onSearch?.(next);
    setActiveIndex(0);
    if (!open && !disabled && !readOnly) {
      setOpen(true);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled || readOnly) return;
    samaritanAudio.play("click");
    setValue("");
    onSearch?.("");
    setActiveIndex(0);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled || readOnly) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        samaritanAudio.play("aperture");
        setOpen(true);
        setActiveIndex(0);
        return;
      }
      setActiveIndex((prev) => {
        if (filteredOptions.length === 0) return 0;
        for (let step = 1; step <= filteredOptions.length; step++) {
          const next = (prev + step) % filteredOptions.length;
          if (!filteredOptions[next]?.disabled) return next;
        }
        return prev;
      });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        samaritanAudio.play("aperture");
        setOpen(true);
        setActiveIndex(Math.max(0, filteredOptions.length - 1));
        return;
      }
      setActiveIndex((prev) => {
        if (filteredOptions.length === 0) return 0;
        for (let step = 1; step <= filteredOptions.length; step++) {
          const next =
            (prev - step + filteredOptions.length) % filteredOptions.length;
          if (!filteredOptions[next]?.disabled) return next;
        }
        return prev;
      });
    } else if (e.key === "Enter") {
      if (open && filteredOptions[activeIndex]) {
        e.preventDefault();
        handleSelectOption(filteredOptions[activeIndex]);
      }
    } else if (e.key === "Escape") {
      if (open) {
        e.preventDefault();
        close();
      }
    }
  };

  const showClear = allowClear && !disabled && !readOnly && value.length > 0;

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <div
        data-focused={focused || open ? "true" : undefined}
        className={cn(
          "sam-focus-underline relative flex w-full items-center gap-2 rounded-[var(--sam-radius-sm)] border bg-[var(--sam-bg-input)] shadow-[var(--sam-shadow-input)] transition-colors duration-150",
          sz.height,
          sz.px,
          getStatusBorderClass(status),
          disabled &&
            "cursor-not-allowed bg-[var(--sam-bg-subtle)] text-[var(--sam-text-disabled)] opacity-75 shadow-none hover:border-[var(--sam-border-control)]"
        )}
      >
        {prefix !== undefined ? (
          <span className="flex shrink-0 items-center text-[var(--sam-text-tertiary)]">
            {prefix}
          </span>
        ) : (
          <Search
            className={cn(
              "shrink-0 transition-colors duration-150",
              sz.icon,
              focused || open
                ? "text-[var(--sam-accent-text)]"
                : "text-[var(--sam-text-tertiary)]"
            )}
          />
        )}

        <input
          ref={inputRef}
          id={id}
          name={name}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-invalid={status === "error" || undefined}
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            setFocused(true);
            if (!disabled && !readOnly && options.length > 0) {
              setOpen(true);
            }
            onFocus?.();
          }}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          className={cn(
            "sam-font-sans h-full w-full min-w-0 bg-transparent text-[var(--sam-text-primary)] placeholder:text-[var(--sam-text-tertiary)] focus:outline-none disabled:cursor-not-allowed disabled:text-[var(--sam-text-disabled)]",
            sz.text
          )}
        />

        {showClear && (
          <button
            type="button"
            tabIndex={-1}
            aria-label="Clear input"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleClear}
            className="flex shrink-0 items-center justify-center p-0.5 text-[var(--sam-text-tertiary)] transition-colors hover:text-[var(--sam-text-primary)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        {suffix && (
          <span className="flex shrink-0 items-center text-[var(--sam-text-tertiary)]">
            {suffix}
          </span>
        )}
      </div>

      <FloatingPortal open={open} anchorRef={containerRef} panelRef={panelRef} matchWidth>
        <motion.div
          id={listId}
          role="listbox"
          {...APERTURE_POPOVER_MOTION}
          style={{ transformOrigin: "top center" }}
          className={cn(
            "max-h-64 w-full overflow-y-auto rounded-[var(--sam-radius-md)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] p-1 shadow-[var(--sam-shadow-md)]",
            dropdownClassName
          )}
        >
            {filteredOptions.length === 0 ? (
              <div className="sam-font-mono px-3 py-5 text-center text-[11px] uppercase tracking-[0.08em] text-[var(--sam-text-tertiary)]">
                {notFoundContent}
              </div>
            ) : (
              groupedSections.map((section, sIdx) => (
                <div
                  key={section.group ?? `group-${sIdx}`}
                  className="space-y-0.5"
                >
                  {section.group && (
                    <div className="sam-font-mono mt-1 first:mt-0 rounded-[var(--sam-radius-xs)] bg-[var(--sam-bg-subtle)] px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]">
                      {section.group}
                    </div>
                  )}

                  {section.items.map(({ opt, flatIdx }) => {
                    const isActive = flatIdx === activeIndex;
                    const isExact = opt.value === value;
                    const displayLabel =
                      opt.label === undefined
                        ? renderHighlightedText(opt.value, value)
                        : typeof opt.label === "string"
                          ? renderHighlightedText(opt.label, value)
                          : opt.label;

                    return (
                      <div
                        key={opt.value}
                        role="option"
                        aria-selected={isExact}
                        aria-disabled={opt.disabled}
                        onMouseEnter={() =>
                          !opt.disabled && setActiveIndex(flatIdx)
                        }
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleSelectOption(opt);
                        }}
                        className={cn(
                          "sam-font-sans flex cursor-pointer items-center justify-between gap-2 rounded-[var(--sam-radius-xs)] px-2.5 py-2 text-[13px] transition-colors duration-100",
                          isActive && !isExact && "bg-[var(--sam-bg-hover)]",
                          isExact &&
                            "bg-[var(--sam-accent-soft)] font-medium text-[var(--sam-text-primary)]",
                          opt.disabled &&
                            "cursor-not-allowed text-[var(--sam-text-disabled)] opacity-45"
                        )}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[var(--sam-text-primary)]">
                            {displayLabel}
                          </div>
                          {opt.description && (
                            <div className="truncate text-[11px] text-[var(--sam-text-tertiary)]">
                              {opt.description}
                            </div>
                          )}
                        </div>
                        {opt.label !== undefined &&
                          typeof opt.label === "string" &&
                          opt.label !== opt.value && (
                            <span className="sam-font-telemetry shrink-0 text-[11px] text-[var(--sam-text-tertiary)]">
                              {opt.value}
                            </span>
                          )}
                      </div>
                    );
                  })}
                </div>
              ))
            )}
        </motion.div>
      </FloatingPortal>
    </div>
  );
}
