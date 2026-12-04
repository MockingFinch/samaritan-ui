"use client";

import React, {
  createContext,
  useContext,
  type MouseEvent,
  type ReactNode,
} from "react";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import type { ComponentSize } from "../../types";

export interface ListGridConfig {
  column?: number;
  gutter?: number;
}

interface ListContextValue {
  size: ComponentSize;
  isGrid: boolean;
}

const ListContext = createContext<ListContextValue>({
  size: "md",
  isGrid: false,
});

export interface ListProps<T = unknown> {
  dataSource?: T[];
  renderItem?: (item: T, index: number) => ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  bordered?: boolean;
  split?: boolean;
  loading?: boolean;
  size?: ComponentSize;
  grid?: ListGridConfig;
  emptyText?: ReactNode;
  rowKey?: keyof T | ((item: T, index: number) => string | number);
  children?: ReactNode;
  className?: string;
}

const HEADER_PADDING: Record<ComponentSize, string> = {
  sm: "px-3 py-2",
  md: "px-4 py-2.5",
  lg: "px-5 py-3.5",
};

const ITEM_PADDING: Record<ComponentSize, string> = {
  sm: "px-3 py-2 text-xs",
  md: "px-4 py-3 text-[13px]",
  lg: "px-5 py-4 text-sm",
};

export function List<T = unknown>({
  dataSource,
  renderItem,
  header,
  footer,
  bordered = true,
  split = true,
  loading = false,
  size: propSize,
  grid,
  emptyText = "No records found",
  rowKey,
  children,
  className,
}: ListProps<T>) {
  const { size: configSize } = useSamaritanConfig();
  const size = propSize ?? configSize;
  const isGrid = Boolean(grid);
  const gridCols = Math.max(1, grid?.column ?? 3);
  const gridGap = grid?.gutter ?? 12;

  const hasDataItems = Boolean(dataSource && renderItem);
  const isEmpty = !loading && hasDataItems && dataSource!.length === 0;

  const resolveKey = (item: T, index: number): string | number => {
    if (typeof rowKey === "function") return rowKey(item, index);
    if (rowKey && typeof item === "object" && item !== null && rowKey in item) {
      const val = item[rowKey];
      if (typeof val === "string" || typeof val === "number") return val;
    }
    return index;
  };

  return (
    <ListContext.Provider value={{ size, isGrid }}>
      <div
        className={cn(
          "flex w-full flex-col text-[var(--sam-text-primary)]",
          !isGrid && "overflow-hidden rounded-[var(--sam-radius-md)] bg-[var(--sam-bg-surface)]",
          !isGrid && bordered && "border border-[var(--sam-border)]",
          className
        )}
      >
        {header !== undefined && (
          <div
            className={cn(
              "sam-font-display text-xs font-semibold uppercase tracking-[0.11em] text-[var(--sam-text-primary)]",
              isGrid
                ? "mb-3 rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-header)]"
                : "border-b border-[var(--sam-border)] bg-[var(--sam-bg-header)]",
              HEADER_PADDING[size]
            )}
          >
            {header}
          </div>
        )}

        {loading ? (
          <div
            role="status"
            aria-label="Loading list"
            className={cn(
              isGrid
                ? "grid"
                : "flex flex-col divide-y divide-[var(--sam-border-subtle)]",
              !isGrid && "p-0"
            )}
            style={
              isGrid
                ? {
                    gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`,
                    gap: gridGap,
                  }
                : undefined
            }
          >
            {Array.from({ length: isGrid ? gridCols : 3 }).map((_, i) => (
              <div
                key={`skeleton-${i}`}
                className={cn(
                  "flex items-center gap-3",
                  isGrid
                    ? "rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] p-4"
                    : ITEM_PADDING[size]
                )}
              >
                <div className="h-9 w-9 shrink-0 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-subtle)] sam-hatch sam-shimmer-bar" />
                <div className="flex flex-1 flex-col gap-2">
                  <div className="h-3.5 w-2/5 rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-subtle)] sam-hatch sam-shimmer-bar" />
                  <div className="h-3 w-3/4 rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-subtle)] sam-hatch sam-shimmer-bar" />
                </div>
              </div>
            ))}
          </div>
        ) : isEmpty ? (
          <div
            className={cn(
              "flex flex-col items-center justify-center px-6 py-10 text-center sam-font-telemetry text-xs uppercase tracking-[0.09em] text-[var(--sam-text-tertiary)]",
              isGrid &&
                "rounded-[var(--sam-radius-md)] border border-dashed border-[var(--sam-border-strong)] sam-hatch"
            )}
          >
            {emptyText}
          </div>
        ) : isGrid ? (
          <ul
            role="list"
            style={{
              gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`,
              gap: gridGap,
            }}
            className="grid"
          >
            {hasDataItems
              ? dataSource!.map((item, idx) => (
                  <li key={resolveKey(item, idx)} className="min-w-0">
                    {renderItem!(item, idx)}
                  </li>
                ))
              : children}
          </ul>
        ) : (
          <ul
            role="list"
            className={cn(
              "flex flex-col",
              split && "divide-y divide-[var(--sam-border-subtle)]"
            )}
          >
            {hasDataItems
              ? dataSource!.map((item, idx) => (
                  <React.Fragment key={resolveKey(item, idx)}>
                    {renderItem!(item, idx)}
                  </React.Fragment>
                ))
              : children}
          </ul>
        )}

        {footer !== undefined && (
          <div
            className={cn(
              "text-xs text-[var(--sam-text-secondary)]",
              isGrid
                ? "mt-3 rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)]"
                : "border-t border-[var(--sam-border)] bg-[var(--sam-bg-subtle)]",
              HEADER_PADDING[size]
            )}
          >
            {footer}
          </div>
        )}
      </div>
    </ListContext.Provider>
  );
}

export interface ListItemProps {
  actions?: ReactNode[];
  extra?: ReactNode;
  children?: ReactNode;
  className?: string;
  onClick?: (e: MouseEvent<HTMLLIElement>) => void;
}

export function ListItem({
  actions,
  extra,
  children,
  className,
  onClick,
}: ListItemProps) {
  const { size, isGrid } = useContext(ListContext);

  const innerContent = (
    <>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="min-w-0 flex-1">{children}</div>
        {actions && actions.length > 0 && (
          <div className="flex shrink-0 items-center divide-x divide-[var(--sam-border)]">
            {actions.map((action, idx) => (
              <div
                key={idx}
                className="flex items-center px-2.5 first:pl-0 last:pr-0 text-xs text-[var(--sam-text-secondary)]"
              >
                {action}
              </div>
            ))}
          </div>
        )}
      </div>
      {extra && <div className="shrink-0">{extra}</div>}
    </>
  );

  if (isGrid) {
    return (
      <div
        onClick={
          onClick
            ? (e) => onClick(e as unknown as MouseEvent<HTMLLIElement>)
            : undefined
        }
        className={cn(
          "flex h-full flex-col justify-between gap-3 rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] transition-colors duration-150 hover:border-[var(--sam-border-strong)]",
          ITEM_PADDING[size],
          onClick && "cursor-pointer",
          className
        )}
      >
        {innerContent}
      </div>
    );
  }

  return (
    <li
      onClick={onClick}
      className={cn(
        "flex items-center justify-between gap-4 transition-colors duration-150 hover:bg-[var(--sam-bg-hover)]/55",
        ITEM_PADDING[size],
        onClick && "cursor-pointer",
        className
      )}
    >
      {innerContent}
    </li>
  );
}

export interface ListItemMetaProps {
  avatar?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  className?: string;
}

export function ListItemMeta({
  avatar,
  title,
  description,
  className,
}: ListItemMetaProps) {
  return (
    <div className={cn("flex items-start gap-3", className)}>
      {avatar && <div className="shrink-0 pt-0.5">{avatar}</div>}
      <div className="min-w-0 flex-1">
        {title !== undefined && (
          <div className="truncate sam-font-sans text-[13px] font-semibold text-[var(--sam-text-primary)]">
            {title}
          </div>
        )}
        {description !== undefined && (
          <div className="mt-0.5 sam-font-sans text-xs leading-relaxed text-[var(--sam-text-secondary)]">
            {description}
          </div>
        )}
      </div>
    </div>
  );
}
