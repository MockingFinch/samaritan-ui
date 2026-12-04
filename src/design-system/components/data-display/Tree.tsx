"use client";

import React, { useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Search, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_EASING, SAMARITAN_SPRINGS } from "../../tokens/motion";

export interface TreeNode {
  key: string;
  title: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  disableCheckbox?: boolean;
  selectable?: boolean;
  children?: TreeNode[];
}

export interface TreeProps {
  treeData: TreeNode[];
  checkable?: boolean;
  selectable?: boolean;
  multiple?: boolean;
  showLine?: boolean;
  defaultExpandAll?: boolean;
  expandedKeys?: string[];
  defaultExpandedKeys?: string[];
  selectedKeys?: string[];
  defaultSelectedKeys?: string[];
  checkedKeys?: string[];
  defaultCheckedKeys?: string[];
  onExpand?: (expandedKeys: string[]) => void;
  onSelect?: (
    selectedKeys: string[],
    info: { node: TreeNode; selected: boolean }
  ) => void;
  onCheck?: (
    checkedKeys: string[],
    info: { node: TreeNode; checked: boolean; halfCheckedKeys: string[] }
  ) => void;
  searchable?: boolean;
  searchPlaceholder?: string;
  className?: string;
}

interface TreeIndex {
  nodeByKey: Map<string, TreeNode>;
  parentByKey: Map<string, string | null>;
  allBranchKeys: string[];
}

function indexTree(nodes: TreeNode[]): TreeIndex {
  const nodeByKey = new Map<string, TreeNode>();
  const parentByKey = new Map<string, string | null>();
  const allBranchKeys: string[] = [];

  const walk = (list: TreeNode[], parentKey: string | null) => {
    for (const node of list) {
      nodeByKey.set(node.key, node);
      parentByKey.set(node.key, parentKey);
      if (node.children && node.children.length > 0) {
        allBranchKeys.push(node.key);
        walk(node.children, node.key);
      }
    }
  };

  walk(nodes, null);
  return { nodeByKey, parentByKey, allBranchKeys };
}

function collectEnabledDescendantKeys(node: TreeNode): string[] {
  const keys: string[] = [];
  const walk = (n: TreeNode) => {
    if (!n.disabled && !n.disableCheckbox) {
      keys.push(n.key);
    }
    if (n.children) {
      for (const child of n.children) {
        walk(child);
      }
    }
  };
  walk(node);
  return keys;
}

function computeHalfChecked(
  nodes: TreeNode[],
  checkedSet: Set<string>
): Set<string> {
  const halfSet = new Set<string>();

  const checkBranch = (
    node: TreeNode
  ): { anyChecked: boolean; allChecked: boolean } => {
    const children = node.children;
    if (!children || children.length === 0) {
      const isChecked = checkedSet.has(node.key);
      return { anyChecked: isChecked, allChecked: isChecked };
    }

    let hasAnyChecked = false;
    let allChecked = true;
    for (const child of children) {
      const res = checkBranch(child);
      if (res.anyChecked) hasAnyChecked = true;
      if (!res.allChecked) allChecked = false;
    }

    const selfChecked = checkedSet.has(node.key);
    if (hasAnyChecked && (!allChecked || !selfChecked)) {
      halfSet.add(node.key);
    }
    return {
      anyChecked: hasAnyChecked || selfChecked,
      allChecked: allChecked && selfChecked,
    };
  };

  for (const root of nodes) {
    checkBranch(root);
  }
  return halfSet;
}

function filterTreeByQuery(
  nodes: TreeNode[],
  query: string
): { filtered: TreeNode[]; autoExpandKeys: Set<string> } {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return { filtered: nodes, autoExpandKeys: new Set<string>() };
  }

  const autoExpandKeys = new Set<string>();

  const filterList = (list: TreeNode[]): TreeNode[] => {
    const result: TreeNode[] = [];
    for (const node of list) {
      const titleText =
        typeof node.title === "string" || typeof node.title === "number"
          ? String(node.title).toLowerCase()
          : "";
      const selfMatches = titleText.includes(normalized);
      const filteredChildren = node.children ? filterList(node.children) : [];

      if (selfMatches || filteredChildren.length > 0) {
        if (filteredChildren.length > 0) {
          autoExpandKeys.add(node.key);
        }
        result.push({
          ...node,
          children: selfMatches
            ? node.children
            : filteredChildren.length > 0
              ? filteredChildren
              : undefined,
        });
      }
    }
    return result;
  };

  return { filtered: filterList(nodes), autoExpandKeys };
}

function renderHighlightedTitle(title: ReactNode, query: string): ReactNode {
  const trimmed = query.trim();
  if (!trimmed || typeof title !== "string") return title;
  const idx = title.toLowerCase().indexOf(trimmed.toLowerCase());
  if (idx === -1) return title;
  return (
    <>
      {title.slice(0, idx)}
      <mark className="rounded-[2px] bg-[var(--sam-accent-soft)] px-0.5 text-[var(--sam-accent-text)]">
        {title.slice(idx, idx + trimmed.length)}
      </mark>
      {title.slice(idx + trimmed.length)}
    </>
  );
}

export function Tree({
  treeData,
  checkable = false,
  selectable = true,
  multiple = false,
  showLine = false,
  defaultExpandAll = false,
  expandedKeys: controlledExpanded,
  defaultExpandedKeys,
  selectedKeys: controlledSelected,
  defaultSelectedKeys = [],
  checkedKeys: controlledChecked,
  defaultCheckedKeys = [],
  onExpand,
  onSelect,
  onCheck,
  searchable = false,
  searchPlaceholder = "Filter nodes…",
  className,
}: TreeProps) {
  const index = useMemo(() => indexTree(treeData), [treeData]);

  const [internalExpanded, setInternalExpanded] = useState<string[]>(() => {
    if (defaultExpandedKeys !== undefined) return defaultExpandedKeys;
    return defaultExpandAll ? index.allBranchKeys : [];
  });
  const [internalSelected, setInternalSelected] =
    useState<string[]>(defaultSelectedKeys);
  const [internalChecked, setInternalChecked] =
    useState<string[]>(defaultCheckedKeys);
  const [query, setQuery] = useState("");

  const activeExpanded =
    controlledExpanded !== undefined ? controlledExpanded : internalExpanded;
  const activeSelected =
    controlledSelected !== undefined ? controlledSelected : internalSelected;
  const activeChecked =
    controlledChecked !== undefined ? controlledChecked : internalChecked;

  const { filtered: visibleTree, autoExpandKeys } = useMemo(
    () => filterTreeByQuery(treeData, query),
    [treeData, query]
  );

  const expandedSet = useMemo(() => {
    const merged = new Set(activeExpanded);
    if (query.trim()) {
      autoExpandKeys.forEach((k) => merged.add(k));
    }
    return merged;
  }, [activeExpanded, autoExpandKeys, query]);

  const selectedSet = useMemo(() => new Set(activeSelected), [activeSelected]);
  const checkedSet = useMemo(() => new Set(activeChecked), [activeChecked]);
  const halfCheckedSet = useMemo(
    () => (checkable ? computeHalfChecked(treeData, checkedSet) : new Set<string>()),
    [checkable, treeData, checkedSet]
  );

  const toggleExpand = (key: string) => {
    samaritanAudio.play("click");
    const isOpen = activeExpanded.includes(key);
    const next = isOpen
      ? activeExpanded.filter((k) => k !== key)
      : [...activeExpanded, key];
    if (controlledExpanded === undefined) {
      setInternalExpanded(next);
    }
    onExpand?.(next);
  };

  const handleSelect = (node: TreeNode) => {
    if (!selectable || node.disabled || node.selectable === false) return;
    samaritanAudio.play("click");
    const currentlySelected = selectedSet.has(node.key);
    let next: string[];

    if (multiple) {
      next = currentlySelected
        ? activeSelected.filter((k) => k !== node.key)
        : [...activeSelected, node.key];
    } else {
      next = currentlySelected ? [] : [node.key];
    }

    if (controlledSelected === undefined) {
      setInternalSelected(next);
    }
    onSelect?.(next, { node, selected: !currentlySelected });
  };

  const handleCheck = (node: TreeNode) => {
    if (node.disabled || node.disableCheckbox) return;
    samaritanAudio.play("click");

    const willCheck = !checkedSet.has(node.key);
    const nextSet = new Set(checkedSet);

    // Cascade down to enabled descendants
    const descendants = collectEnabledDescendantKeys(node);
    for (const k of descendants) {
      if (willCheck) {
        nextSet.add(k);
      } else {
        nextSet.delete(k);
      }
    }

    // Reconcile ancestor states upwards
    let parentKey = index.parentByKey.get(node.key) ?? null;
    while (parentKey !== null) {
      const parentNode = index.nodeByKey.get(parentKey);
      if (parentNode && !parentNode.disabled && !parentNode.disableCheckbox) {
        const eligibleChildren = (parentNode.children ?? []).filter(
          (c) => !c.disabled && !c.disableCheckbox
        );
        const allChildrenChecked =
          eligibleChildren.length > 0 &&
          eligibleChildren.every((c) => nextSet.has(c.key));
        if (allChildrenChecked) {
          nextSet.add(parentKey);
        } else {
          nextSet.delete(parentKey);
        }
      }
      parentKey = index.parentByKey.get(parentKey) ?? null;
    }

    const nextKeys = Array.from(nextSet);
    const nextHalfKeys = Array.from(computeHalfChecked(treeData, nextSet));

    if (controlledChecked === undefined) {
      setInternalChecked(nextKeys);
    }
    onCheck?.(nextKeys, {
      node,
      checked: willCheck,
      halfCheckedKeys: nextHalfKeys,
    });
  };

  const renderNodes = (nodes: TreeNode[], depth: number): ReactNode =>
    nodes.map((node, idx) => {
      const hasChildren = Boolean(node.children && node.children.length > 0);
      const isExpanded = hasChildren && expandedSet.has(node.key);
      const isSelected = selectedSet.has(node.key);
      const isChecked = checkedSet.has(node.key);
      const isHalfChecked = !isChecked && halfCheckedSet.has(node.key);
      const isLastSibling = idx === nodes.length - 1;
      const checkboxDisabled = Boolean(node.disabled || node.disableCheckbox);

      return (
        <li
          key={node.key}
          role="treeitem"
          aria-expanded={hasChildren ? isExpanded : undefined}
          aria-selected={selectable ? isSelected : undefined}
          aria-checked={
            checkable
              ? isHalfChecked
                ? "mixed"
                : isChecked
              : undefined
          }
          aria-disabled={node.disabled || undefined}
          className={cn(
            "relative select-none",
            showLine && depth > 0 && "pl-4"
          )}
        >
          {/* Architectural vertical & horizontal guide lines */}
          {showLine && depth > 0 && (
            <>
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute left-1.5 top-0 w-px bg-[var(--sam-border)]",
                  isLastSibling ? "h-[15px]" : "bottom-0"
                )}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1.5 top-[15px] h-px w-2.5 bg-[var(--sam-border)]"
              />
            </>
          )}

          {/* Node Row */}
          <div
            style={!showLine && depth > 0 ? { paddingLeft: depth * 18 } : undefined}
            className="flex items-center gap-1 py-[2px]"
          >
            {/* Expand/Collapse Caret */}
            {hasChildren ? (
              <button
                type="button"
                aria-label={isExpanded ? "Collapse branch" : "Expand branch"}
                onClick={() => toggleExpand(node.key)}
                className="inline-flex h-6 w-5 shrink-0 cursor-pointer items-center justify-center rounded-[var(--sam-radius-xs)] text-[var(--sam-text-tertiary)] transition-colors hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-text-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--sam-border-focus)]"
              >
                <motion.span
                  animate={{ rotate: isExpanded ? 90 : 0 }}
                  transition={SAMARITAN_SPRINGS.tactile}
                  className={cn(
                    "inline-flex items-center justify-center",
                    isExpanded && "text-[var(--sam-accent-text)]"
                  )}
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </motion.span>
              </button>
            ) : (
              <span
                aria-hidden="true"
                className="inline-flex h-6 w-5 shrink-0 items-center justify-center"
              >
                {showLine && (
                  <span className="h-1.5 w-1.5 rounded-[1px] bg-[var(--sam-border-strong)]" />
                )}
              </span>
            )}

            {/* Animated Checkbox */}
            {checkable && (
              <button
                type="button"
                role="checkbox"
                aria-checked={isHalfChecked ? "mixed" : isChecked}
                aria-label={`Select ${typeof node.title === "string" ? node.title : node.key}`}
                disabled={checkboxDisabled}
                onClick={() => handleCheck(node)}
                className={cn(
                  "mr-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[var(--sam-radius-xs)] border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]",
                  checkboxDisabled
                    ? "cursor-not-allowed opacity-45"
                    : "cursor-pointer",
                  isChecked || isHalfChecked
                    ? "border-[var(--sam-accent)] bg-[var(--sam-accent)]"
                    : "border-[var(--sam-border-control)] bg-[var(--sam-bg-input)] hover:border-[var(--sam-accent-text)]"
                )}
              >
                <svg
                  viewBox="0 0 14 14"
                  fill="none"
                  className="h-3 w-3 overflow-visible"
                  aria-hidden="true"
                >
                  {isHalfChecked ? (
                    <motion.line
                      key="indeterminate"
                      x1="3"
                      y1="7"
                      x2="11"
                      y2="7"
                      stroke="#FFFFFF"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      initial={{ scaleX: 0, opacity: 0 }}
                      animate={{ scaleX: 1, opacity: 1 }}
                      transition={SAMARITAN_SPRINGS.tactile}
                      style={{ transformOrigin: "7px 7px" }}
                    />
                  ) : (
                    <motion.path
                      key="check"
                      d="M2.6 7.3L5.6 10.3L11.4 3.7"
                      stroke="#FFFFFF"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={false}
                      animate={{
                        pathLength: isChecked ? 1 : 0,
                        opacity: isChecked ? 1 : 0,
                      }}
                      transition={SAMARITAN_SPRINGS.tactile}
                    />
                  )}
                </svg>
              </button>
            )}

            {/* Node Title Pill */}
            <button
              type="button"
              disabled={node.disabled}
              onClick={() => handleSelect(node)}
              className={cn(
                "relative flex min-w-0 flex-1 items-center gap-2 rounded-[var(--sam-radius-xs)] border px-2 py-1 text-left sam-font-sans text-[13px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]",
                node.disabled
                  ? "cursor-not-allowed opacity-45"
                  : selectable && node.selectable !== false
                    ? "cursor-pointer"
                    : "cursor-default",
                isSelected
                  ? "border-[var(--sam-accent-border)] bg-[var(--sam-accent-soft)] font-medium text-[var(--sam-accent-text)] shadow-[inset_2px_0_0_var(--sam-accent)]"
                  : "border-transparent text-[var(--sam-text-primary)] hover:bg-[var(--sam-bg-hover)]"
              )}
            >
              {node.icon && (
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center justify-center [&>svg]:h-3.5 [&>svg]:w-3.5",
                    isSelected
                      ? "text-[var(--sam-accent-text)]"
                      : "text-[var(--sam-text-tertiary)]"
                  )}
                >
                  {node.icon}
                </span>
              )}
              <span className="truncate">
                {renderHighlightedTitle(node.title, query)}
              </span>
            </button>
          </div>

          {/* Animated Subtree Children */}
          {hasChildren && (
            <AnimatePresence initial={false}>
              {isExpanded && (
                <motion.ul
                  key={`tree-sub-${node.key}`}
                  role="group"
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
                  className={cn(
                    "overflow-hidden",
                    showLine && "ml-1.5"
                  )}
                >
                  {renderNodes(node.children!, depth + 1)}
                </motion.ul>
              )}
            </AnimatePresence>
          )}
        </li>
      );
    });

  return (
    <div
      className={cn(
        "flex w-full flex-col rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] text-[var(--sam-text-primary)]",
        className
      )}
    >
      {searchable && (
        <div className="border-b border-[var(--sam-border)] bg-[var(--sam-bg-header)]/60 p-2.5">
          <div className="relative flex items-center">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--sam-text-tertiary)]"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="h-8 w-full rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-input)] pl-8 pr-7 sam-font-sans text-xs text-[var(--sam-text-primary)] shadow-[var(--sam-shadow-input)] placeholder:text-[var(--sam-text-tertiary)] transition-colors hover:border-[var(--sam-border-control-hover)] focus:border-[var(--sam-border-focus)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear filter"
                onClick={() => setQuery("")}
                className="absolute right-2 inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded-[2px] text-[var(--sam-text-tertiary)] hover:text-[var(--sam-text-primary)]"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      )}

      <div className="p-2">
        {visibleTree.length === 0 ? (
          <div className="py-6 text-center sam-font-telemetry text-xs uppercase tracking-[0.08em] text-[var(--sam-text-tertiary)]">
            No matching nodes
          </div>
        ) : (
          <ul role="tree" className="flex flex-col">
            {renderNodes(visibleTree, 0)}
          </ul>
        )}
      </div>
    </div>
  );
}
