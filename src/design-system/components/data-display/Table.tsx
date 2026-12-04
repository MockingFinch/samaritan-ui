"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Filter,
  Search,
  X,
} from "lucide-react";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import {
  SAMARITAN_EASING,
  SAMARITAN_SPRINGS,
  SAMARITAN_TRANSITIONS,
} from "../../tokens/motion";
import type { ComponentSize } from "../../types";

export type SortOrder = "ascend" | "descend" | null;

export interface TableColumnFilter {
  text: ReactNode;
  value: string | number | boolean;
}

export interface TableColumn<T extends Record<string, unknown>> {
  key: string;
  title: ReactNode;
  dataIndex?: keyof T;
  width?: number | string;
  align?: "left" | "center" | "right";
  sortable?: boolean;
  sorter?: (a: T, b: T) => number;
  filters?: TableColumnFilter[];
  onFilter?: (value: string | number | boolean, record: T) => boolean;
  render?: (value: unknown, record: T, index: number) => ReactNode;
}

export interface TableRowSelection<T extends Record<string, unknown>> {
  selectedRowKeys: string[];
  onChange: (keys: string[]) => void;
  getCheckboxProps?: (record: T) => { disabled?: boolean };
}

export interface TableExpandable<T extends Record<string, unknown>> {
  expandedRowRender: (record: T) => ReactNode;
  rowExpandable?: (record: T) => boolean;
  defaultExpandedRowKeys?: string[];
}

export interface TablePagination {
  pageSize?: number;
  current?: number;
  total?: number;
  onChange?: (page: number) => void;
}

export interface TableProps<T extends Record<string, unknown>> {
  columns: TableColumn<T>[];
  dataSource: T[];
  rowKey?: keyof T | ((record: T, index: number) => string);
  loading?: boolean;
  bordered?: boolean;
  size?: ComponentSize;
  stickyHeader?: boolean;
  rowSelection?: TableRowSelection<T>;
  expandable?: TableExpandable<T>;
  pagination?: false | TablePagination;
  searchable?: boolean;
  searchPlaceholder?: string;
  onRowClick?: (record: T) => void;
  emptyText?: ReactNode;
  caption?: ReactNode;
  className?: string;
}

const CELL_PADDING: Record<ComponentSize, string> = {
  sm: "px-3 py-2 text-xs",
  md: "px-4 py-2.5 text-[13px]",
  lg: "px-5 py-3.5 text-sm",
};

const HEADER_PADDING: Record<ComponentSize, string> = {
  sm: "px-3 py-2 text-[10px]",
  md: "px-4 py-2.5 text-[11px]",
  lg: "px-5 py-3 text-xs",
};

function compareValues(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return -1;
  if (b === null || b === undefined) return 1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "boolean" && typeof b === "boolean") {
    return Number(a) - Number(b);
  }
  return String(a).localeCompare(String(b), undefined, { numeric: true });
}

function getAlignClass(align?: "left" | "center" | "right"): string {
  if (align === "center") return "text-center";
  if (align === "right") return "text-right";
  return "text-left";
}

function getAlignFlexClass(align?: "left" | "center" | "right"): string {
  if (align === "center") return "justify-center";
  if (align === "right") return "justify-end";
  return "justify-start";
}

function TableCheckbox({
  checked,
  indeterminate = false,
  disabled = false,
  ariaLabel,
  onChange,
}: {
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  ariaLabel: string;
  onChange: () => void;
}) {
  const filled = checked || indeterminate;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        if (disabled) return;
        samaritanAudio.play("click");
        onChange();
      }}
      className={cn(
        "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[var(--sam-radius-xs)] border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]",
        disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer",
        filled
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
        {indeterminate ? (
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
              pathLength: checked ? 1 : 0,
              opacity: checked ? 1 : 0,
            }}
            transition={SAMARITAN_SPRINGS.tactile}
          />
        )}
      </svg>
    </button>
  );
}

function buildPageList(current: number, totalPages: number): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: Array<number | "ellipsis"> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(totalPages - 1, current + 1);

  if (start > 2) pages.push("ellipsis");
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < totalPages - 1) pages.push("ellipsis");
  pages.push(totalPages);
  return pages;
}

export function Table<T extends Record<string, unknown>>({
  columns,
  dataSource,
  rowKey,
  loading = false,
  bordered = true,
  size: propSize,
  stickyHeader = false,
  rowSelection,
  expandable,
  pagination,
  searchable = false,
  searchPlaceholder = "Search records…",
  onRowClick,
  emptyText = "No matching records",
  caption,
  className,
}: TableProps<T>) {
  const { size: configSize } = useSamaritanConfig();
  const size = propSize ?? configSize;

  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortState, setSortState] = useState<{
    columnKey: string | null;
    order: SortOrder;
  }>({ columnKey: null, order: null });
  const [activeFilters, setActiveFilters] = useState<
    Record<string, Array<string | number | boolean>>
  >({});
  const [openFilterKey, setOpenFilterKey] = useState<string | null>(null);
  const [filterCoords, setFilterCoords] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const [expandedKeys, setExpandedKeys] = useState<string[]>(
    expandable?.defaultExpandedRowKeys ?? []
  );
  const [internalPage, setInternalPage] = useState(1);

  const filterMenuRef = useRef<HTMLDivElement | null>(null);
  const filterTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!openFilterKey) return;

    const updateFilterPosition = () => {
      const btn = filterTriggerRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const menuWidth = 184;
      const left = Math.max(
        8,
        Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8)
      );
      const top = Math.min(rect.bottom + 6, window.innerHeight - 240);
      setFilterCoords({ top, left });
    };

    updateFilterPosition();

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (
        filterMenuRef.current?.contains(target) ||
        filterTriggerRef.current?.contains(target)
      ) {
        return;
      }
      setOpenFilterKey(null);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenFilterKey(null);
    };
    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", updateFilterPosition, true);
    window.addEventListener("resize", updateFilterPosition);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", updateFilterPosition, true);
      window.removeEventListener("resize", updateFilterPosition);
    };
  }, [openFilterKey]);

  const resolveRowKey = (record: T, index: number): string => {
    if (typeof rowKey === "function") return rowKey(record, index);
    if (rowKey && rowKey in record && record[rowKey] !== undefined) {
      return String(record[rowKey]);
    }
    if ("key" in record && record.key !== undefined) return String(record.key);
    if ("id" in record && record.id !== undefined) return String(record.id);
    return String(index);
  };

  // 1. Search + Column Filters
  const filteredRows = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    const filterEntries = Object.entries(activeFilters).filter(
      ([, vals]) => vals.length > 0
    );

    return dataSource.filter((record) => {
      if (trimmed) {
        const matchesSearch = columns.some((col) => {
          const val = col.dataIndex ? record[col.dataIndex] : undefined;
          if (val === null || val === undefined) return false;
          return String(val).toLowerCase().includes(trimmed);
        });
        const matchesFallback =
          matchesSearch ||
          Object.values(record).some(
            (v) =>
              v !== null &&
              v !== undefined &&
              typeof v !== "object" &&
              String(v).toLowerCase().includes(trimmed)
          );
        if (!matchesFallback) return false;
      }

      for (const [colKey, selectedVals] of filterEntries) {
        const col = columns.find((c) => c.key === colKey);
        if (!col) continue;
        const matched = selectedVals.some((filterVal) => {
          if (col.onFilter) return col.onFilter(filterVal, record);
          const cellVal = col.dataIndex ? record[col.dataIndex] : undefined;
          return cellVal === filterVal || String(cellVal) === String(filterVal);
        });
        if (!matched) return false;
      }

      return true;
    });
  }, [dataSource, searchQuery, activeFilters, columns]);

  // 2. Sorting
  const processedRows = useMemo(() => {
    if (!sortState.columnKey || !sortState.order) return filteredRows;
    const col = columns.find((c) => c.key === sortState.columnKey);
    if (!col) return filteredRows;

    const direction = sortState.order === "ascend" ? 1 : -1;
    const sorted = [...filteredRows];
    sorted.sort((a, b) => {
      if (col.sorter) return col.sorter(a, b) * direction;
      const valA = col.dataIndex ? a[col.dataIndex] : undefined;
      const valB = col.dataIndex ? b[col.dataIndex] : undefined;
      return compareValues(valA, valB) * direction;
    });
    return sorted;
  }, [filteredRows, sortState, columns]);

  // 3. Pagination
  const paginationEnabled = pagination !== false && pagination !== undefined;
  const pageSize =
    paginationEnabled && pagination.pageSize ? Math.max(1, pagination.pageSize) : 10;
  const totalCount =
    paginationEnabled && pagination.total !== undefined
      ? pagination.total
      : processedRows.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const currentPage = Math.min(
    paginationEnabled && pagination.current !== undefined
      ? pagination.current
      : internalPage,
    totalPages
  );

  const visibleRows = useMemo(() => {
    if (!paginationEnabled) return processedRows;
    // If server-side total exceeds current dataSource length, assume dataSource is already sliced
    if (
      pagination.total !== undefined &&
      pagination.total > processedRows.length
    ) {
      return processedRows;
    }
    const start = (currentPage - 1) * pageSize;
    return processedRows.slice(start, start + pageSize);
  }, [paginationEnabled, pagination, processedRows, currentPage, pageSize]);

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) return;
    samaritanAudio.play("click");
    if (!paginationEnabled || pagination.current === undefined) {
      setInternalPage(nextPage);
    }
    if (paginationEnabled) {
      pagination.onChange?.(nextPage);
    }
  };

  const handleToggleSort = (col: TableColumn<T>) => {
    if (!col.sortable && !col.sorter) return;
    samaritanAudio.play("click");
    setSortState((prev) => {
      if (prev.columnKey !== col.key) {
        return { columnKey: col.key, order: "ascend" };
      }
      if (prev.order === "ascend") {
        return { columnKey: col.key, order: "descend" };
      }
      return { columnKey: null, order: null };
    });
  };

  const toggleFilterValue = (colKey: string, val: string | number | boolean) => {
    samaritanAudio.play("click");
    setActiveFilters((prev) => {
      const current = prev[colKey] ?? [];
      const exists = current.includes(val);
      const next = exists
        ? current.filter((v) => v !== val)
        : [...current, val];
      return { ...prev, [colKey]: next };
    });
    setInternalPage(1);
  };

  const clearColumnFilter = (colKey: string) => {
    samaritanAudio.play("click");
    setActiveFilters((prev) => {
      const next = { ...prev };
      delete next[colKey];
      return next;
    });
    setInternalPage(1);
  };

  const clearAllFilters = () => {
    samaritanAudio.play("click");
    setActiveFilters({});
    setSearchQuery("");
    setInternalPage(1);
  };

  // Selection helpers
  const selectedKeySet = useMemo(
    () => new Set(rowSelection?.selectedRowKeys ?? []),
    [rowSelection?.selectedRowKeys]
  );

  const selectableVisibleKeys = useMemo(() => {
    if (!rowSelection) return [];
    return visibleRows
      .map((record, idx) => ({
        key: resolveRowKey(record, idx),
        disabled: Boolean(rowSelection.getCheckboxProps?.(record)?.disabled),
      }))
      .filter((r) => !r.disabled)
      .map((r) => r.key);
  }, [rowSelection, visibleRows]); // eslint-disable-line react-hooks/exhaustive-deps

  const allVisibleSelected =
    selectableVisibleKeys.length > 0 &&
    selectableVisibleKeys.every((k) => selectedKeySet.has(k));
  const someVisibleSelected =
    selectableVisibleKeys.some((k) => selectedKeySet.has(k)) &&
    !allVisibleSelected;

  const handleToggleAllVisible = () => {
    if (!rowSelection) return;
    const next = new Set(rowSelection.selectedRowKeys);
    if (allVisibleSelected) {
      selectableVisibleKeys.forEach((k) => next.delete(k));
    } else {
      selectableVisibleKeys.forEach((k) => next.add(k));
    }
    rowSelection.onChange(Array.from(next));
  };

  const handleToggleRowSelect = (key: string) => {
    if (!rowSelection) return;
    const next = selectedKeySet.has(key)
      ? rowSelection.selectedRowKeys.filter((k) => k !== key)
      : [...rowSelection.selectedRowKeys, key];
    rowSelection.onChange(next);
  };

  const toggleExpandRow = (key: string) => {
    samaritanAudio.play("click");
    setExpandedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const activeFilterCount = Object.values(activeFilters).reduce(
    (sum, vals) => sum + vals.length,
    0
  );
  const showToolbar = Boolean(
    caption ||
      searchable ||
      activeFilterCount > 0 ||
      (rowSelection && rowSelection.selectedRowKeys.length > 0)
  );
  const totalColumnCount =
    columns.length + (rowSelection ? 1 : 0) + (expandable ? 1 : 0);

  const rangeStart = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const rangeEnd = Math.min(totalCount, currentPage * pageSize);

  return (
    <div
      className={cn(
        "relative flex w-full flex-col overflow-hidden rounded-[var(--sam-radius-md)] bg-[var(--sam-bg-surface)] text-[var(--sam-text-primary)]",
        bordered && "border border-[var(--sam-border)]",
        className
      )}
    >
      {/* Top Toolbar */}
      {showToolbar && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            {caption && (
              <div className="flex items-center gap-2 sam-font-display text-xs font-semibold uppercase tracking-[0.11em] text-[var(--sam-text-primary)]">
                <svg
                  width="8"
                  height="7"
                  viewBox="0 0 10 9"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <polygon points="5,0 10,9 0,9" fill="var(--sam-accent)" />
                </svg>
                <span>{caption}</span>
              </div>
            )}

            {rowSelection && rowSelection.selectedRowKeys.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-[var(--sam-radius-xs)] border border-[var(--sam-accent-border)] bg-[var(--sam-accent-soft)] px-2 py-0.5 sam-font-telemetry text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--sam-accent-text)]">
                {rowSelection.selectedRowKeys.length} Selected
              </span>
            )}

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] px-2 py-0.5 sam-font-telemetry text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--sam-text-secondary)] transition-colors hover:border-[var(--sam-accent-text)] hover:text-[var(--sam-accent-text)]"
              >
                <X className="h-3 w-3" />
                <span>Clear Filters ({activeFilterCount})</span>
              </button>
            )}
          </div>

          {searchable && (
            <div className="relative flex w-full items-center sm:w-64">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--sam-text-tertiary)]"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setInternalPage(1);
                }}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="h-8 w-full rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-input)] pl-8 pr-7 sam-font-sans text-xs text-[var(--sam-text-primary)] shadow-[var(--sam-shadow-input)] placeholder:text-[var(--sam-text-tertiary)] transition-colors hover:border-[var(--sam-border-control-hover)] focus:border-[var(--sam-border-focus)] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchQuery("");
                    setInternalPage(1);
                  }}
                  className="absolute right-2 inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded-[2px] text-[var(--sam-text-tertiary)] hover:text-[var(--sam-text-primary)]"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Scrollable Table Container */}
      <div
        className={cn(
          "relative w-full overflow-x-auto",
          stickyHeader && "max-h-[480px] overflow-y-auto"
        )}
      >
        <table className="w-full border-collapse text-left">
          <thead
            className={cn(
              "border-b border-[var(--sam-border)] bg-[var(--sam-bg-header)]",
              stickyHeader && "sticky top-0 z-20 shadow-[0_1px_0_var(--sam-border)]"
            )}
          >
            <tr>
              {expandable && (
                <th
                  scope="col"
                  aria-label="Expand row"
                  className={cn("w-10", HEADER_PADDING[size])}
                />
              )}

              {rowSelection && (
                <th
                  scope="col"
                  className={cn("w-10 text-center", HEADER_PADDING[size])}
                >
                  <TableCheckbox
                    checked={allVisibleSelected}
                    indeterminate={someVisibleSelected}
                    disabled={selectableVisibleKeys.length === 0}
                    ariaLabel="Select all rows on current page"
                    onChange={handleToggleAllVisible}
                  />
                </th>
              )}

              {columns.map((col) => {
                const isSortable = Boolean(col.sortable || col.sorter);
                const isSorted = sortState.columnKey === col.key;
                const currentOrder = isSorted ? sortState.order : null;
                const colFilters = col.filters;
                const colActiveFilters = activeFilters[col.key] ?? [];
                const isFilterMenuOpen = openFilterKey === col.key;

                return (
                  <th
                    key={col.key}
                    scope="col"
                    style={col.width !== undefined ? { width: col.width } : undefined}
                    aria-sort={
                      currentOrder === "ascend"
                        ? "ascending"
                        : currentOrder === "descend"
                          ? "descending"
                          : isSortable
                            ? "none"
                            : undefined
                    }
                    className={cn(
                      "relative whitespace-nowrap sam-font-display font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-secondary)]",
                      bordered && "border-r border-[var(--sam-border-subtle)] last:border-r-0",
                      getAlignClass(col.align),
                      HEADER_PADDING[size]
                    )}
                  >
                    <div
                      className={cn(
                        "flex items-center gap-1.5",
                        getAlignFlexClass(col.align)
                      )}
                    >
                      {isSortable ? (
                        <button
                          type="button"
                          onClick={() => handleToggleSort(col)}
                          className={cn(
                            "group inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--sam-radius-xs)] transition-colors hover:text-[var(--sam-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]",
                            isSorted && "text-[var(--sam-text-primary)]"
                          )}
                        >
                          <span>{col.title}</span>
                          <span
                            aria-hidden="true"
                            className="inline-flex flex-col leading-none"
                          >
                            <motion.span
                              animate={{
                                scale: currentOrder === "ascend" ? 1.15 : 1,
                                opacity: currentOrder === "ascend" ? 1 : 0.4,
                              }}
                              transition={SAMARITAN_SPRINGS.tactile}
                              className={cn(
                                "-mb-1 inline-flex",
                                currentOrder === "ascend"
                                  ? "text-[var(--sam-accent-text)]"
                                  : "text-[var(--sam-text-tertiary)]"
                              )}
                            >
                              <ChevronUp className="h-3 w-3" />
                            </motion.span>
                            <motion.span
                              animate={{
                                scale: currentOrder === "descend" ? 1.15 : 1,
                                opacity: currentOrder === "descend" ? 1 : 0.4,
                              }}
                              transition={SAMARITAN_SPRINGS.tactile}
                              className={cn(
                                "-mt-0.5 inline-flex",
                                currentOrder === "descend"
                                  ? "text-[var(--sam-accent-text)]"
                                  : "text-[var(--sam-text-tertiary)]"
                              )}
                            >
                              <ChevronDown className="h-3 w-3" />
                            </motion.span>
                          </span>
                        </button>
                      ) : (
                        <span>{col.title}</span>
                      )}

                      {colFilters && colFilters.length > 0 && (
                        <div className="relative inline-flex">
                          <button
                            ref={isFilterMenuOpen ? filterTriggerRef : undefined}
                            type="button"
                            aria-label={`Filter ${typeof col.title === "string" ? col.title : col.key}`}
                            aria-expanded={isFilterMenuOpen}
                            onClick={(e) => {
                              e.stopPropagation();
                              samaritanAudio.play("click");
                              if (isFilterMenuOpen) {
                                setOpenFilterKey(null);
                              } else {
                                filterTriggerRef.current = e.currentTarget;
                                setOpenFilterKey(col.key);
                              }
                            }}
                            className={cn(
                              "inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-[var(--sam-radius-xs)] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--sam-border-focus)]",
                              colActiveFilters.length > 0
                                ? "bg-[var(--sam-accent-soft)] text-[var(--sam-accent-text)]"
                                : "text-[var(--sam-text-tertiary)] hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-text-primary)]"
                            )}
                          >
                            <Filter className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="bg-[var(--sam-bg-surface)]">
            {loading && visibleRows.length === 0 ? (
              Array.from({ length: 4 }).map((_, rIdx) => (
                <tr
                  key={`skeleton-row-${rIdx}`}
                  className={cn(
                    rIdx > 0 && "border-t border-[var(--sam-border-subtle)]"
                  )}
                >
                  {Array.from({ length: totalColumnCount }).map((__, cIdx) => (
                    <td
                      key={`skeleton-cell-${rIdx}-${cIdx}`}
                      className={CELL_PADDING[size]}
                    >
                      <div className="h-4 w-3/4 rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-subtle)] sam-hatch sam-shimmer-bar" />
                    </td>
                  ))}
                </tr>
              ))
            ) : visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={totalColumnCount}
                  className="px-6 py-12 text-center sam-font-telemetry text-xs uppercase tracking-[0.09em] text-[var(--sam-text-tertiary)]"
                >
                  {emptyText}
                </td>
              </tr>
            ) : (
              visibleRows.map((record, rowIdx) => {
                const key = resolveRowKey(record, rowIdx);
                const isSelected = selectedKeySet.has(key);
                const checkboxDisabled = Boolean(
                  rowSelection?.getCheckboxProps?.(record)?.disabled
                );
                const canExpand =
                  Boolean(expandable) &&
                  (expandable?.rowExpandable
                    ? expandable.rowExpandable(record)
                    : true);
                const isExpanded = canExpand && expandedKeys.includes(key);

                return (
                  <React.Fragment key={key}>
                    <tr
                      onClick={onRowClick ? () => onRowClick(record) : undefined}
                      className={cn(
                        "transition-colors duration-150",
                        rowIdx > 0 && "border-t border-[var(--sam-border-subtle)]",
                        onRowClick && "cursor-pointer",
                        isSelected
                          ? "bg-[var(--sam-accent-soft)]/55 shadow-[inset_3px_0_0_var(--sam-accent)] hover:bg-[var(--sam-accent-soft)]/75"
                          : "hover:bg-[var(--sam-bg-hover)]/65"
                      )}
                    >
                      {expandable && (
                        <td className={cn("w-10 text-center", CELL_PADDING[size])}>
                          {canExpand && (
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              aria-label={isExpanded ? "Collapse row" : "Expand row"}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleExpandRow(key);
                              }}
                              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[var(--sam-radius-xs)] border border-transparent text-[var(--sam-text-tertiary)] transition-colors hover:border-[var(--sam-border-control)] hover:bg-[var(--sam-bg-control)] hover:text-[var(--sam-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]"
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
                          )}
                        </td>
                      )}

                      {rowSelection && (
                        <td className={cn("w-10 text-center", CELL_PADDING[size])}>
                          <TableCheckbox
                            checked={isSelected}
                            disabled={checkboxDisabled}
                            ariaLabel={`Select row ${key}`}
                            onChange={() => handleToggleRowSelect(key)}
                          />
                        </td>
                      )}

                      {columns.map((col) => {
                        const rawVal = col.dataIndex
                          ? record[col.dataIndex]
                          : undefined;
                        const content = col.render
                          ? col.render(rawVal, record, rowIdx)
                          : rawVal !== null && rawVal !== undefined
                            ? String(rawVal)
                            : "";

                        return (
                          <td
                            key={col.key}
                            className={cn(
                              "sam-font-sans text-[var(--sam-text-primary)]",
                              bordered &&
                                "border-r border-[var(--sam-border-subtle)] last:border-r-0",
                              getAlignClass(col.align),
                              CELL_PADDING[size]
                            )}
                          >
                            {content}
                          </td>
                        );
                      })}
                    </tr>

                    {/* Smooth Expandable Row Reveal */}
                    {canExpand && expandable && (
                      <tr className="border-0">
                        <td colSpan={totalColumnCount} className="p-0">
                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                key={`expand-${key}`}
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
                                className="overflow-hidden border-t border-[var(--sam-border-subtle)] bg-[var(--sam-bg-subtle)]/75"
                              >
                                <div className="px-5 py-3.5 text-xs text-[var(--sam-text-secondary)]">
                                  {expandable.expandedRowRender(record)}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>

        {/* Loading Overlay when updating existing rows */}
        <AnimatePresence>
          {loading && visibleRows.length > 0 && (
            <motion.div
              key="table-loading-veil"
              role="status"
              aria-label="Loading table data"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: SAMARITAN_TRANSITIONS.micro }}
              exit={{ opacity: 0, transition: SAMARITAN_TRANSITIONS.exit }}
              className="absolute inset-0 z-20 flex items-center justify-center bg-[var(--sam-bg-surface)]/70 backdrop-blur-[1px]"
            >
              <div className="flex items-center gap-2 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] px-3 py-1.5 shadow-[var(--sam-shadow-md)]">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                  className="text-[var(--sam-accent-text)]"
                >
                  <circle
                    cx="10"
                    cy="10"
                    r="8"
                    stroke="currentColor"
                    strokeOpacity="0.22"
                    strokeWidth="2"
                  />
                  <path
                    d="M10 2A8 8 0 0 1 18 10"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="square"
                    className="origin-center animate-sam-spin"
                  />
                </svg>
                <span className="sam-font-telemetry text-[11px] uppercase tracking-[0.09em] text-[var(--sam-text-primary)]">
                  Syncing
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Built-in Pagination Footer */}
      {paginationEnabled && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] px-4 py-2.5">
          <span className="sam-font-telemetry text-[11px] uppercase tracking-[0.06em] text-[var(--sam-text-tertiary)]">
            Showing {rangeStart}–{rangeEnd} of {totalCount}
          </span>

          <nav
            aria-label="Table pagination"
            className="flex items-center gap-1"
          >
            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage <= 1}
              onClick={() => handlePageChange(currentPage - 1)}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-secondary)] transition-colors hover:border-[var(--sam-border-control-hover)] hover:text-[var(--sam-text-primary)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>

            {buildPageList(currentPage, totalPages).map((item, idx) =>
              item === "ellipsis" ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-1.5 sam-font-telemetry text-xs text-[var(--sam-text-tertiary)]"
                >
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  aria-current={item === currentPage ? "page" : undefined}
                  onClick={() => handlePageChange(item)}
                  className={cn(
                    "inline-flex h-7 min-w-[28px] cursor-pointer items-center justify-center rounded-[var(--sam-radius-sm)] border px-2 sam-font-telemetry text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]",
                    item === currentPage
                      ? "border-[var(--sam-accent)] bg-[var(--sam-accent)] text-white shadow-[var(--sam-shadow-sm)]"
                      : "border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-secondary)] hover:border-[var(--sam-border-control-hover)] hover:text-[var(--sam-text-primary)]"
                  )}
                >
                  {item}
                </button>
              )
            )}

            <button
              type="button"
              aria-label="Next page"
              disabled={currentPage >= totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-secondary)] transition-colors hover:border-[var(--sam-border-control-hover)] hover:text-[var(--sam-text-primary)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </nav>
        </div>
      )}

      {/* Portal Column Filter Popover (prevents clipping in overflow-hidden / short tables) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {openFilterKey &&
              filterCoords &&
              (() => {
                const activeCol = columns.find((c) => c.key === openFilterKey);
                if (!activeCol?.filters || activeCol.filters.length === 0) {
                  return null;
                }
                const colActiveFilters = activeFilters[activeCol.key] ?? [];
                return (
                  <motion.div
                    key={openFilterKey}
                    ref={filterMenuRef}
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
                    style={{
                      top: filterCoords.top,
                      left: filterCoords.left,
                    }}
                    className="fixed z-50 w-[184px] overflow-hidden rounded-[var(--sam-radius-md)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] text-left text-[var(--sam-text-primary)] shadow-[var(--sam-shadow-md)] will-change-transform"
                  >
                    <div className="max-h-52 overflow-y-auto p-1.5">
                      {activeCol.filters.map((f) => {
                        const checked = colActiveFilters.includes(f.value);
                        return (
                          <button
                            key={String(f.value)}
                            type="button"
                            onClick={() =>
                              toggleFilterValue(activeCol.key, f.value)
                            }
                            className="flex w-full cursor-pointer items-center gap-2 rounded-[var(--sam-radius-xs)] px-2 py-1.5 text-left sam-font-sans text-xs text-[var(--sam-text-primary)] transition-colors hover:bg-[var(--sam-bg-hover)]"
                          >
                            <span
                              className={cn(
                                "inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border",
                                checked
                                  ? "border-[var(--sam-accent)] bg-[var(--sam-accent)] text-white"
                                  : "border-[var(--sam-border-control)] bg-[var(--sam-bg-input)]"
                              )}
                            >
                              {checked && (
                                <svg
                                  viewBox="0 0 12 12"
                                  fill="none"
                                  className="h-2.5 w-2.5"
                                  aria-hidden="true"
                                >
                                  <path
                                    d="M2.2 6.2L4.8 8.8L9.8 3.2"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              )}
                            </span>
                            <span className="truncate">{f.text}</span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between border-t border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] px-2.5 py-1.5">
                      <button
                        type="button"
                        onClick={() => clearColumnFilter(activeCol.key)}
                        className="cursor-pointer sam-font-sans text-[11px] text-[var(--sam-text-secondary)] hover:text-[var(--sam-accent-text)]"
                      >
                        Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpenFilterKey(null)}
                        className="cursor-pointer rounded-[var(--sam-radius-xs)] bg-[var(--sam-accent)] px-2 py-0.5 sam-font-sans text-[11px] font-medium text-white hover:bg-[var(--sam-accent-hover)]"
                      >
                        Done
                      </button>
                    </div>
                  </motion.div>
                );
              })()}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
