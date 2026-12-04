"use client";

import React, { useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_EASING, SAMARITAN_SPRINGS } from "../../tokens/motion";
import type { ComponentSize } from "../../types";

export interface CollapseItem {
  key: string;
  label: ReactNode;
  children: ReactNode;
  extra?: ReactNode;
  disabled?: boolean;
  showArrow?: boolean;
}

export interface CollapseProps {
  items: CollapseItem[];
  accordion?: boolean;
  activeKey?: string | string[];
  defaultActiveKey?: string | string[];
  onChange?: (keys: string[]) => void;
  bordered?: boolean;
  ghost?: boolean;
  expandIconPosition?: "start" | "end";
  size?: ComponentSize;
  className?: string;
}

const HEADER_PADDING: Record<ComponentSize, string> = {
  sm: "px-3 py-2 text-xs",
  md: "px-4 py-2.5 text-[13px]",
  lg: "px-5 py-3.5 text-sm",
};

const CONTENT_PADDING: Record<ComponentSize, string> = {
  sm: "px-3 py-2.5 text-xs",
  md: "px-4 py-3.5 text-[13px]",
  lg: "px-5 py-4 text-sm",
};

function toKeyArray(keys?: string | string[]): string[] {
  if (keys === undefined) return [];
  return Array.isArray(keys) ? keys : [keys];
}

export function Collapse({
  items,
  accordion = false,
  activeKey: controlledKey,
  defaultActiveKey,
  onChange,
  bordered = true,
  ghost = false,
  expandIconPosition = "start",
  size: propSize,
  className,
}: CollapseProps) {
  const { size: configSize } = useSamaritanConfig();
  const size = propSize ?? configSize;
  const instanceId = useId();

  const [internalKeys, setInternalKeys] = useState<string[]>(() => {
    const initial = toKeyArray(defaultActiveKey);
    return accordion && initial.length > 1 ? [initial[0]] : initial;
  });

  const activeKeys =
    controlledKey !== undefined ? toKeyArray(controlledKey) : internalKeys;

  const toggleItem = (key: string, disabled?: boolean) => {
    if (disabled) return;
    samaritanAudio.play("click");

    const isOpen = activeKeys.includes(key);
    let nextKeys: string[];

    if (accordion) {
      nextKeys = isOpen ? [] : [key];
    } else {
      nextKeys = isOpen
        ? activeKeys.filter((k) => k !== key)
        : [...activeKeys, key];
    }

    if (controlledKey === undefined) {
      setInternalKeys(nextKeys);
    }
    onChange?.(nextKeys);
  };

  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-[var(--sam-radius-md)]",
        !ghost && "bg-[var(--sam-bg-surface)]",
        !ghost && bordered && "border border-[var(--sam-border)]",
        !ghost && "divide-y divide-[var(--sam-border)]",
        ghost && "divide-y divide-[var(--sam-border-subtle)] bg-transparent",
        className
      )}
    >
      {items.map((item) => {
        const isOpen = activeKeys.includes(item.key);
        const showArrow = item.showArrow !== false;
        const headerId = `sam-collapse-header-${instanceId}-${item.key}`;
        const panelId = `sam-collapse-panel-${instanceId}-${item.key}`;

        const chevron = showArrow ? (
          <motion.span
            aria-hidden="true"
            animate={{ rotate: isOpen ? 90 : 0 }}
            transition={SAMARITAN_SPRINGS.tactile}
            className={cn(
              "inline-flex shrink-0 items-center justify-center transition-colors",
              isOpen
                ? "text-[var(--sam-accent-text)]"
                : "text-[var(--sam-text-tertiary)]"
            )}
          >
            <ChevronRight className="h-4 w-4" />
          </motion.span>
        ) : null;

        return (
          <div key={item.key} className="relative">
            {/* Active left crimson accent rail */}
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{ scaleY: isOpen ? 1 : 0, opacity: isOpen ? 1 : 0 }}
              transition={SAMARITAN_SPRINGS.indicator}
              style={{ transformOrigin: "top" }}
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[2px] bg-[var(--sam-accent)]"
            />

            <button
              id={headerId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              disabled={item.disabled}
              onClick={() => toggleItem(item.key, item.disabled)}
              className={cn(
                "flex w-full select-none items-center justify-between gap-3 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--sam-border-focus)]",
                HEADER_PADDING[size],
                ghost
                  ? "bg-transparent hover:bg-[var(--sam-bg-hover)]/50"
                  : isOpen
                    ? "bg-[var(--sam-bg-header)]"
                    : "bg-[var(--sam-bg-header)]/55 hover:bg-[var(--sam-bg-header)]",
                item.disabled
                  ? "cursor-not-allowed opacity-45"
                  : "cursor-pointer"
              )}
            >
              <span className="flex min-w-0 flex-1 items-center gap-2.5">
                {expandIconPosition === "start" && chevron}
                <span className="truncate sam-font-sans font-semibold text-[var(--sam-text-primary)]">
                  {item.label}
                </span>
              </span>

              <span className="flex shrink-0 items-center gap-2.5">
                {item.extra && (
                  <span
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center text-xs text-[var(--sam-text-secondary)]"
                  >
                    {item.extra}
                  </span>
                )}
                {expandIconPosition === "end" && chevron}
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key={panelId}
                  id={panelId}
                  role="region"
                  aria-labelledby={headerId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{
                    height: "auto",
                    opacity: 1,
                    transition: {
                      height: { duration: 0.2, ease: SAMARITAN_EASING.fluid },
                      opacity: { duration: 0.16, ease: SAMARITAN_EASING.fluid },
                    },
                  }}
                  exit={{
                    height: 0,
                    opacity: 0,
                    transition: {
                      height: { duration: 0.19, ease: SAMARITAN_EASING.exit },
                      opacity: { duration: 0.14, ease: SAMARITAN_EASING.exit },
                    },
                  }}
                  className="overflow-hidden"
                >
                  <div
                    className={cn(
                      "leading-relaxed text-[var(--sam-text-secondary)]",
                      !ghost &&
                        "border-t border-[var(--sam-border-subtle)] bg-[var(--sam-bg-surface)]",
                      CONTENT_PADDING[size]
                    )}
                  >
                    {item.children}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
