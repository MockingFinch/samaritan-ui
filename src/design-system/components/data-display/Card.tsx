"use client";

import React, { type MouseEvent, type ReactNode } from "react";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import type { ComponentSize } from "../../types";

export interface CardProps {
  title?: ReactNode;
  extra?: ReactNode;
  bordered?: boolean;
  hoverable?: boolean;
  loading?: boolean;
  size?: ComponentSize;
  actions?: ReactNode[];
  cover?: ReactNode;
  headerTone?: "alloy" | "plain";
  code?: string;
  children?: ReactNode;
  className?: string;
  bodyClassName?: string;
  onClick?: (e: MouseEvent<HTMLDivElement>) => void;
}

const HEADER_PADDING: Record<ComponentSize, string> = {
  sm: "px-3 py-2",
  md: "px-4 py-2.5",
  lg: "px-5 py-3.5",
};

const BODY_PADDING: Record<ComponentSize, string> = {
  sm: "p-3",
  md: "p-4",
  lg: "p-5",
};

export function Card({
  title,
  extra,
  bordered = true,
  hoverable = false,
  loading = false,
  size,
  actions,
  cover,
  headerTone = "alloy",
  code,
  children,
  className,
  bodyClassName,
  onClick,
}: CardProps) {
  const { size: configSize } = useSamaritanConfig();
  const resolvedSize = size ?? configSize;
  const hasHeader = Boolean(title || extra || code);

  return (
    <div
      onClick={onClick}
      className={cn(
        "group relative flex flex-col rounded-[var(--sam-radius-md)] bg-[var(--sam-bg-surface)] text-[var(--sam-text-primary)]",
        bordered && "border border-[var(--sam-border)]",
        hoverable &&
          "cursor-pointer transition-[border-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-[1px] hover:border-[var(--sam-border-strong)] hover:shadow-[var(--sam-shadow-md)]",
        className
      )}
    >
      {/* Subtle top-left hover accent reveal */}
      {hoverable && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1 top-0 h-[2px] origin-left scale-x-0 bg-[var(--sam-accent)] transition-transform duration-200 group-hover:scale-x-100"
        />
      )}

      {hasHeader && (
        <div
          className={cn(
            "flex items-center justify-between gap-3 rounded-t-[calc(var(--sam-radius-md)-1px)] border-b border-[var(--sam-border)]",
            headerTone === "alloy"
              ? "bg-[var(--sam-bg-header)]"
              : "bg-[var(--sam-bg-surface)]",
            HEADER_PADDING[resolvedSize]
          )}
        >
          <div className="flex min-w-0 items-center gap-2">
            {title && (
              <h3 className="truncate sam-font-display text-xs font-semibold uppercase tracking-[0.11em] text-[var(--sam-text-primary)]">
                {title}
              </h3>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            {extra && (
              <div className="flex items-center gap-2 text-xs text-[var(--sam-text-secondary)]">
                {extra}
              </div>
            )}
            {code && (
              <span className="rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-surface)] px-1.5 py-0.5 sam-font-telemetry text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--sam-text-secondary)]">
                {code}
              </span>
            )}
          </div>
        </div>
      )}

      {cover && (
        <div
          className={cn(
            "overflow-hidden border-b border-[var(--sam-border)]",
            !hasHeader && "rounded-t-[calc(var(--sam-radius-md)-1px)]"
          )}
        >
          {cover}
        </div>
      )}

      <div className={cn("flex-1", BODY_PADDING[resolvedSize], bodyClassName)}>
        {loading ? (
          <div
            role="status"
            aria-label="Loading card content"
            className="flex flex-col gap-3"
          >
            <div className="h-4 w-2/5 border border-[var(--sam-border-subtle)] sam-hatch sam-shimmer-bar" />
            <div className="h-3 w-full border border-[var(--sam-border-subtle)] sam-hatch sam-shimmer-bar" />
            <div className="h-3 w-5/6 border border-[var(--sam-border-subtle)] sam-hatch sam-shimmer-bar" />
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="h-7 border border-[var(--sam-border-subtle)] sam-hatch sam-shimmer-bar" />
              <div className="h-7 border border-[var(--sam-border-subtle)] sam-hatch sam-shimmer-bar" />
              <div className="h-7 border border-[var(--sam-border-subtle)] sam-hatch sam-shimmer-bar" />
            </div>
          </div>
        ) : (
          children
        )}
      </div>

      {actions && actions.length > 0 && (
        <div className="flex items-stretch divide-x divide-[var(--sam-border)] rounded-b-[calc(var(--sam-radius-md)-1px)] overflow-hidden border-t border-[var(--sam-border)] bg-[var(--sam-bg-subtle)]">
          {actions.map((action, idx) => (
            <div
              key={idx}
              className="flex flex-1 items-center justify-center px-3 py-2 text-xs text-[var(--sam-text-secondary)] transition-colors hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-text-primary)]"
            >
              {action}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export interface CardMetaProps {
  avatar?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  className?: string;
}

export function CardMeta({
  avatar,
  title,
  description,
  className,
}: CardMetaProps) {
  return (
    <div className={cn("flex items-start gap-3", className)}>
      {avatar && <div className="shrink-0">{avatar}</div>}
      <div className="min-w-0 flex-1">
        {title && (
          <div className="truncate sam-font-sans text-sm font-semibold text-[var(--sam-text-primary)]">
            {title}
          </div>
        )}
        {description && (
          <div className="mt-1 sam-font-sans text-xs leading-relaxed text-[var(--sam-text-secondary)]">
            {description}
          </div>
        )}
      </div>
    </div>
  );
}

export interface CardGridProps {
  hoverable?: boolean;
  children?: ReactNode;
  className?: string;
  onClick?: (e: MouseEvent<HTMLDivElement>) => void;
}

export function CardGrid({
  hoverable = true,
  children,
  className,
  onClick,
}: CardGridProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "relative border border-[var(--sam-border-subtle)] bg-[var(--sam-bg-surface)] p-4",
        hoverable &&
          "cursor-pointer transition-colors duration-150 hover:z-10 hover:border-[var(--sam-border-strong)] hover:bg-[var(--sam-bg-hover)]",
        className
      )}
    >
      {children}
    </div>
  );
}
