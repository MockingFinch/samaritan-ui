"use client";

import React, { useCallback, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { AtSign } from "lucide-react";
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

export interface MentionOption {
  value: string;
  label?: string;
  role?: string;
  disabled?: boolean;
}

export interface MentionsProps {
  options: MentionOption[];
  prefix?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSelect?: (option: MentionOption, prefix: string) => void;
  placeholder?: string;
  rows?: number;
  size?: ComponentSize;
  status?: FieldStatus;
  disabled?: boolean;
  readOnly?: boolean;
  notFoundContent?: React.ReactNode;
  className?: string;
  dropdownClassName?: string;
  id?: string;
  name?: string;
  onFocus?: () => void;
  onBlur?: () => void;
}

interface ActiveTrigger {
  start: number;
  end: number;
  query: string;
}

function detectActiveMention(
  text: string,
  caret: number,
  prefix: string
): ActiveTrigger | null {
  if (!prefix || caret < prefix.length) return null;
  const beforeCaret = text.slice(0, caret);
  const triggerIdx = beforeCaret.lastIndexOf(prefix);
  if (triggerIdx === -1) return null;

  // Trigger must be at start of text or immediately preceded by whitespace
  if (triggerIdx > 0 && !/\s/.test(beforeCaret[triggerIdx - 1])) {
    return null;
  }

  const query = beforeCaret.slice(triggerIdx + prefix.length);
  // Close trigger once user types whitespace
  if (/\s/.test(query)) return null;

  return {
    start: triggerIdx,
    end: caret,
    query,
  };
}

export function Mentions({
  options,
  prefix = "@",
  value: controlledValue,
  defaultValue = "",
  onChange,
  onSelect,
  placeholder = "Type @ to tag an operator or asset...",
  rows = 3,
  size: sizeProp,
  status,
  disabled = false,
  readOnly = false,
  notFoundContent = "NO MATCHING OPERATORS",
  className,
  dropdownClassName,
  id,
  name,
  onFocus,
  onBlur,
}: MentionsProps) {
  const { size: configSize } = useSamaritanConfig();
  const size = sizeProp ?? configSize;
  const sz = CONTROL_SIZE[size];
  const listId = useId();

  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [value, setValue] = useControllableState<string>(
    controlledValue,
    defaultValue,
    onChange
  );

  const [focused, setFocused] = useState(false);
  const [trigger, setTrigger] = useState<ActiveTrigger | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const open = trigger !== null && !disabled && !readOnly;

  const closePopover = useCallback(() => {
    setTrigger(null);
    setActiveIndex(0);
  }, []);

  useDismiss(open, containerRef, closePopover, panelRef);

  const filteredOptions = useMemo(() => {
    if (!trigger) return [];
    const q = trigger.query.toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.value.toLowerCase().includes(q) ||
        (opt.label?.toLowerCase().includes(q) ?? false) ||
        (opt.role?.toLowerCase().includes(q) ?? false)
    );
  }, [options, trigger]);

  const syncTriggerFromCaret = useCallback(
    (text: string, caret: number) => {
      const detected = detectActiveMention(text, caret, prefix);
      if (detected) {
        if (!trigger) {
          samaritanAudio.play("aperture");
        }
        setTrigger(detected);
        setActiveIndex(0);
      } else if (trigger) {
        setTrigger(null);
      }
    },
    [prefix, trigger]
  );

  const insertMention = useCallback(
    (opt: MentionOption) => {
      if (!trigger || opt.disabled) return;
      samaritanAudio.play("lock");
      const before = value.slice(0, trigger.start);
      const after = value.slice(trigger.end);
      const insertion = `${prefix}${opt.value} `;
      const nextValue = `${before}${insertion}${after}`;
      const nextCaret = before.length + insertion.length;

      setValue(nextValue);
      onSelect?.(opt, prefix);
      closePopover();

      requestAnimationFrame(() => {
        const el = textareaRef.current;
        if (el) {
          el.focus();
          el.setSelectionRange(nextCaret, nextCaret);
        }
      });
    },
    [trigger, value, prefix, setValue, onSelect, closePopover]
  );

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextVal = e.target.value;
    const caret = e.target.selectionStart ?? nextVal.length;
    setValue(nextVal);
    syncTriggerFromCaret(nextVal, caret);
  };

  const handleSelectOrClick = () => {
    const el = textareaRef.current;
    if (!el || disabled || readOnly) return;
    syncTriggerFromCaret(el.value, el.selectionStart ?? el.value.length);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!open) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filteredOptions.length === 0) return;
      setActiveIndex((prev) => {
        for (let step = 1; step <= filteredOptions.length; step++) {
          const next = (prev + step) % filteredOptions.length;
          if (!filteredOptions[next]?.disabled) return next;
        }
        return prev;
      });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filteredOptions.length === 0) return;
      setActiveIndex((prev) => {
        for (let step = 1; step <= filteredOptions.length; step++) {
          const next =
            (prev - step + filteredOptions.length) % filteredOptions.length;
          if (!filteredOptions[next]?.disabled) return next;
        }
        return prev;
      });
    } else if (e.key === "Enter" || e.key === "Tab") {
      const candidate = filteredOptions[activeIndex];
      if (candidate && !candidate.disabled) {
        e.preventDefault();
        insertMention(candidate);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      closePopover();
    }
  };

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <div
        data-focused={focused || open ? "true" : undefined}
        className={cn(
          "sam-focus-underline relative w-full rounded-[var(--sam-radius-sm)] border bg-[var(--sam-bg-input)] shadow-[var(--sam-shadow-input)] transition-colors duration-150",
          getStatusBorderClass(status),
          disabled &&
            "cursor-not-allowed bg-[var(--sam-bg-subtle)] opacity-75 shadow-none hover:border-[var(--sam-border-control)]"
        )}
      >
        <textarea
          ref={textareaRef}
          id={id}
          name={name}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-invalid={status === "error" || undefined}
          rows={rows}
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly}
          onChange={handleChange}
          onClick={handleSelectOrClick}
          onKeyUp={(e) => {
            if (
              e.key === "ArrowLeft" ||
              e.key === "ArrowRight" ||
              e.key === "Home" ||
              e.key === "End"
            ) {
              handleSelectOrClick();
            }
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            setFocused(true);
            onFocus?.();
          }}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          className={cn(
            "sam-font-sans block w-full resize-y bg-transparent px-3 py-2 text-[var(--sam-text-primary)] placeholder:text-[var(--sam-text-tertiary)] focus:outline-none disabled:cursor-not-allowed disabled:text-[var(--sam-text-disabled)]",
            sz.text
          )}
        />

        {/* Subtle Prefix Telemetry Badge */}
        <div className="pointer-events-none flex items-center justify-between border-t border-[var(--sam-border-subtle)] px-3 py-1">
          <span className="sam-font-mono inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.08em] text-[var(--sam-text-tertiary)]">
            <AtSign className="h-3 w-3 text-[var(--sam-accent-text)]" />
            TRIGGER: {prefix}
          </span>
          {open && trigger && (
            <span className="sam-font-telemetry text-[10px] text-[var(--sam-accent-text)]">
              QUERY: {prefix}
              {trigger.query}
            </span>
          )}
        </div>
      </div>

      {/* Candidate Mention Popover */}
      <FloatingPortal open={open} anchorRef={containerRef} panelRef={panelRef}>
        <motion.div
          id={listId}
          role="listbox"
          {...APERTURE_POPOVER_MOTION}
          style={{ transformOrigin: "top left" }}
          className={cn(
            "max-h-60 w-[280px] max-w-[90vw] overflow-y-auto rounded-[var(--sam-radius-md)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] p-1 shadow-[var(--sam-shadow-md)]",
            dropdownClassName
          )}
        >
            {filteredOptions.length === 0 ? (
              <div className="sam-font-mono px-3 py-4 text-center text-[11px] uppercase tracking-[0.08em] text-[var(--sam-text-tertiary)]">
                {notFoundContent}
              </div>
            ) : (
              <div className="space-y-0.5">
                {filteredOptions.map((opt, idx) => {
                  const isActive = idx === activeIndex;
                  const initials = (opt.label ?? opt.value)
                    .slice(0, 2)
                    .toUpperCase();

                  return (
                    <div
                      key={opt.value}
                      role="option"
                      aria-selected={isActive}
                      aria-disabled={opt.disabled}
                      onMouseEnter={() => !opt.disabled && setActiveIndex(idx)}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        insertMention(opt);
                      }}
                      className={cn(
                        "flex cursor-pointer items-center justify-between gap-2.5 rounded-[var(--sam-radius-xs)] px-2.5 py-2 transition-colors duration-100",
                        isActive
                          ? "bg-[var(--sam-accent-soft)] text-[var(--sam-text-primary)]"
                          : "text-[var(--sam-text-primary)] hover:bg-[var(--sam-bg-hover)]",
                        opt.disabled &&
                          "cursor-not-allowed text-[var(--sam-text-disabled)] opacity-45"
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className={cn(
                            "sam-font-mono flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--sam-radius-xs)] border text-[10px] font-semibold",
                            isActive
                              ? "border-[var(--sam-accent)] bg-[var(--sam-accent)] text-white"
                              : "border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-secondary)]"
                          )}
                        >
                          {initials}
                        </span>
                        <div className="min-w-0">
                          <div className="sam-font-sans truncate text-[13px] font-medium">
                            {opt.label ?? opt.value}
                          </div>
                          <div className="sam-font-telemetry truncate text-[11px] text-[var(--sam-text-tertiary)]">
                            {prefix}
                            {opt.value}
                          </div>
                        </div>
                      </div>

                      {opt.role && (
                        <span className="sam-font-mono shrink-0 rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] px-1.5 py-0.5 text-[10px] uppercase tracking-[0.06em] text-[var(--sam-text-secondary)]">
                          {opt.role}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
        </motion.div>
      </FloatingPortal>
    </div>
  );
}
