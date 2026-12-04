"use client";

import React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";

export type BreadcrumbVariant = "default" | "slash";

export interface BreadcrumbItem {
  key?: string;
  title: React.ReactNode;
  href?: string;
  icon?: React.ReactNode;
  onClick?: (
    e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>
  ) => void;
  disabled?: boolean;
  className?: string;
}

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
  variant?: BreadcrumbVariant;
}

export function Breadcrumb({
  items,
  separator,
  variant = "default",
  className,
  ...rest
}: BreadcrumbProps) {
  const defaultSeparator =
    variant === "slash" ? (
      <span
        aria-hidden="true"
        className="sam-font-mono select-none text-[10px] tracking-[-0.1em] text-[var(--sam-accent-text)]/80"
      >
        ///
      </span>
    ) : (
      <ChevronRight
        aria-hidden="true"
        className="h-3.5 w-3.5 text-[var(--sam-text-tertiary)]"
      />
    );

  const renderedSeparator = separator ?? defaultSeparator;

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("sam-font-sans text-xs", className)}
      {...rest}
    >
      <ol className="m-0 flex flex-wrap items-center gap-1 list-none p-0">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          const isInteractive = !isLast && !item.disabled && (Boolean(item.href) || Boolean(item.onClick));

          const inner = (
            <>
              {item.icon && (
                <span className="inline-flex shrink-0 items-center text-[var(--sam-text-tertiary)] group-hover:text-[var(--sam-accent-text)] transition-colors">
                  {item.icon}
                </span>
              )}
              <span className="truncate">{item.title}</span>
            </>
          );

          const interactiveClass = cn(
            "group inline-flex items-center gap-1.5 rounded-[var(--sam-radius-xs)] px-1.5 py-0.5 transition-colors duration-150",
            "text-[var(--sam-text-secondary)] hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-accent-text)]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]",
            variant === "slash" &&
              "sam-font-display uppercase tracking-[0.08em] text-[11px] font-medium",
            item.className
          );

          return (
            <li
              key={item.key ?? `${idx}`}
              className="inline-flex min-w-0 items-center gap-1"
            >
              {isInteractive && item.href ? (
                <a
                  href={item.href}
                  onClick={(e) => {
                    samaritanAudio.play("click");
                    item.onClick?.(e);
                  }}
                  className={interactiveClass}
                >
                  {inner}
                </a>
              ) : isInteractive && item.onClick ? (
                <button
                  type="button"
                  onClick={(e) => {
                    samaritanAudio.play("click");
                    item.onClick?.(e);
                  }}
                  className={cn(interactiveClass, "cursor-pointer bg-transparent border-0")}
                >
                  {inner}
                </button>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-[var(--sam-radius-xs)] px-1.5 py-0.5",
                    variant === "slash" &&
                      "sam-font-display uppercase tracking-[0.08em] text-[11px]",
                    isLast
                      ? "font-semibold text-[var(--sam-text-primary)]"
                      : item.disabled
                        ? "cursor-not-allowed text-[var(--sam-text-disabled)]"
                        : "text-[var(--sam-text-secondary)]",
                    item.className
                  )}
                >
                  {inner}
                </span>
              )}

              {!isLast && (
                <span
                  aria-hidden="true"
                  className="mx-0.5 inline-flex shrink-0 items-center select-none"
                >
                  {renderedSeparator}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
