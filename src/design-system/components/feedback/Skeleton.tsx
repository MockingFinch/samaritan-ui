"use client";

import React from "react";
import { cn } from "../../lib/cn";
import type { ComponentSize } from "../../types";

export interface SkeletonProps {
  loading?: boolean;
  active?: boolean;
  avatar?: boolean;
  title?: boolean;
  rows?: number;
  children?: React.ReactNode;
  className?: string;
}

function SkeletonBlock({
  active = true,
  className,
}: {
  active?: boolean;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "sam-hatch rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-subtle)]",
        active && "sam-shimmer-bar",
        className
      )}
    />
  );
}

export function Skeleton({
  loading = true,
  active = true,
  avatar = false,
  title = true,
  rows = 3,
  children,
  className,
}: SkeletonProps) {
  if (!loading) {
    return <>{children}</>;
  }

  return (
    <div
      role="status"
      aria-label="Loading content"
      className={cn("flex items-start gap-4 w-full", className)}
    >
      {avatar && (
        <SkeletonBlock
          active={active}
          className="w-10 h-10 shrink-0 rounded-[var(--sam-radius-sm)]"
        />
      )}
      <div className="flex-1 space-y-2.5 min-w-0">
        {title && <SkeletonBlock active={active} className="h-4 w-2/5" />}
        {Array.from({ length: Math.max(1, rows) }).map((_, idx) => (
          <SkeletonBlock
            key={idx}
            active={active}
            className={cn("h-3", idx === rows - 1 ? "w-3/5" : "w-full")}
          />
        ))}
      </div>
    </div>
  );
}

export function SkeletonButton({
  active = true,
  size = "md",
  block = false,
  className,
}: {
  active?: boolean;
  size?: ComponentSize;
  block?: boolean;
  className?: string;
}) {
  const h = size === "sm" ? "h-7" : size === "lg" ? "h-11" : "h-9";
  return (
    <SkeletonBlock
      active={active}
      className={cn(
        "rounded-[var(--sam-radius-sm)]",
        h,
        block ? "w-full" : "w-24",
        className
      )}
    />
  );
}

export function SkeletonInput({
  active = true,
  size = "md",
  block = false,
  className,
}: {
  active?: boolean;
  size?: ComponentSize;
  block?: boolean;
  className?: string;
}) {
  const h = size === "sm" ? "h-7" : size === "lg" ? "h-11" : "h-9";
  return (
    <SkeletonBlock
      active={active}
      className={cn(
        "rounded-[var(--sam-radius-sm)]",
        h,
        block ? "w-full" : "w-56",
        className
      )}
    />
  );
}

export function SkeletonAvatar({
  active = true,
  size = "md",
  className,
}: {
  active?: boolean;
  size?: ComponentSize;
  className?: string;
}) {
  const dim = size === "sm" ? "w-7 h-7" : size === "lg" ? "w-12 h-12" : "w-9 h-9";
  return (
    <SkeletonBlock
      active={active}
      className={cn("rounded-[var(--sam-radius-sm)]", dim, className)}
    />
  );
}

export function SkeletonImage({
  active = true,
  className,
}: {
  active?: boolean;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "sam-hatch rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] flex items-center justify-center w-full h-36",
        active && "sam-shimmer-bar",
        className
      )}
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        className="text-[var(--sam-text-tertiary)] opacity-70"
      >
        <rect x="2" y="2" width="24" height="24" rx="3" stroke="currentColor" strokeWidth="1.2" />
        <path d="M2 20L9 13L15 19L19 15L26 22" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="19" cy="9" r="2" fill="currentColor" />
      </svg>
    </div>
  );
}
