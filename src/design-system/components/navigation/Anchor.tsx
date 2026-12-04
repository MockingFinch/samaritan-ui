"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_SPRINGS } from "../../tokens/motion";

export type AnchorDirection = "vertical" | "horizontal";

export interface AnchorItem {
  key: string;
  href: string;
  title: React.ReactNode;
  children?: AnchorItem[];
}

export interface AnchorProps {
  items: AnchorItem[];
  direction?: AnchorDirection;
  offsetTop?: number;
  targetOffset?: number;
  bounds?: number;
  /** Pin anchor rail using CSS sticky positioning (default: true) */
  affix?: boolean;
  getContainer?: () => HTMLElement | Window | null;
  onChange?: (currentActiveLink: string) => void;
  onClick?: (
    e: React.MouseEvent<HTMLAnchorElement>,
    link: { title: React.ReactNode; href: string }
  ) => void;
  className?: string;
  style?: React.CSSProperties;
}

interface FlatAnchorLink {
  key: string;
  href: string;
  id: string | null;
}

function flattenItems(items: AnchorItem[]): FlatAnchorLink[] {
  const out: FlatAnchorLink[] = [];
  const visit = (list: AnchorItem[]) => {
    for (const item of list) {
      const id = item.href.startsWith("#") ? item.href.slice(1) : null;
      out.push({ key: item.key, href: item.href, id });
      if (item.children && item.children.length > 0) {
        visit(item.children);
      }
    }
  };
  visit(items);
  return out;
}

export function Anchor({
  items,
  direction = "vertical",
  offsetTop = 0,
  targetOffset,
  bounds = 8,
  affix = true,
  getContainer,
  onChange,
  onClick,
  className,
  style,
}: AnchorProps) {
  const instanceId = useId();
  const flatLinks = useMemo(() => flattenItems(items), [items]);
  const [activeHref, setActiveHref] = useState<string>(flatLinks[0]?.href ?? "");
  const activeHrefRef = useRef(activeHref);
  activeHrefRef.current = activeHref;

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const lockUntilRef = useRef<number>(0);
  const resolvedTargetOffset = targetOffset ?? offsetTop;

  const updateActive = useCallback((href: string) => {
    if (href && href !== activeHrefRef.current) {
      activeHrefRef.current = href;
      setActiveHref(href);
      onChangeRef.current?.(href);
    }
  }, []);

  // Scroll spy via IntersectionObserver + passive scroll fallback
  useEffect(() => {
    if (typeof window === "undefined" || flatLinks.length === 0) return;

    const container = getContainer ? getContainer() : window;
    if (!container) return;

    const targets: Array<{ href: string; el: HTMLElement }> = [];
    for (const link of flatLinks) {
      if (!link.id) continue;
      const el = document.getElementById(link.id);
      if (el) targets.push({ href: link.href, el });
    }
    if (targets.length === 0) return;

    const computeActive = () => {
      if (Date.now() < lockUntilRef.current) return;

      const containerTop =
        container instanceof HTMLElement
          ? container.getBoundingClientRect().top
          : 0;

      const threshold = containerTop + resolvedTargetOffset + bounds;
      let current = targets[0].href;

      for (const entry of targets) {
        const rect = entry.el.getBoundingClientRect();
        if (rect.top <= threshold) {
          current = entry.href;
        }
      }

      updateActive(current);
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        () => {
          computeActive();
        },
        {
          root: container instanceof HTMLElement ? container : null,
          rootMargin: `-${resolvedTargetOffset}px 0px -65% 0px`,
          threshold: [0, 0.25, 0.5, 1],
        }
      );
      targets.forEach((t) => observer?.observe(t.el));
    }

    computeActive();
    container.addEventListener("scroll", computeActive, { passive: true });
    return () => {
      observer?.disconnect();
      container.removeEventListener("scroll", computeActive);
    };
  }, [flatLinks, getContainer, resolvedTargetOffset, bounds, updateActive]);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: AnchorItem
  ) => {
    onClick?.(e, { title: item.title, href: item.href });
    samaritanAudio.play("click");

    if (item.href.startsWith("#")) {
      e.preventDefault();
      const targetId = item.href.slice(1);
      const targetEl =
        typeof document !== "undefined"
          ? document.getElementById(targetId)
          : null;

      lockUntilRef.current = Date.now() + 550;
      updateActive(item.href);

      if (targetEl && typeof window !== "undefined") {
        const container = getContainer ? getContainer() : window;
        if (container instanceof HTMLElement) {
          const containerRect = container.getBoundingClientRect();
          const targetRect = targetEl.getBoundingClientRect();
          const nextTop =
            targetRect.top -
            containerRect.top +
            container.scrollTop -
            resolvedTargetOffset;
          container.scrollTo({ top: Math.max(0, nextTop), behavior: "smooth" });
        } else {
          const nextTop =
            targetEl.getBoundingClientRect().top +
            window.scrollY -
            resolvedTargetOffset;
          window.scrollTo({ top: Math.max(0, nextTop), behavior: "smooth" });
        }
      }
    }
  };

  const renderVerticalItems = (list: AnchorItem[], depth = 0) => (
    <ul className="m-0 list-none p-0">
      {list.map((item) => {
        const isActive = item.href === activeHref;
        return (
          <li key={item.key} className="relative">
            <a
              href={item.href}
              aria-current={isActive ? "location" : undefined}
              onClick={(e) => handleLinkClick(e, item)}
              style={{ paddingLeft: `${12 + depth * 14}px` }}
              className={cn(
                "relative flex items-center rounded-r-[var(--sam-radius-xs)] py-1.5 pr-3 text-[13px] transition-colors duration-150",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)] focus-visible:ring-inset",
                depth === 0 ? "sam-font-sans" : "sam-font-sans text-xs",
                isActive
                  ? "bg-[var(--sam-accent-soft)] font-medium text-[var(--sam-accent-text)]"
                  : "text-[var(--sam-text-secondary)] hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-text-primary)]"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={`sam-anchor-v-${instanceId}`}
                  transition={SAMARITAN_SPRINGS.indicator}
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-px inset-y-1 w-[2px] rounded-full bg-[var(--sam-accent)]"
                />
              )}
              <span className="truncate">{item.title}</span>
            </a>
            {item.children && item.children.length > 0 && (
              renderVerticalItems(item.children, depth + 1)
            )}
          </li>
        );
      })}
    </ul>
  );

  const stickyStyle: React.CSSProperties = affix
    ? { position: "sticky", top: `${offsetTop}px`, ...style }
    : { ...style };

  if (direction === "horizontal") {
    return (
      <nav
        aria-label="Section navigation"
        style={stickyStyle}
        className={cn(
          "relative flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-[var(--sam-border)] bg-[var(--sam-bg-canvas)]",
          className
        )}
      >
        {items.map((item) => {
          const isActive = item.href === activeHref;
          return (
            <a
              key={item.key}
              href={item.href}
              aria-current={isActive ? "location" : undefined}
              onClick={(e) => handleLinkClick(e, item)}
              className={cn(
                "relative inline-flex shrink-0 items-center whitespace-nowrap rounded-t-[var(--sam-radius-xs)] px-3 py-2 sam-font-display text-xs font-semibold uppercase tracking-[0.09em] transition-colors duration-150",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)] focus-visible:ring-inset",
                isActive
                  ? "text-[var(--sam-accent-text)]"
                  : "text-[var(--sam-text-secondary)] hover:text-[var(--sam-text-primary)]"
              )}
            >
              {item.title}
              {isActive && (
                <motion.span
                  layoutId={`sam-anchor-h-${instanceId}`}
                  transition={SAMARITAN_SPRINGS.indicator}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 -bottom-px h-[2px] bg-[var(--sam-accent)]"
                />
              )}
            </a>
          );
        })}
      </nav>
    );
  }

  return (
    <nav
      aria-label="Section navigation"
      style={stickyStyle}
      className={cn(
        "relative border-l border-[var(--sam-border)]",
        className
      )}
    >
      {renderVerticalItems(items, 0)}
    </nav>
  );
}
