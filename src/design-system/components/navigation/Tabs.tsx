"use client";

import React, { useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, X } from "lucide-react";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_EASING, SAMARITAN_SPRINGS } from "../../tokens/motion";
import type { ComponentSize } from "../../types";

export interface TabItem {
  key: string;
  label: React.ReactNode;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  disabled?: boolean;
  closable?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  activeKey?: string;
  defaultActiveKey?: string;
  onChange?: (activeKey: string) => void;
  type?: "line" | "card" | "editable-card";
  size?: ComponentSize;
  tabBarExtraContent?: React.ReactNode;
  onEdit?: (targetKey: string | null, action: "add" | "remove") => void;
  /** Render Samaritan's signature crimson ▲ beneath the active line tab */
  showIndicatorTriangle?: boolean;
  className?: string;
  panelClassName?: string;
}

const TAB_SIZE: Record<ComponentSize, string> = {
  sm: "h-8 px-3 text-[11px] gap-1.5",
  md: "h-10 px-4 text-xs gap-2",
  lg: "h-11 px-5 text-[13px] gap-2",
};

export function Tabs({
  items,
  activeKey: controlledKey,
  defaultActiveKey,
  onChange,
  type = "line",
  size: propSize,
  tabBarExtraContent,
  onEdit,
  showIndicatorTriangle = true,
  className,
  panelClassName,
}: TabsProps) {
  const { size: configSize } = useSamaritanConfig();
  const size = propSize ?? configSize;
  const instanceId = useId();

  const firstEnabled = useMemo(
    () => items.find((i) => !i.disabled)?.key ?? items[0]?.key ?? "",
    [items]
  );

  const [internalKey, setInternalKey] = useState<string>(
    defaultActiveKey ?? firstEnabled
  );
  const currentKey = controlledKey ?? internalKey;

  const prevIndexRef = useRef<number>(
    Math.max(
      0,
      items.findIndex((i) => i.key === currentKey)
    )
  );
  const [direction, setDirection] = useState<1 | -1>(1);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeIndex = Math.max(
    0,
    items.findIndex((i) => i.key === currentKey)
  );
  const activeItem = items[activeIndex] ?? items[0];

  const selectKey = (nextKey: string) => {
    const nextIdx = items.findIndex((i) => i.key === nextKey);
    if (nextIdx === -1 || items[nextIdx]?.disabled || nextKey === currentKey) {
      return;
    }
    setDirection(nextIdx >= prevIndexRef.current ? 1 : -1);
    prevIndexRef.current = nextIdx;
    samaritanAudio.play("click");
    if (controlledKey === undefined) {
      setInternalKey(nextKey);
    }
    onChange?.(nextKey);
  };

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const enabledIndices = items
      .map((item, i) => (item.disabled ? -1 : i))
      .filter((i) => i !== -1);
    if (enabledIndices.length === 0) return;

    const pos = enabledIndices.indexOf(idx);
    let targetIdx: number | null = null;

    if (e.key === "ArrowRight") {
      targetIdx = enabledIndices[(pos + 1) % enabledIndices.length];
    } else if (e.key === "ArrowLeft") {
      targetIdx =
        enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length];
    } else if (e.key === "Home") {
      targetIdx = enabledIndices[0];
    } else if (e.key === "End") {
      targetIdx = enabledIndices[enabledIndices.length - 1];
    }

    if (targetIdx !== null) {
      e.preventDefault();
      selectKey(items[targetIdx].key);
      tabRefs.current[targetIdx]?.focus();
    }
  };

  const isCard = type === "card" || type === "editable-card";

  return (
    <div className={cn("w-full", className)}>
      {/* Tab Bar */}
      <div
        className={cn(
          "relative flex items-end justify-between gap-3 border-b border-[var(--sam-border)]",
          isCard && "rounded-t-[var(--sam-radius-md)] bg-[var(--sam-bg-header)]/65 px-2 pt-2"
        )}
      >
        <div
          role="tablist"
          aria-orientation="horizontal"
          className={cn(
            "flex items-end overflow-x-auto no-scrollbar",
            isCard ? "gap-1" : "gap-1 sm:gap-2"
          )}
        >
          {items.map((item, idx) => {
            const isActive = item.key === activeItem?.key;
            const canClose =
              type === "editable-card" && item.closable !== false;

            return (
              <button
                key={item.key}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                id={`sam-tab-${instanceId}-${item.key}`}
                aria-selected={isActive}
                aria-controls={`sam-panel-${instanceId}-${item.key}`}
                tabIndex={isActive ? 0 : -1}
                disabled={item.disabled}
                onClick={() => selectKey(item.key)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={cn(
                  "relative inline-flex items-center justify-center whitespace-nowrap select-none sam-font-display font-semibold uppercase tracking-[0.1em] transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--sam-accent)]",
                  TAB_SIZE[size],
                  item.disabled
                    ? "opacity-40 cursor-not-allowed"
                    : "cursor-pointer",
                  isCard
                    ? cn(
                        "rounded-t-[var(--sam-radius-sm)] overflow-hidden border border-b-0 -mb-px",
                        isActive
                          ? "bg-[var(--sam-bg-surface)] border-[var(--sam-border)] text-[var(--sam-text-primary)] z-10"
                          : "bg-[var(--sam-bg-subtle)]/75 border-transparent text-[var(--sam-text-secondary)] hover:text-[var(--sam-text-primary)] hover:bg-[var(--sam-bg-surface)]/70"
                      )
                    : isActive
                      ? "text-[var(--sam-text-primary)]"
                      : "text-[var(--sam-text-secondary)] hover:text-[var(--sam-text-primary)]"
                )}
              >
                {item.icon && (
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center transition-colors duration-150",
                      isActive
                        ? "text-[var(--sam-accent-text)]"
                        : "text-[var(--sam-text-tertiary)]"
                    )}
                  >
                    {item.icon}
                  </span>
                )}

                <span>{item.label}</span>

                {item.badge !== undefined && (
                  <span
                    className={cn(
                      "sam-font-telemetry rounded-[var(--sam-radius-xs)] px-1.5 py-0.5 text-[10px] leading-none border",
                      isActive
                        ? "border-[var(--sam-accent-border)] bg-[var(--sam-accent-soft)] text-[var(--sam-accent-text)]"
                        : "border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-secondary)]"
                    )}
                  >
                    {item.badge}
                  </span>
                )}

                {canClose && (
                  <span
                    role="button"
                    aria-label={`Close tab ${item.key}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      samaritanAudio.play("click");
                      onEdit?.(item.key, "remove");
                    }}
                    className="ml-0.5 p-0.5 text-[var(--sam-text-tertiary)] hover:text-[var(--sam-accent)] hover:bg-[var(--sam-accent-soft)] transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </span>
                )}

                {/* Shared-Layout Gliding Active Indicator */}
                {isActive && !isCard && (
                  <motion.span
                    layoutId={`sam-tab-line-${instanceId}`}
                    transition={SAMARITAN_SPRINGS.indicator}
                    className="pointer-events-none absolute inset-x-0 -bottom-px h-[2px] bg-[var(--sam-accent)] flex justify-center"
                  >
                    {showIndicatorTriangle && (
                      <svg
                        width="8"
                        height="6"
                        viewBox="0 0 10 8"
                        aria-hidden="true"
                        className="mt-[4px] shrink-0"
                      >
                        <polygon points="5,0 10,8 0,8" fill="var(--sam-accent)" />
                      </svg>
                    )}
                  </motion.span>
                )}

                {isActive && isCard && (
                  <motion.span
                    layoutId={`sam-tab-card-top-${instanceId}`}
                    transition={SAMARITAN_SPRINGS.indicator}
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[var(--sam-accent)]"
                  />
                )}
              </button>
            );
          })}

          {type === "editable-card" && (
            <button
              type="button"
              aria-label="Add tab"
              onClick={() => {
                samaritanAudio.play("click");
                onEdit?.(null, "add");
              }}
              className={cn(
                "inline-flex items-center justify-center rounded-t-[var(--sam-radius-sm)] border border-b-0 border-dashed border-[var(--sam-border-strong)] bg-transparent text-[var(--sam-text-secondary)] hover:border-[var(--sam-accent)] hover:text-[var(--sam-accent)] hover:bg-[var(--sam-accent-soft)] transition-colors cursor-pointer -mb-px px-2.5",
                size === "sm" ? "h-8" : size === "lg" ? "h-11" : "h-10"
              )}
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {tabBarExtraContent && (
          <div className="shrink-0 pb-1.5 flex items-center gap-2">
            {tabBarExtraContent}
          </div>
        )}
      </div>

      {/* Smooth Directional Tab Panel */}
      {activeItem && activeItem.children !== undefined && (
        <div
          role="tabpanel"
          id={`sam-panel-${instanceId}-${activeItem.key}`}
          aria-labelledby={`sam-tab-${instanceId}-${activeItem.key}`}
          className={cn(
            "relative overflow-hidden",
            isCard
              ? "rounded-b-[var(--sam-radius-md)] border border-t-0 border-[var(--sam-border)] bg-[var(--sam-bg-surface)] p-4"
              : "pt-4",
            panelClassName
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeItem.key}
              initial={{ opacity: 0, x: direction * 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -8 }}
              transition={{ duration: 0.11, ease: SAMARITAN_EASING.fluid }}
              className="will-change-transform"
            >
              {activeItem.children}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
