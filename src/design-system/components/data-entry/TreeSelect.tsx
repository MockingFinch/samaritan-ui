"use client";

import React, { useCallback, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, ChevronRight, Search, X } from "lucide-react";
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

export interface TreeSelectNode {
  value: string;
  title: React.ReactNode;
  disabled?: boolean;
  selectable?: boolean;
  children?: TreeSelectNode[];
}

export interface TreeSelectBaseProps {
  treeData: TreeSelectNode[];
  showSearch?: boolean;
  allowClear?: boolean;
  treeDefaultExpandAll?: boolean;
  treeDefaultExpandedKeys?: string[];
  placeholder?: string;
  maxTagCount?: number;
  size?: ComponentSize;
  status?: FieldStatus;
  disabled?: boolean;
  notFoundContent?: React.ReactNode;
  className?: string;
  dropdownClassName?: string;
  id?: string;
  onBlur?: () => void;
}

export interface TreeSelectSingleProps extends TreeSelectBaseProps {
  multiple?: false;
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | undefined, node?: TreeSelectNode) => void;
}

export interface TreeSelectMultipleProps extends TreeSelectBaseProps {
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[], nodes?: TreeSelectNode[]) => void;
}

export type TreeSelectProps = TreeSelectSingleProps | TreeSelectMultipleProps;

interface FlatTreeRow {
  node: TreeSelectNode;
  depth: number;
  hasChildren: boolean;
  parentValue: string | null;
}

function collectAllKeys(nodes: TreeSelectNode[]): string[] {
  const keys: string[] = [];
  const walk = (list: TreeSelectNode[]) => {
    for (const node of list) {
      if (node.children && node.children.length > 0) {
        keys.push(node.value);
        walk(node.children);
      }
    }
  };
  walk(nodes);
  return keys;
}

function buildNodeMap(nodes: TreeSelectNode[]): Map<string, TreeSelectNode> {
  const map = new Map<string, TreeSelectNode>();
  const walk = (list: TreeSelectNode[]) => {
    for (const node of list) {
      map.set(node.value, node);
      if (node.children) walk(node.children);
    }
  };
  walk(nodes);
  return map;
}

function filterTreeData(
  nodes: TreeSelectNode[],
  query: string
): { filtered: TreeSelectNode[]; expandedForSearch: Set<string> } {
  const q = query.trim().toLowerCase();
  const expandedForSearch = new Set<string>();
  if (!q) return { filtered: nodes, expandedForSearch };

  const filterList = (list: TreeSelectNode[]): TreeSelectNode[] => {
    const result: TreeSelectNode[] = [];
    for (const node of list) {
      const titleStr = typeof node.title === "string" ? node.title : "";
      const selfMatches =
        node.value.toLowerCase().includes(q) ||
        titleStr.toLowerCase().includes(q);
      const childMatches = node.children ? filterList(node.children) : [];
      if (selfMatches || childMatches.length > 0) {
        if (childMatches.length > 0) {
          expandedForSearch.add(node.value);
        }
        result.push({
          ...node,
          children:
            childMatches.length > 0
              ? childMatches
              : selfMatches
                ? node.children
                : undefined,
        });
      }
    }
    return result;
  };

  return { filtered: filterList(nodes), expandedForSearch };
}

function flattenVisibleTree(
  nodes: TreeSelectNode[],
  expandedSet: Set<string>,
  depth = 0,
  parentValue: string | null = null
): FlatTreeRow[] {
  const rows: FlatTreeRow[] = [];
  for (const node of nodes) {
    const hasChildren = Boolean(node.children && node.children.length > 0);
    rows.push({ node, depth, hasChildren, parentValue });
    if (hasChildren && expandedSet.has(node.value) && node.children) {
      rows.push(
        ...flattenVisibleTree(node.children, expandedSet, depth + 1, node.value)
      );
    }
  }
  return rows;
}

export function TreeSelect(props: TreeSelectProps) {
  const {
    treeData,
    showSearch = false,
    allowClear = true,
    treeDefaultExpandAll = false,
    treeDefaultExpandedKeys,
    placeholder = "Select tree node",
    maxTagCount,
    size: sizeProp,
    status,
    disabled = false,
    notFoundContent = "NO MATCHING NODES",
    className,
    dropdownClassName,
    id,
    onBlur,
  } = props;

  const isMultiple = props.multiple === true;
  const { size: configSize } = useSamaritanConfig();
  const size = sizeProp ?? configSize;
  const sz = CONTROL_SIZE[size];
  const treeId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const [uncontrolledSingle, setUncontrolledSingle] = useState<
    string | undefined
  >(() => (!isMultiple && props.defaultValue ? props.defaultValue : undefined));
  const [uncontrolledMulti, setUncontrolledMulti] = useState<string[]>(() =>
    isMultiple && props.defaultValue ? props.defaultValue : []
  );

  const selectedValues = useMemo<string[]>(() => {
    if (isMultiple) {
      return props.value !== undefined ? props.value : uncontrolledMulti;
    }
    const v = props.value !== undefined ? props.value : uncontrolledSingle;
    return v ? [v] : [];
  }, [isMultiple, props.value, uncontrolledMulti, uncontrolledSingle]);

  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [expandedKeys, setExpandedKeys] = useState<string[]>(() => {
    if (treeDefaultExpandedKeys) return treeDefaultExpandedKeys;
    if (treeDefaultExpandAll) return collectAllKeys(treeData);
    return treeData.length > 0 && treeData[0].children
      ? [treeData[0].value]
      : [];
  });

  const nodeMap = useMemo(() => buildNodeMap(treeData), [treeData]);

  const close = useCallback(() => {
    setOpen(false);
    setSearchQuery("");
    setActiveIndex(0);
    onBlur?.();
  }, [onBlur]);

  useDismiss(open, containerRef, close, panelRef);

  const { filtered, expandedForSearch } = useMemo(
    () => filterTreeData(treeData, searchQuery),
    [treeData, searchQuery]
  );

  const effectiveExpanded = useMemo(() => {
    const merged = new Set(expandedKeys);
    expandedForSearch.forEach((k) => merged.add(k));
    return merged;
  }, [expandedKeys, expandedForSearch]);

  const visibleRows = useMemo(
    () => flattenVisibleTree(filtered, effectiveExpanded),
    [filtered, effectiveExpanded]
  );

  const toggleExpand = useCallback((nodeValue: string) => {
    samaritanAudio.play("click");
    setExpandedKeys((prev) =>
      prev.includes(nodeValue)
        ? prev.filter((k) => k !== nodeValue)
        : [...prev, nodeValue]
    );
  }, []);

  const emitSingle = useCallback(
    (next: string | undefined) => {
      if (isMultiple) return;
      if (props.value === undefined) {
        setUncontrolledSingle(next);
      }
      props.onChange?.(next, next ? nodeMap.get(next) : undefined);
    },
    [isMultiple, props, nodeMap]
  );

  const emitMulti = useCallback(
    (next: string[]) => {
      if (!isMultiple) return;
      if (props.value === undefined) {
        setUncontrolledMulti(next);
      }
      const resolvedNodes = next
        .map((k) => nodeMap.get(k))
        .filter((n): n is TreeSelectNode => Boolean(n));
      props.onChange?.(next, resolvedNodes);
    },
    [isMultiple, props, nodeMap]
  );

  const selectNode = useCallback(
    (node: TreeSelectNode) => {
      if (node.disabled || node.selectable === false) return;
      samaritanAudio.play("click");
      if (isMultiple) {
        const exists = selectedValues.includes(node.value);
        const next = exists
          ? selectedValues.filter((v) => v !== node.value)
          : [...selectedValues, node.value];
        emitMulti(next);
      } else {
        emitSingle(node.value);
        close();
      }
    },
    [isMultiple, selectedValues, emitMulti, emitSingle, close]
  );

  const removeTag = (val: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled || !isMultiple) return;
    samaritanAudio.play("click");
    emitMulti(selectedValues.filter((v) => v !== val));
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    samaritanAudio.play("click");
    if (isMultiple) emitMulti([]);
    else emitSingle(undefined);
    setSearchQuery("");
  };

  const openDropdown = () => {
    if (disabled) return;
    if (!open) {
      samaritanAudio.play("aperture");
      setOpen(true);
      setActiveIndex(0);
      setTimeout(() => searchRef.current?.focus(), 0);
    }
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

    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (visibleRows.length === 0) return;
      setActiveIndex((prev) => (prev + 1) % visibleRows.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (visibleRows.length === 0) return;
      setActiveIndex(
        (prev) => (prev - 1 + visibleRows.length) % visibleRows.length
      );
    } else if (e.key === "ArrowRight") {
      const row = visibleRows[activeIndex];
      if (row && row.hasChildren && !effectiveExpanded.has(row.node.value)) {
        e.preventDefault();
        toggleExpand(row.node.value);
      }
    } else if (e.key === "ArrowLeft") {
      const row = visibleRows[activeIndex];
      if (row) {
        if (row.hasChildren && effectiveExpanded.has(row.node.value)) {
          e.preventDefault();
          toggleExpand(row.node.value);
        } else if (row.parentValue) {
          e.preventDefault();
          const pIdx = visibleRows.findIndex(
            (r) => r.node.value === row.parentValue
          );
          if (pIdx !== -1) setActiveIndex(pIdx);
        }
      }
    } else if (e.key === "Enter") {
      const row = visibleRows[activeIndex];
      if (row) {
        e.preventDefault();
        if (row.node.selectable === false && row.hasChildren) {
          toggleExpand(row.node.value);
        } else {
          selectNode(row.node);
        }
      }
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
  const singleNode =
    !isMultiple && selectedValues[0]
      ? nodeMap.get(selectedValues[0])
      : undefined;

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      {/* Recessed Trigger */}
      <div
        id={id}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={open}
        aria-controls={treeId}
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
          isMultiple ? cn(sz.minHeight, "py-1") : sz.height,
          sz.px,
          getStatusBorderClass(status),
          disabled
            ? "cursor-not-allowed bg-[var(--sam-bg-subtle)] opacity-70 shadow-none hover:border-[var(--sam-border-control)]"
            : "cursor-pointer"
        )}
      >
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
                  const node = nodeMap.get(val);
                  return (
                    <motion.span
                      key={val}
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
                        {node ? node.title : val}
                      </span>
                      {!disabled && (
                        <button
                          type="button"
                          tabIndex={-1}
                          aria-label={`Remove ${val}`}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={(e) => removeTag(val, e)}
                          className="shrink-0 text-[var(--sam-text-tertiary)] transition-colors hover:text-[var(--sam-accent-text)]"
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
                    "sam-font-telemetry inline-flex items-center rounded-[var(--sam-radius-xs)] border border-[var(--sam-accent-border)] bg-[var(--sam-accent-soft)] text-[var(--sam-accent-text)]",
                    sz.tag
                  )}
                >
                  +{overflowCount}
                </span>
              )}

              {selectedValues.length === 0 && (
                <span
                  className={cn(
                    "sam-font-sans truncate text-[var(--sam-text-tertiary)]",
                    sz.text
                  )}
                >
                  {placeholder}
                </span>
              )}
            </>
          ) : singleNode ? (
            <span
              className={cn(
                "sam-font-sans truncate text-[var(--sam-text-primary)]",
                sz.text
              )}
            >
              {singleNode.title}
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
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 transition-transform duration-150",
              open && "rotate-180 text-[var(--sam-accent-text)]"
            )}
          />
        </div>
      </div>

      {/* Silky Aperture Tree Dropdown */}
      <FloatingPortal open={open} anchorRef={containerRef} panelRef={panelRef} matchWidth>
        <motion.div
          id={treeId}
          role="tree"
          aria-multiselectable={isMultiple || undefined}
          {...APERTURE_POPOVER_MOTION}
          style={{ transformOrigin: "top center" }}
          className={cn(
            "w-full overflow-hidden rounded-[var(--sam-radius-md)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] shadow-[var(--sam-shadow-md)]",
            dropdownClassName
          )}
        >
            {showSearch && (
              <div className="border-b border-[var(--sam-border-subtle)] p-2">
                <div className="sam-focus-underline flex h-8 items-center gap-1.5 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-input)] px-2 shadow-[var(--sam-shadow-input)] hover:border-[var(--sam-border-control-hover)]">
                  <Search className="h-3.5 w-3.5 shrink-0 text-[var(--sam-text-tertiary)]" />
                  <input
                    ref={searchRef}
                    type="text"
                    value={searchQuery}
                    placeholder="Filter hierarchy..."
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setActiveIndex(0);
                    }}
                    onKeyDown={handleKeyDown}
                    onClick={(e) => e.stopPropagation()}
                    className="sam-font-sans h-full w-full min-w-0 bg-transparent text-[12px] text-[var(--sam-text-primary)] placeholder:text-[var(--sam-text-tertiary)] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label="Clear filter"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSearchQuery("");
                      }}
                      className="text-[var(--sam-text-tertiary)] hover:text-[var(--sam-text-primary)]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="max-h-64 overflow-y-auto p-1">
              {visibleRows.length === 0 ? (
                <div className="sam-font-mono px-3 py-5 text-center text-[11px] uppercase tracking-[0.08em] text-[var(--sam-text-tertiary)]">
                  {notFoundContent}
                </div>
              ) : (
                <div className="space-y-0.5">
                  {visibleRows.map((row, idx) => {
                    const { node, depth, hasChildren } = row;
                    const isExpanded = effectiveExpanded.has(node.value);
                    const isSelected = selectedValues.includes(node.value);
                    const isActive = idx === activeIndex;
                    const isNonSelectable = node.selectable === false;

                    return (
                      <div
                        key={node.value}
                        role="treeitem"
                        aria-level={depth + 1}
                        aria-expanded={hasChildren ? isExpanded : undefined}
                        aria-selected={isSelected}
                        aria-disabled={node.disabled}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          if (isNonSelectable && hasChildren) {
                            toggleExpand(node.value);
                          } else {
                            selectNode(node);
                          }
                        }}
                        className={cn(
                          "relative flex items-center justify-between gap-2 rounded-[var(--sam-radius-xs)] pr-2.5 py-1.5 text-[13px] transition-colors duration-100",
                          node.disabled
                            ? "cursor-not-allowed text-[var(--sam-text-disabled)] opacity-45"
                            : "cursor-pointer",
                          isSelected
                            ? "bg-[var(--sam-accent-soft)] font-medium text-[var(--sam-text-primary)]"
                            : isActive
                              ? "bg-[var(--sam-bg-hover)] text-[var(--sam-text-primary)]"
                              : "text-[var(--sam-text-primary)]"
                        )}
                        style={{ paddingLeft: `${8 + depth * 18}px` }}
                      >
                        {/* Architectural Vertical Branch Guide Hairlines */}
                        {depth > 0 &&
                          Array.from({ length: depth }, (_, level) => (
                            <span
                              key={level}
                              aria-hidden="true"
                              style={{ left: `${16 + level * 18}px` }}
                              className="pointer-events-none absolute inset-y-0 w-px bg-[var(--sam-border-subtle)]"
                            />
                          ))}

                        <div className="flex min-w-0 flex-1 items-center gap-1.5">
                          {hasChildren ? (
                            <button
                              type="button"
                              tabIndex={-1}
                              aria-label={isExpanded ? "Collapse" : "Expand"}
                              onMouseDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                toggleExpand(node.value);
                              }}
                              className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-[var(--sam-radius-xs)] text-[var(--sam-text-tertiary)] transition-colors hover:bg-[var(--sam-bg-control)] hover:text-[var(--sam-text-primary)]"
                            >
                              <motion.span
                                animate={{ rotate: isExpanded ? 90 : 0 }}
                                transition={SAMARITAN_TRANSITIONS.micro}
                                className="inline-flex"
                              >
                                <ChevronRight className="h-3.5 w-3.5" />
                              </motion.span>
                            </button>
                          ) : (
                            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center">
                              <span
                                className={cn(
                                  "h-1 w-1 rounded-full",
                                  isSelected
                                    ? "bg-[var(--sam-accent)]"
                                    : "bg-[var(--sam-border-strong)]"
                                )}
                              />
                            </span>
                          )}

                          <span
                            className={cn(
                              "sam-font-sans truncate",
                              isNonSelectable && "text-[var(--sam-text-secondary)]"
                            )}
                          >
                            {node.title}
                          </span>
                        </div>

                        {isSelected && (
                          <Check
                            className="h-3.5 w-3.5 shrink-0 text-[var(--sam-accent-text)]"
                            strokeWidth={2.5}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
        </motion.div>
      </FloatingPortal>
    </div>
  );
}
