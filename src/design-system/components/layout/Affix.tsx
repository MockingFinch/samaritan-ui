"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "../../lib/cn";

export interface AffixProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Offset from the top of the scroll container when pinned (px) */
  offsetTop?: number;
  /** Offset from the bottom of the scroll container when pinned (px) */
  offsetBottom?: number;
  /** Optional custom scroll container getter (defaults to window) */
  target?: () => HTMLElement | Window | null;
  /** Invoked whenever pinned state toggles */
  onChange?: (affixed: boolean) => void;
  children?: React.ReactNode;
}

export function Affix({
  offsetTop,
  offsetBottom,
  target,
  onChange,
  className,
  style,
  children,
  ...rest
}: AffixProps) {
  const stickyRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const affixedRef = useRef(false);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const [affixed, setAffixed] = useState(false);

  const isBottom = offsetBottom !== undefined && offsetTop === undefined;
  const resolvedTop = isBottom ? undefined : offsetTop ?? 0;
  const resolvedBottom = isBottom ? offsetBottom : undefined;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const scrollContainer = target ? target() : window;
    if (!scrollContainer) return;

    const updateAffix = () => {
      const sentinel = sentinelRef.current;
      if (!sentinel) return;

      let containerTop = 0;
      let containerBottom = window.innerHeight;
      if (scrollContainer instanceof HTMLElement) {
        const containerRect = scrollContainer.getBoundingClientRect();
        containerTop = containerRect.top;
        containerBottom = containerRect.bottom;
      }

      const sentinelRect = sentinel.getBoundingClientRect();
      const nextAffixed = isBottom
        ? sentinelRect.bottom > containerBottom - (resolvedBottom ?? 0)
        : sentinelRect.top < containerTop + (resolvedTop ?? 0);

      if (nextAffixed !== affixedRef.current) {
        affixedRef.current = nextAffixed;
        setAffixed(nextAffixed);
        onChangeRef.current?.(nextAffixed);
      }
    };

    updateAffix();
    scrollContainer.addEventListener("scroll", updateAffix, { passive: true });
    window.addEventListener("resize", updateAffix, { passive: true });
    return () => {
      scrollContainer.removeEventListener("scroll", updateAffix);
      window.removeEventListener("resize", updateAffix);
    };
  }, [isBottom, resolvedTop, resolvedBottom, target]);

  const stickyStyle: React.CSSProperties = {
    position: "sticky",
    ...(resolvedTop !== undefined ? { top: `${resolvedTop}px` } : {}),
    ...(resolvedBottom !== undefined ? { bottom: `${resolvedBottom}px` } : {}),
    ...style,
  };

  return (
    <>
      {!isBottom && (
        <div
          ref={sentinelRef}
          aria-hidden="true"
          className="pointer-events-none h-0 w-full"
        />
      )}
      <div
        ref={stickyRef}
        data-affixed={affixed ? "true" : "false"}
        style={stickyStyle}
        className={cn(
          "z-30 rounded-[var(--sam-radius-sm)] transition-shadow duration-150 ease-[var(--sam-ease-fluid)]",
          affixed && "shadow-[var(--sam-shadow-md)]",
          className
        )}
        {...rest}
      >
        {children}
      </div>
      {isBottom && (
        <div
          ref={sentinelRef}
          aria-hidden="true"
          className="pointer-events-none h-0 w-full"
        />
      )}
    </>
  );
}
