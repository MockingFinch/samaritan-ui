"use client";

import React, { useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_SPRINGS, SAMARITAN_TRANSITIONS } from "../../tokens/motion";
import type { ComponentSize, FieldStatus } from "../../types";
import { Checkbox } from "./Checkbox";

export interface TransferItem {
  key: string;
  title: React.ReactNode;
  description?: string;
  disabled?: boolean;
  tag?: string;
}

export interface TransferProps {
  dataSource: TransferItem[];
  targetKeys?: string[];
  defaultTargetKeys?: string[];
  onChange?: (
    nextTargetKeys: string[],
    direction: "left" | "right",
    moveKeys: string[]
  ) => void;
  titles?: [string, string];
  showSearch?: boolean;
  searchPlaceholder?: string;
  disabled?: boolean;
  oneWay?: boolean;
  size?: ComponentSize;
  status?: FieldStatus;
  listHeight?: number;
  className?: string;
  id?: string;
}

function matchesSearch(item: TransferItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const titleStr = typeof item.title === "string" ? item.title : "";
  return (
    item.key.toLowerCase().includes(q) ||
    titleStr.toLowerCase().includes(q) ||
    (item.description?.toLowerCase().includes(q) ?? false) ||
    (item.tag?.toLowerCase().includes(q) ?? false)
  );
}

export function Transfer({
  dataSource,
  targetKeys: controlledTargetKeys,
  defaultTargetKeys = [],
  onChange,
  titles = ["SOURCE POOL", "ASSIGNED TARGETS"],
  showSearch = false,
  searchPlaceholder = "Filter records...",
  disabled = false,
  oneWay = false,
  size: sizeProp,
  status,
  listHeight = 256,
  className,
  id,
}: TransferProps) {
  const { size: configSize } = useSamaritanConfig();
  const size = sizeProp ?? configSize;

  const [uncontrolledTargets, setUncontrolledTargets] =
    useState<string[]>(defaultTargetKeys);
  const isControlled = controlledTargetKeys !== undefined;
  const targetKeys = isControlled ? controlledTargetKeys : uncontrolledTargets;

  const [sourceSelected, setSourceSelected] = useState<string[]>([]);
  const [targetSelected, setTargetSelected] = useState<string[]>([]);
  const [sourceQuery, setSourceQuery] = useState("");
  const [targetQuery, setTargetQuery] = useState("");

  const targetSet = useMemo(() => new Set(targetKeys), [targetKeys]);

  const sourceItems = useMemo(
    () => dataSource.filter((item) => !targetSet.has(item.key)),
    [dataSource, targetSet]
  );

  const targetItems = useMemo(
    () => dataSource.filter((item) => targetSet.has(item.key)),
    [dataSource, targetSet]
  );

  const visibleSourceItems = useMemo(
    () => sourceItems.filter((item) => matchesSearch(item, sourceQuery)),
    [sourceItems, sourceQuery]
  );

  const visibleTargetItems = useMemo(
    () => targetItems.filter((item) => matchesSearch(item, targetQuery)),
    [targetItems, targetQuery]
  );

  const activeSourceSelected = useMemo(
    () =>
      sourceSelected.filter((k) =>
        sourceItems.some((item) => item.key === k && !item.disabled)
      ),
    [sourceSelected, sourceItems]
  );

  const activeTargetSelected = useMemo(
    () =>
      targetSelected.filter((k) =>
        targetItems.some((item) => item.key === k && !item.disabled)
      ),
    [targetSelected, targetItems]
  );

  const commitTargetKeys = useCallback(
    (
      nextKeys: string[],
      direction: "left" | "right",
      moveKeys: string[]
    ) => {
      if (!isControlled) {
        setUncontrolledTargets(nextKeys);
      }
      onChange?.(nextKeys, direction, moveKeys);
    },
    [isControlled, onChange]
  );

  const moveRight = () => {
    if (disabled || activeSourceSelected.length === 0) return;
    samaritanAudio.play("lock");
    const moved = [...activeSourceSelected];
    const nextTargets = [...targetKeys, ...moved];
    setSourceSelected([]);
    commitTargetKeys(nextTargets, "right", moved);
  };

  const moveLeft = () => {
    if (disabled || activeTargetSelected.length === 0) return;
    samaritanAudio.play("lock");
    const moveSet = new Set(activeTargetSelected);
    const moved = [...activeTargetSelected];
    const nextTargets = targetKeys.filter((k) => !moveSet.has(k));
    setTargetSelected([]);
    commitTargetKeys(nextTargets, "left", moved);
  };

  const toggleItem = (side: "source" | "target", key: string) => {
    if (disabled) return;
    const setter = side === "source" ? setSourceSelected : setTargetSelected;
    setter((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const toggleAllVisible = (
    side: "source" | "target",
    visibleItems: TransferItem[],
    checked: boolean
  ) => {
    if (disabled) return;
    const selectableKeys = visibleItems
      .filter((i) => !i.disabled)
      .map((i) => i.key);
    const setter = side === "source" ? setSourceSelected : setTargetSelected;
    setter((prev) => {
      if (checked) {
        const merged = new Set([...prev, ...selectableKeys]);
        return Array.from(merged);
      }
      const removeSet = new Set(selectableKeys);
      return prev.filter((k) => !removeSet.has(k));
    });
  };

  const borderStatusClass =
    status === "error"
      ? "border-[var(--sam-error)]"
      : status === "warning"
        ? "border-[var(--sam-warning)]"
        : "border-[var(--sam-border-control)]";

  const rowPadClass =
    size === "sm" ? "px-2.5 py-1.5" : size === "lg" ? "px-3.5 py-2.5" : "px-3 py-2";

  const renderPanel = (
    side: "source" | "target",
    title: string,
    allItems: TransferItem[],
    visibleItems: TransferItem[],
    selectedKeys: string[],
    query: string,
    setQuery: (q: string) => void
  ) => {
    const enabledVisible = visibleItems.filter((i) => !i.disabled);
    const selectedSet = new Set(selectedKeys);
    const checkedVisibleCount = enabledVisible.filter((i) =>
      selectedSet.has(i.key)
    ).length;
    const allChecked =
      enabledVisible.length > 0 && checkedVisibleCount === enabledVisible.length;
    const indeterminate =
      checkedVisibleCount > 0 && checkedVisibleCount < enabledVisible.length;

    return (
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col overflow-hidden rounded-[var(--sam-radius-md)] border bg-[var(--sam-bg-surface)] shadow-[var(--sam-shadow-sm)]",
          borderStatusClass,
          disabled && "opacity-65"
        )}
      >
        {/* Institutional Header Bar */}
        <div className="flex items-center justify-between gap-2 border-b border-[var(--sam-border)] bg-[var(--sam-bg-header)] px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <Checkbox
              checked={allChecked}
              indeterminate={indeterminate}
              disabled={disabled || enabledVisible.length === 0}
              onChange={(checked) =>
                toggleAllVisible(side, visibleItems, checked)
              }
            />
            <span className="sam-font-display truncate text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--sam-text-primary)]">
              {title}
            </span>
          </div>
          <span className="sam-font-telemetry shrink-0 rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] px-1.5 py-0.5 text-[10px] leading-none text-[var(--sam-text-secondary)]">
            {selectedKeys.length > 0
              ? `${selectedKeys.length} / ${allItems.length}`
              : `${allItems.length}`}
          </span>
        </div>

        {/* Optional Search Filter */}
        {showSearch && (
          <div className="border-b border-[var(--sam-border-subtle)] p-2">
            <div className="sam-focus-underline flex h-8 items-center gap-1.5 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-input)] px-2 shadow-[var(--sam-shadow-input)] hover:border-[var(--sam-border-control-hover)]">
              <Search className="h-3.5 w-3.5 shrink-0 text-[var(--sam-text-tertiary)]" />
              <input
                type="text"
                value={query}
                disabled={disabled}
                placeholder={searchPlaceholder}
                onChange={(e) => setQuery(e.target.value)}
                className="sam-font-sans h-full w-full min-w-0 bg-transparent text-[12px] text-[var(--sam-text-primary)] placeholder:text-[var(--sam-text-tertiary)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear filter"
                  onClick={() => setQuery("")}
                  className="text-[var(--sam-text-tertiary)] hover:text-[var(--sam-text-primary)]"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Animated Transfer List */}
        <div
          style={{ height: listHeight }}
          className="relative overflow-y-auto p-1.5 space-y-0.5"
        >
          <AnimatePresence initial={false}>
            {visibleItems.map((item) => {
              const isSelected = selectedSet.has(item.key);
              const itemDisabled = disabled || Boolean(item.disabled);
              return (
                <motion.div
                  key={item.key}
                  layout
                  initial={{ opacity: 0, x: side === "target" ? -10 : 10 }}
                  animate={{
                    opacity: 1,
                    x: 0,
                    transition: SAMARITAN_SPRINGS.surface,
                  }}
                  exit={{
                    opacity: 0,
                    x: side === "target" ? -10 : 10,
                    scale: 0.96,
                    transition: SAMARITAN_TRANSITIONS.exit,
                  }}
                  onClick={() => {
                    if (!itemDisabled) toggleItem(side, item.key);
                  }}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-[var(--sam-radius-xs)] border border-transparent transition-colors duration-100",
                    rowPadClass,
                    itemDisabled
                      ? "cursor-not-allowed opacity-45"
                      : "cursor-pointer",
                    isSelected
                      ? "border-[var(--sam-accent-border)] bg-[var(--sam-accent-soft)]"
                      : "hover:bg-[var(--sam-bg-hover)]"
                  )}
                >
                  <div
                    className="flex min-w-0 flex-1 items-center gap-2.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Checkbox
                      checked={isSelected}
                      disabled={itemDisabled}
                      onChange={() => toggleItem(side, item.key)}
                    />
                    <div
                      className="min-w-0 flex-1"
                      onClick={() => {
                        if (!itemDisabled) toggleItem(side, item.key);
                      }}
                    >
                      <div className="sam-font-sans truncate text-[13px] text-[var(--sam-text-primary)]">
                        {item.title}
                      </div>
                      {item.description && (
                        <div className="sam-font-sans truncate text-[11px] text-[var(--sam-text-tertiary)]">
                          {item.description}
                        </div>
                      )}
                    </div>
                  </div>

                  {item.tag && (
                    <span className="sam-font-mono shrink-0 rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] px-1.5 py-0.5 text-[10px] uppercase tracking-[0.06em] text-[var(--sam-text-secondary)]">
                      {item.tag}
                    </span>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
          {visibleItems.length === 0 && (
            <div className="sam-font-mono flex h-full items-center justify-center px-3 text-center text-[11px] uppercase tracking-[0.08em] text-[var(--sam-text-tertiary)]">
              NO RECORDS
            </div>
          )}
        </div>
      </div>
    );
  };

  const canMoveRight = !disabled && activeSourceSelected.length > 0;
  const canMoveLeft = !disabled && activeTargetSelected.length > 0;

  return (
    <div
      id={id}
      className={cn(
        "flex w-full flex-col items-stretch gap-3 md:flex-row md:items-center",
        className
      )}
    >
      {renderPanel(
        "source",
        titles[0],
        sourceItems,
        visibleSourceItems,
        activeSourceSelected,
        sourceQuery,
        setSourceQuery
      )}

      {/* Center Action Shuttle Controls */}
      <div className="flex shrink-0 flex-row items-center justify-center gap-2 md:flex-col">
        <motion.button
          type="button"
          aria-label="Move selected items to target"
          disabled={!canMoveRight}
          whileTap={canMoveRight ? { scale: 0.92 } : undefined}
          transition={SAMARITAN_SPRINGS.tactile}
          onClick={moveRight}
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-[var(--sam-radius-sm)] border transition-colors duration-150",
            canMoveRight
              ? "cursor-pointer border-[var(--sam-accent)] bg-[var(--sam-accent)] text-white shadow-[var(--sam-shadow-sm)] hover:bg-[var(--sam-accent-hover)]"
              : "cursor-not-allowed border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-disabled)] opacity-55"
          )}
        >
          <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
        </motion.button>

        {!oneWay && (
          <motion.button
            type="button"
            aria-label="Move selected items back to source"
            disabled={!canMoveLeft}
            whileTap={canMoveLeft ? { scale: 0.92 } : undefined}
            transition={SAMARITAN_SPRINGS.tactile}
            onClick={moveLeft}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-[var(--sam-radius-sm)] border transition-colors duration-150",
              canMoveLeft
                ? "cursor-pointer border-[var(--sam-accent)] bg-[var(--sam-accent)] text-white shadow-[var(--sam-shadow-sm)] hover:bg-[var(--sam-accent-hover)]"
                : "cursor-not-allowed border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-disabled)] opacity-55"
            )}
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
          </motion.button>
        )}
      </div>

      {renderPanel(
        "target",
        titles[1],
        targetItems,
        visibleTargetItems,
        activeTargetSelected,
        targetQuery,
        setTargetQuery
      )}
    </div>
  );
}
