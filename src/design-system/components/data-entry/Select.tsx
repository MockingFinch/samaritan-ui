"use client";

import React, { useCallback, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Loader2, Search, X } from "lucide-react";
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
  useDismiss,
} from "./_shared";

export type SelectRawValue = string | number;

export interface SelectOption {
  value: SelectRawValue;
  label: React.ReactNode;
  group?: string;
  disabled?: boolean;
  description?: string;
}

export interface SelectBaseProps {
  options?: SelectOption[];
  showSearch?: boolean;
  allowClear?: boolean;
  placeholder?: string;
  maxTagCount?: number;
  size?: ComponentSize;
  status?: FieldStatus;
  disabled?: boolean;
  loading?: boolean;
  notFoundContent?: React.ReactNode;
  prefix?: React.ReactNode;
  filterOption?: (input: string, option: SelectOption) => boolean;
  className?: string;
  dropdownClassName?: string;
  id?: string;
  onBlur?: () => void;
}

export interface SelectSingleProps extends SelectBaseProps {
  mode?: "single";
  value?: SelectRawValue | null;
  defaultValue?: SelectRawValue | null;
  onChange?: (value: SelectRawValue | undefined, option?: SelectOption) => void;
}

export interface SelectMultipleProps extends SelectBaseProps {
  mode: "multiple";
  value?: SelectRawValue[];
  defaultValue?: SelectRawValue[];
  onChange?: (value: SelectRawValue[], options?: SelectOption[]) => void;
}

export type SelectProps = SelectSingleProps | SelectMultipleProps;

export function Select(props: SelectProps) {
  const {
    options = [],
    showSearch = false,
    allowClear = false,
    placeholder = "Select option",
    maxTagCount,
    size: sizeProp,
    status,
    disabled = false,
    loading = false,
    notFoundContent = "NO MATCHING RECORDS",
    prefix,
    filterOption,
    className,
    dropdownClassName,
    id,
    onBlur,
  } = props;

  const isMultiple = props.mode === "multiple";
  const { size: configSize } = useSamaritanConfig();
  const size = sizeProp ?? configSize;
  const sz = CONTROL_SIZE[size];
  const listId = useId();

  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [uncontrolledSingle, setUncontrolledSingle] = useState<
    SelectRawValue | undefined
  >(() =>
    !isMultiple && props.defaultValue != null ? props.defaultValue : undefined
  );
  const [uncontrolledMulti, setUncontrolledMulti] = useState<SelectRawValue[]>(
    () => (isMultiple && props.defaultValue ? props.defaultValue : [])
  );

  const selectedValues: SelectRawValue[] = useMemo(() => {
    if (isMultiple) {
      return props.value !== undefined ? props.value : uncontrolledMulti;
    }
    const v =
      props.value !== undefined ? props.value : uncontrolledSingle;
    return v !== undefined && v !== null ? [v] : [];
  }, [isMultiple, props.value, uncontrolledMulti, uncontrolledSingle]);

  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const optionMap = useMemo(() => {
    const map = new Map<SelectRawValue, SelectOption>();
    options.forEach((o) => map.set(o.value, o));
    return map;
  }, [options]);

  const close = useCallback(() => {
    setOpen(false);
    setSearchQuery("");
    setActiveIndex(0);
    onBlur?.();
  }, [onBlur]);

  useDismiss(open, containerRef, close, panelRef);

  const filteredOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => {
      if (filterOption) return filterOption(searchQuery, opt);
      const labelStr = typeof opt.label === "string" ? opt.label : "";
      return (
        String(opt.value).toLowerCase().includes(q) ||
        labelStr.toLowerCase().includes(q) ||
        (opt.description?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [options, searchQuery, filterOption]);

  const groupedSections = useMemo(() => {
    const groups: Array<{
      group: string | null;
      items: Array<{ opt: SelectOption; flatIdx: number }>;
    }> = [];
    const map = new Map<
      string | null,
      Array<{ opt: SelectOption; flatIdx: number }>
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

  const emitSingle = useCallback(
    (next: SelectRawValue | undefined) => {
      if (isMultiple) return;
      if (props.value === undefined) {
        setUncontrolledSingle(next);
      }
      props.onChange?.(next, next !== undefined ? optionMap.get(next) : undefined);
    },
    [isMultiple, props, optionMap]
  );

  const emitMulti = useCallback(
    (next: SelectRawValue[]) => {
      if (!isMultiple) return;
      if (props.value === undefined) {
        setUncontrolledMulti(next);
      }
      const nextOpts = next
        .map((v) => optionMap.get(v))
        .filter((o): o is SelectOption => Boolean(o));
      props.onChange?.(next, nextOpts);
    },
    [isMultiple, props, optionMap]
  );

  const handleSelectOption = useCallback(
    (opt: SelectOption) => {
      if (opt.disabled) return;
      samaritanAudio.play("click");
      if (isMultiple) {
        const exists = selectedValues.includes(opt.value);
        const next = exists
          ? selectedValues.filter((v) => v !== opt.value)
          : [...selectedValues, opt.value];
        emitMulti(next);
        setSearchQuery("");
        searchInputRef.current?.focus();
      } else {
        emitSingle(opt.value);
        close();
      }
    },
    [isMultiple, selectedValues, emitMulti, emitSingle, close]
  );

  const removeTag = useCallback(
    (val: SelectRawValue, e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (disabled || !isMultiple) return;
      samaritanAudio.play("click");
      emitMulti(selectedValues.filter((v) => v !== val));
    },
    [disabled, isMultiple, selectedValues, emitMulti]
  );

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    samaritanAudio.play("click");
    if (isMultiple) {
      emitMulti([]);
    } else {
      emitSingle(undefined);
    }
    setSearchQuery("");
  };

  const openDropdown = () => {
    if (disabled) return;
    if (!open) {
      samaritanAudio.play("aperture");
      setOpen(true);
      setActiveIndex(0);
      setTimeout(() => searchInputRef.current?.focus(), 0);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        openDropdown();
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
        openDropdown();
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
      } else if (!open) {
        e.preventDefault();
        openDropdown();
      }
    } else if (e.key === "Escape") {
      if (open) {
        e.preventDefault();
        close();
      }
    } else if (
      e.key === "Backspace" &&
      isMultiple &&
      searchQuery === "" &&
      selectedValues.length > 0
    ) {
      emitMulti(selectedValues.slice(0, -1));
    }
  };

  const visibleTags =
    isMultiple && maxTagCount !== undefined
      ? selectedValues.slice(0, maxTagCount)
      : selectedValues;
  const overflowCount =
    isMultiple && maxTagCount !== undefined
      ? Math.max(0, selectedValues.length - maxTagCount)
      : 0;

  const singleOption =
    !isMultiple && selectedValues[0] !== undefined
      ? optionMap.get(selectedValues[0])
      : undefined;

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      {/* Trigger */}
      <div
        id={id}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={open}
        aria-controls={listId}
        aria-disabled={disabled}
        aria-invalid={status === "error" || undefined}
        data-focused={open ? "true" : undefined}
        onClick={() => {
          if (disabled) return;
          if (open && !showSearch) {
            close();
          } else {
            openDropdown();
          }
        }}
        onKeyDown={handleKeyDown}
        className={cn(
          "sam-focus-underline relative flex w-full items-center justify-between gap-2 rounded-[var(--sam-radius-sm)] border bg-[var(--sam-bg-input)] shadow-[var(--sam-shadow-input)] transition-colors duration-150 focus:outline-none",
          isMultiple ? cn(sz.minHeight, "py-1") : sz.height,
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

        <div
          className={cn(
            "flex min-w-0 flex-1 items-center gap-1.5",
            isMultiple ? "flex-wrap" : "flex-nowrap"
          )}
        >

          {isMultiple ? (
            <>
              <AnimatePresence initial={false}>
                {visibleTags.map((val) => {
                  const opt = optionMap.get(val);
                  return (
                    <motion.span
                      key={String(val)}
                      layout
                      initial={{ opacity: 0, scale: 0.86 }}
                      animate={{
                        opacity: 1,
                        scale: 1,
                        transition: SAMARITAN_TRANSITIONS.aperture,
                      }}
                      exit={{
                        opacity: 0,
                        scale: 0.82,
                        transition: SAMARITAN_TRANSITIONS.exit,
                      }}
                      className={cn(
                        "sam-font-sans inline-flex max-w-full items-center gap-1 rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-primary)]",
                        sz.tag
                      )}
                    >
                      <span className="truncate">
                        {opt ? opt.label : String(val)}
                      </span>
                      {!disabled && (
                        <button
                          type="button"
                          tabIndex={-1}
                          aria-label={`Remove ${String(val)}`}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={(e) => removeTag(val, e)}
                          className="shrink-0 text-[var(--sam-text-tertiary)] transition-colors hover:text-[var(--sam-accent)]"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </motion.span>
                  );
                })}
              </AnimatePresence>

              {overflowCount > 0 && (
                <span
                  className={cn(
                    "sam-font-telemetry inline-flex items-center border border-[var(--sam-accent-border)] bg-[var(--sam-accent-soft)] text-[var(--sam-accent)]",
                    sz.tag
                  )}
                >
                  +{overflowCount}
                </span>
              )}

              {selectedValues.length === 0 && !showSearch && (
                <span
                  className={cn(
                    "sam-font-sans truncate text-[var(--sam-text-tertiary)]",
                    sz.text
                  )}
                >
                  {placeholder}
                </span>
              )}

              {showSearch && (
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  disabled={disabled}
                  placeholder={selectedValues.length === 0 ? placeholder : ""}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setActiveIndex(0);
                    if (!open) setOpen(true);
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!open) openDropdown();
                  }}
                  className={cn(
                    "sam-font-sans min-w-[48px] flex-1 bg-transparent text-[var(--sam-text-primary)] placeholder:text-[var(--sam-text-tertiary)] focus:outline-none",
                    sz.text
                  )}
                />
              )}
            </>
          ) : showSearch && open ? (
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              disabled={disabled}
              placeholder={
                singleOption && typeof singleOption.label === "string"
                  ? singleOption.label
                  : placeholder
              }
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setActiveIndex(0);
              }}
              onClick={(e) => e.stopPropagation()}
              className={cn(
                "sam-font-sans h-full w-full min-w-0 bg-transparent text-[var(--sam-text-primary)] placeholder:text-[var(--sam-text-tertiary)] focus:outline-none",
                sz.text
              )}
            />
          ) : singleOption ? (
            <span
              className={cn(
                "sam-font-sans truncate text-[var(--sam-text-primary)]",
                sz.text
              )}
            >
              {singleOption.label}
            </span>
          ) : (
            <span
              className={cn(
                "sam-font-sans truncate text-[var(--sam-text-tertiary)]",
                sz.text
              )}
            >
              {placeholder}
            </span>
          )}
        </div>

        {/* Trailing Controls */}
        <div className="flex shrink-0 items-center gap-1 text-[var(--sam-text-tertiary)]">
          {allowClear && !disabled && selectedValues.length > 0 && (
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
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-sam-spin text-[var(--sam-accent)]" />
          ) : showSearch && open ? (
            <Search className="h-3.5 w-3.5 text-[var(--sam-accent)]" />
          ) : (
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 transition-transform duration-200",
                open && "rotate-180 text-[var(--sam-accent)]"
              )}
            />
          )}
        </div>
      </div>

      {/* Silky Aperture Dropdown */}
      <FloatingPortal open={open} anchorRef={containerRef} panelRef={panelRef} matchWidth>
        <motion.div
          id={listId}
          role="listbox"
          aria-multiselectable={isMultiple || undefined}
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
                <div key={section.group ?? `group-${sIdx}`} className="space-y-0.5">
                  {section.group && (
                    <div className="sam-font-mono mt-1 first:mt-0 rounded-[var(--sam-radius-xs)] bg-[var(--sam-bg-subtle)] px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]">
                      {section.group}
                    </div>
                  )}
                  {section.items.map(({ opt, flatIdx }) => {
                    const isSelected = selectedValues.includes(opt.value);
                    const isActive = flatIdx === activeIndex;
                    return (
                      <div
                        key={String(opt.value)}
                        role="option"
                        aria-selected={isSelected}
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
                          isActive && !isSelected && "bg-[var(--sam-bg-hover)]",
                          isSelected &&
                            "bg-[var(--sam-accent-soft)] font-medium text-[var(--sam-text-primary)]",
                          opt.disabled &&
                            "cursor-not-allowed text-[var(--sam-text-disabled)] opacity-45"
                        )}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate">{opt.label}</div>
                          {opt.description && (
                            <div className="truncate text-[11px] text-[var(--sam-text-tertiary)]">
                              {opt.description}
                            </div>
                          )}
                        </div>
                        {isSelected && (
                          <Check
                            className="h-3.5 w-3.5 shrink-0 text-[var(--sam-accent)]"
                            strokeWidth={2.5}
                          />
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
