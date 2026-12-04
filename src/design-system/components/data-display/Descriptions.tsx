"use client";

import React, { useMemo, type ReactNode } from "react";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import type { ComponentSize } from "../../types";

export interface DescriptionItem {
  key?: string;
  label: ReactNode;
  children: ReactNode;
  span?: number;
  labelClassName?: string;
  contentClassName?: string;
}

export interface DescriptionsProps {
  title?: ReactNode;
  extra?: ReactNode;
  bordered?: boolean;
  column?: number;
  size?: ComponentSize;
  layout?: "horizontal" | "vertical";
  colon?: boolean;
  items: DescriptionItem[];
  className?: string;
}

interface PackedCell {
  item: DescriptionItem;
  resolvedSpan: number;
  cellKey: string;
}

const CELL_PADDING: Record<ComponentSize, string> = {
  sm: "px-2.5 py-1.5 text-xs",
  md: "px-3.5 py-2.5 text-[13px]",
  lg: "px-4 py-3 text-sm",
};

const UNBORDERED_GAP: Record<ComponentSize, string> = {
  sm: "gap-x-4 gap-y-2.5",
  md: "gap-x-6 gap-y-3.5",
  lg: "gap-x-8 gap-y-4",
};

function packRows(items: DescriptionItem[], column: number): PackedCell[][] {
  const safeCol = Math.max(1, Math.floor(column));
  const rows: PackedCell[][] = [];
  let currentRow: PackedCell[] = [];
  let remaining = safeCol;

  items.forEach((item, index) => {
    const requested = Math.max(1, Math.floor(item.span ?? 1));
    const cellKey = item.key ?? `desc-${index}`;

    if (requested > remaining && currentRow.length > 0) {
      // Stretch previous row's last item to fill trailing gap
      currentRow[currentRow.length - 1].resolvedSpan += remaining;
      rows.push(currentRow);
      currentRow = [];
      remaining = safeCol;
    }

    const clamped = Math.min(requested, remaining);
    currentRow.push({ item, resolvedSpan: clamped, cellKey });
    remaining -= clamped;

    if (remaining === 0) {
      rows.push(currentRow);
      currentRow = [];
      remaining = safeCol;
    }
  });

  if (currentRow.length > 0) {
    currentRow[currentRow.length - 1].resolvedSpan += remaining;
    rows.push(currentRow);
  }

  return rows;
}

export function Descriptions({
  title,
  extra,
  bordered = false,
  column = 3,
  size: propSize,
  layout = "horizontal",
  colon,
  items,
  className,
}: DescriptionsProps) {
  const { size: configSize } = useSamaritanConfig();
  const size = propSize ?? configSize;
  const safeColumn = Math.max(1, Math.floor(column));
  const showColon = colon ?? (!bordered && layout === "horizontal");

  const rows = useMemo(
    () => packRows(items, safeColumn),
    [items, safeColumn]
  );

  const hasHeader = Boolean(title || extra);

  return (
    <div className={cn("w-full text-[var(--sam-text-primary)]", className)}>
      {hasHeader && (
        <div
          className={cn(
            "flex items-center justify-between gap-3",
            bordered
              ? "rounded-t-[var(--sam-radius-md)] border border-b-0 border-[var(--sam-border)] bg-[var(--sam-bg-header)] px-4 py-2.5"
              : "mb-3 pb-2 border-b border-[var(--sam-border)]"
          )}
        >
          <div className="flex min-w-0 items-center gap-2">
            {title && (
              <>
                <svg
                  width="8"
                  height="7"
                  viewBox="0 0 10 9"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <polygon points="5,0 10,9 0,9" fill="var(--sam-accent)" />
                </svg>
                <h3 className="truncate sam-font-display text-xs font-semibold uppercase tracking-[0.11em] text-[var(--sam-text-primary)]">
                  {title}
                </h3>
              </>
            )}
          </div>
          {extra && (
            <div className="flex shrink-0 items-center gap-2 text-xs text-[var(--sam-text-secondary)]">
              {extra}
            </div>
          )}
        </div>
      )}

      {bordered ? (
        <div
          className={cn(
            "w-full overflow-x-auto border border-[var(--sam-border)] bg-[var(--sam-bg-surface)]",
            hasHeader
              ? "rounded-b-[var(--sam-radius-md)]"
              : "rounded-[var(--sam-radius-md)]"
          )}
        >
          <table className="w-full border-collapse text-left">
            <tbody>
              {layout === "horizontal"
                ? rows.map((row, rowIdx) => (
                    <tr
                      key={`row-${rowIdx}`}
                      className={cn(
                        rowIdx > 0 && "border-t border-[var(--sam-border)]"
                      )}
                    >
                      {row.map(({ item, resolvedSpan, cellKey }, cellIdx) => (
                        <React.Fragment key={cellKey}>
                          <th
                            scope="row"
                            className={cn(
                              "w-[1%] whitespace-nowrap border-r border-[var(--sam-border)] bg-[var(--sam-bg-header)] align-top sam-font-display text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--sam-text-secondary)]",
                              cellIdx > 0 &&
                                "border-l border-[var(--sam-border)]",
                              CELL_PADDING[size],
                              item.labelClassName
                            )}
                          >
                            {item.label}
                          </th>
                          <td
                            colSpan={resolvedSpan * 2 - 1}
                            className={cn(
                              "bg-[var(--sam-bg-surface)] align-top sam-font-sans text-[var(--sam-text-primary)]",
                              CELL_PADDING[size],
                              item.contentClassName
                            )}
                          >
                            {item.children}
                          </td>
                        </React.Fragment>
                      ))}
                    </tr>
                  ))
                : rows.map((row, rowIdx) => (
                    <React.Fragment key={`vrow-${rowIdx}`}>
                      <tr
                        className={cn(
                          rowIdx > 0 && "border-t border-[var(--sam-border)]"
                        )}
                      >
                        {row.map(({ item, resolvedSpan, cellKey }, cellIdx) => (
                          <th
                            key={`${cellKey}-label`}
                            scope="col"
                            colSpan={resolvedSpan}
                            className={cn(
                              "bg-[var(--sam-bg-header)] align-top sam-font-display text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--sam-text-secondary)]",
                              cellIdx > 0 &&
                                "border-l border-[var(--sam-border)]",
                              CELL_PADDING[size],
                              item.labelClassName
                            )}
                          >
                            {item.label}
                          </th>
                        ))}
                      </tr>
                      <tr className="border-t border-[var(--sam-border-subtle)]">
                        {row.map(({ item, resolvedSpan, cellKey }, cellIdx) => (
                          <td
                            key={`${cellKey}-value`}
                            colSpan={resolvedSpan}
                            className={cn(
                              "bg-[var(--sam-bg-surface)] align-top sam-font-sans text-[var(--sam-text-primary)]",
                              cellIdx > 0 &&
                                "border-l border-[var(--sam-border)]",
                              CELL_PADDING[size],
                              item.contentClassName
                            )}
                          >
                            {item.children}
                          </td>
                        ))}
                      </tr>
                    </React.Fragment>
                  ))}
            </tbody>
          </table>
        </div>
      ) : (
        <dl
          style={{
            gridTemplateColumns: `repeat(${safeColumn}, minmax(0, 1fr))`,
          }}
          className={cn("grid", UNBORDERED_GAP[size])}
        >
          {items.map((item, idx) => {
            const clampedSpan = Math.min(
              Math.max(1, Math.floor(item.span ?? 1)),
              safeColumn
            );
            return (
              <div
                key={item.key ?? `u-desc-${idx}`}
                style={
                  clampedSpan > 1
                    ? { gridColumn: `span ${clampedSpan} / span ${clampedSpan}` }
                    : undefined
                }
                className={cn(
                  "flex min-w-0",
                  layout === "vertical"
                    ? "flex-col gap-1"
                    : "flex-row items-baseline gap-2"
                )}
              >
                <dt
                  className={cn(
                    "shrink-0 sam-font-display text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--sam-text-tertiary)]",
                    item.labelClassName
                  )}
                >
                  {item.label}
                  {showColon && (
                    <span aria-hidden="true" className="ml-0.5">
                      :
                    </span>
                  )}
                </dt>
                <dd
                  className={cn(
                    "min-w-0 flex-1 sam-font-sans text-[13px] text-[var(--sam-text-primary)]",
                    size === "sm" && "text-xs",
                    size === "lg" && "text-sm",
                    item.contentClassName
                  )}
                >
                  {item.children}
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </div>
  );
}
