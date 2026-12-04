"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import {
  SAMARITAN_EASING,
  SAMARITAN_SPRINGS,
  SAMARITAN_TRANSITIONS,
} from "../../tokens/motion";

/* ==========================================================================
   MENU TYPES
   ========================================================================== */

export type MenuMode = "vertical" | "horizontal" | "inline";

export interface MenuItem {
  key: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  children?: MenuItem[];
  disabled?: boolean;
  danger?: boolean;
  badge?: React.ReactNode;
  type?: "item" | "group" | "divider";
}

export interface MenuProps {
  items: MenuItem[];
  mode?: MenuMode;
  selectedKey?: string;
  defaultSelectedKey?: string;
  onSelect?: (key: string) => void;
  openKeys?: string[];
  defaultOpenKeys?: string[];
  onOpenChange?: (openKeys: string[]) => void;
  inlineCollapsed?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

function containsSelectedKey(items: MenuItem[] | undefined, targetKey: string): boolean {
  if (!items || !targetKey) return false;
  for (const item of items) {
    if (item.key === targetKey) return true;
    if (item.children && containsSelectedKey(item.children, targetKey)) {
      return true;
    }
  }
  return false;
}

/* ==========================================================================
   MENU COMPONENT
   ========================================================================== */

export function Menu({
  items,
  mode = "inline",
  selectedKey: controlledSelectedKey,
  defaultSelectedKey = "",
  onSelect,
  openKeys: controlledOpenKeys,
  defaultOpenKeys = [],
  onOpenChange,
  inlineCollapsed = false,
  className,
  style,
}: MenuProps) {
  const instanceId = useId();
  const rootRef = useRef<HTMLUListElement>(null);
  const flyoutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [internalSelected, setInternalSelected] = useState<string>(defaultSelectedKey);
  const [internalOpenKeys, setInternalOpenKeys] = useState<string[]>(defaultOpenKeys);
  const [hoveredFlyoutKey, setHoveredFlyoutKey] = useState<string | null>(null);
  const [hoveredTooltipKey, setHoveredTooltipKey] = useState<string | null>(null);

  const activeKey = controlledSelectedKey ?? internalSelected;
  const openKeys = controlledOpenKeys ?? internalOpenKeys;

  const isHorizontal = mode === "horizontal";
  const isCollapsed = mode === "inline" && inlineCollapsed;
  const usesFlyout = mode === "vertical" || isHorizontal || isCollapsed;

  useEffect(() => {
    return () => {
      if (flyoutTimerRef.current) clearTimeout(flyoutTimerRef.current);
    };
  }, []);

  // Close flyouts on outside click or Escape
  useEffect(() => {
    if (!hoveredFlyoutKey) return;

    const handleOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (rootRef.current && target && !rootRef.current.contains(target)) {
        setHoveredFlyoutKey(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setHoveredFlyoutKey(null);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [hoveredFlyoutKey]);

  const selectItem = useCallback(
    (key: string) => {
      samaritanAudio.play("click");
      if (controlledSelectedKey === undefined) {
        setInternalSelected(key);
      }
      onSelect?.(key);
      if (usesFlyout) {
        setHoveredFlyoutKey(null);
      }
    },
    [controlledSelectedKey, onSelect, usesFlyout]
  );

  const toggleOpenKey = useCallback(
    (key: string) => {
      const exists = openKeys.includes(key);
      const next = exists
        ? openKeys.filter((k) => k !== key)
        : [...openKeys, key];
      samaritanAudio.play(exists ? "click" : "aperture");
      if (controlledOpenKeys === undefined) {
        setInternalOpenKeys(next);
      }
      onOpenChange?.(next);
    },
    [openKeys, controlledOpenKeys, onOpenChange]
  );

  const openFlyout = useCallback((key: string) => {
    if (flyoutTimerRef.current) clearTimeout(flyoutTimerRef.current);
    setHoveredFlyoutKey(key);
  }, []);

  const scheduleCloseFlyout = useCallback(() => {
    if (flyoutTimerRef.current) clearTimeout(flyoutTimerRef.current);
    flyoutTimerRef.current = setTimeout(() => {
      setHoveredFlyoutKey(null);
    }, 115);
  }, []);

  const handleRootKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    const focusable = Array.from(
      rootRef.current?.querySelectorAll<HTMLButtonElement>(
        "button[data-sam-menuitem='true']:not(:disabled)"
      ) ?? []
    );
    if (focusable.length === 0) return;

    const currentIdx = focusable.indexOf(
      document.activeElement as HTMLButtonElement
    );
    if (currentIdx === -1) return;

    const nextKey = isHorizontal ? "ArrowRight" : "ArrowDown";
    const prevKey = isHorizontal ? "ArrowLeft" : "ArrowUp";

    if (e.key === nextKey) {
      e.preventDefault();
      focusable[(currentIdx + 1) % focusable.length]?.focus();
    } else if (e.key === prevKey) {
      e.preventDefault();
      focusable[(currentIdx - 1 + focusable.length) % focusable.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      focusable[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      focusable[focusable.length - 1]?.focus();
    }
  };

  // Render floating submenu items inside an aperture popover
  const renderFlyoutList = (subItems: MenuItem[]) => (
    <ul role="menu" className="m-0 list-none space-y-0.5 p-0">
      {subItems.map((sub) => {
        if (sub.type === "divider") {
          return (
            <li
              key={sub.key}
              role="separator"
              className="my-1 border-t border-[var(--sam-border-subtle)]"
            />
          );
        }
        if (sub.type === "group") {
          return (
            <li key={sub.key} role="presentation" className="pt-1 first:pt-0">
              <div className="sam-font-mono px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)] select-none">
                {sub.label}
              </div>
              {sub.children && renderFlyoutList(sub.children)}
            </li>
          );
        }

        const isSelected = sub.key === activeKey;
        const hasChildren = Boolean(sub.children && sub.children.length > 0);
        const childSelected = hasChildren && containsSelectedKey(sub.children, activeKey);

        return (
          <li key={sub.key} role="none" className="relative">
            <button
              type="button"
              role="menuitem"
              data-sam-menuitem="true"
              disabled={sub.disabled}
              aria-current={isSelected ? "page" : undefined}
              onClick={() => {
                if (sub.disabled) return;
                if (!hasChildren) {
                  selectItem(sub.key);
                }
              }}
              className={cn(
                "relative flex w-full items-center justify-between gap-2.5 rounded-[var(--sam-radius-xs)] px-2.5 py-1.5 text-left sam-font-sans text-[13px] transition-colors duration-100",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)] focus-visible:ring-inset",
                sub.disabled
                  ? "cursor-not-allowed text-[var(--sam-text-disabled)] opacity-50"
                  : sub.danger
                    ? "cursor-pointer text-[var(--sam-error)] hover:bg-[var(--sam-error-soft)]"
                    : isSelected
                      ? "cursor-pointer bg-[var(--sam-accent-soft)] font-medium text-[var(--sam-text-primary)]"
                      : childSelected
                        ? "cursor-pointer text-[var(--sam-accent-text)] hover:bg-[var(--sam-bg-hover)]"
                        : "cursor-pointer text-[var(--sam-text-primary)] hover:bg-[var(--sam-bg-hover)]"
              )}
            >
              <span className="flex min-w-0 items-center gap-2">
                {sub.icon && (
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center [&>svg]:h-3.5 [&>svg]:w-3.5",
                      sub.danger
                        ? "text-[var(--sam-error)]"
                        : isSelected || childSelected
                          ? "text-[var(--sam-accent-text)]"
                          : "text-[var(--sam-text-tertiary)]"
                    )}
                  >
                    {sub.icon}
                  </span>
                )}
                <span className="truncate">{sub.label}</span>
              </span>
              {sub.badge !== undefined && (
                <span className="sam-font-telemetry shrink-0 rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] px-1.5 py-0.5 text-[10px] leading-none text-[var(--sam-text-secondary)]">
                  {sub.badge}
                </span>
              )}
            </button>
            {hasChildren && sub.children && (
              <div className="ml-3 mt-0.5 border-l border-[var(--sam-border-subtle)] pl-1.5">
                {renderFlyoutList(sub.children)}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );

  // Render inline / vertical / horizontal menu nodes
  const renderItems = (list: MenuItem[], depth = 0): React.ReactNode =>
    list.map((item) => {
      if (item.type === "divider") {
        return (
          <li
            key={item.key}
            role="separator"
            className={cn(
              isHorizontal && depth === 0
                ? "my-2 mx-1 self-stretch border-l border-[var(--sam-border)]"
                : "my-1.5 border-t border-[var(--sam-border-subtle)]"
            )}
          />
        );
      }

      if (item.type === "group") {
        if (isCollapsed && depth === 0) {
          return (
            <React.Fragment key={item.key}>
              <li
                role="separator"
                className="my-1.5 mx-2 border-t border-[var(--sam-border-subtle)]"
              />
              {item.children && renderItems(item.children, depth)}
            </React.Fragment>
          );
        }
        return (
          <li key={item.key} role="presentation" className="mt-2 first:mt-0">
            <div className="sam-font-mono px-3 py-1 text-[10px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)] select-none">
              {item.label}
            </div>
            {item.children && (
              <ul role="group" className="m-0 list-none space-y-0.5 p-0">
                {renderItems(item.children, depth)}
              </ul>
            )}
          </li>
        );
      }

      const hasChildren = Boolean(item.children && item.children.length > 0);
      const isSelected = item.key === activeKey;
      const hasSelectedChild =
        hasChildren && containsSelectedKey(item.children, activeKey);
      const isInlineOpen = !usesFlyout && openKeys.includes(item.key);
      const isFlyoutOpen = usesFlyout && hoveredFlyoutKey === item.key;

      // Active highlight applies to selected leaf, OR to parent when collapsed/horizontal & descendant selected
      const showActiveIndicator =
        isSelected || ((isHorizontal || isCollapsed) && hasSelectedChild);

      const handleClick = () => {
        if (item.disabled) return;
        if (hasChildren) {
          if (usesFlyout) {
            samaritanAudio.play("aperture");
            setHoveredFlyoutKey((prev) => (prev === item.key ? null : item.key));
          } else {
            toggleOpenKey(item.key);
          }
        } else {
          selectItem(item.key);
        }
      };

      const itemPaddingLeft =
        !isHorizontal && !isCollapsed ? `${12 + depth * 16}px` : undefined;

      return (
        <li
          key={item.key}
          role="none"
          onMouseEnter={() => {
            if (item.disabled) return;
            if (usesFlyout && hasChildren) {
              openFlyout(item.key);
            } else if (isCollapsed && !hasChildren) {
              setHoveredTooltipKey(item.key);
            }
          }}
          onMouseLeave={() => {
            if (usesFlyout && hasChildren) {
              scheduleCloseFlyout();
            } else if (isCollapsed && !hasChildren) {
              setHoveredTooltipKey((prev) => (prev === item.key ? null : prev));
            }
          }}
          className="relative"
        >
          <button
            type="button"
            role="menuitem"
            data-sam-menuitem="true"
            disabled={item.disabled}
            aria-current={isSelected ? "page" : undefined}
            aria-expanded={
              hasChildren ? (usesFlyout ? isFlyoutOpen : isInlineOpen) : undefined
            }
            aria-haspopup={hasChildren ? "menu" : undefined}
            onClick={handleClick}
            style={
              itemPaddingLeft !== undefined
                ? { paddingLeft: itemPaddingLeft }
                : undefined
            }
            className={cn(
              "group relative flex items-center rounded-[var(--sam-radius-xs)] transition-colors duration-150 select-none",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)] focus-visible:ring-inset",
              isHorizontal
                ? "h-10 gap-2 px-3.5 sam-font-display text-xs font-semibold uppercase tracking-[0.09em] whitespace-nowrap"
                : isCollapsed
                  ? "mx-auto h-10 w-10 justify-center px-0"
                  : "w-full justify-between gap-2.5 py-2 pr-3 text-left sam-font-sans text-[13px]",
              item.disabled
                ? "cursor-not-allowed text-[var(--sam-text-disabled)] opacity-45"
                : item.danger
                  ? "cursor-pointer text-[var(--sam-error)] hover:bg-[var(--sam-error-soft)]"
                  : showActiveIndicator
                    ? cn(
                        "cursor-pointer font-medium text-[var(--sam-text-primary)]",
                        !isHorizontal && "bg-[var(--sam-accent-soft)]"
                      )
                    : hasSelectedChild
                      ? "cursor-pointer font-medium text-[var(--sam-accent-text)] hover:bg-[var(--sam-bg-hover)]"
                      : "cursor-pointer text-[var(--sam-text-secondary)] hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-text-primary)]"
            )}
          >
            {/* Gliding layoutId Crimson Active Rail */}
            {showActiveIndicator && (
              <motion.span
                layoutId={`sam-menu-active-${instanceId}`}
                transition={SAMARITAN_SPRINGS.indicator}
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute bg-[var(--sam-accent)]",
                  isHorizontal
                    ? "inset-x-1 -bottom-px h-[2px]"
                    : "left-0 inset-y-1.5 w-[2px] rounded-full"
                )}
              />
            )}

            <span
              className={cn(
                "flex min-w-0 items-center",
                isCollapsed ? "justify-center" : "gap-2.5"
              )}
            >
              {item.icon && (
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center justify-center transition-colors duration-150 [&>svg]:h-4 [&>svg]:w-4",
                    item.danger
                      ? "text-[var(--sam-error)]"
                      : showActiveIndicator || hasSelectedChild
                        ? "text-[var(--sam-accent-text)]"
                        : "text-[var(--sam-text-tertiary)] group-hover:text-[var(--sam-text-primary)]"
                  )}
                >
                  {item.icon}
                </span>
              )}

              {!isCollapsed && <span className="truncate">{item.label}</span>}
            </span>

            {!isCollapsed && (
              <span className="flex shrink-0 items-center gap-1.5">
                {item.badge !== undefined && (
                  <span
                    className={cn(
                      "sam-font-telemetry rounded-[var(--sam-radius-xs)] border px-1.5 py-0.5 text-[10px] leading-none",
                      isSelected
                        ? "border-[var(--sam-accent-border)] bg-[var(--sam-accent-soft)] text-[var(--sam-accent-text)]"
                        : "border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-secondary)]"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
                {hasChildren && (
                  <motion.span
                    animate={{
                      rotate: isInlineOpen || (isHorizontal && isFlyoutOpen) ? 180 : 0,
                    }}
                    transition={SAMARITAN_SPRINGS.tactile}
                    className="inline-flex shrink-0 items-center text-[var(--sam-text-tertiary)] will-change-transform"
                  >
                    {mode === "vertical" ? (
                      <ChevronRight className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </motion.span>
                )}
              </span>
            )}
          </button>

          {/* Collapsed Icon Mode Leaf Tooltip */}
          <AnimatePresence>
            {isCollapsed && !hasChildren && hoveredTooltipKey === item.key && (
              <motion.div
                key={`tip-${item.key}`}
                role="tooltip"
                initial={{ opacity: 0, x: -6, scale: 0.95 }}
                animate={{
                  opacity: 1,
                  x: 0,
                  scale: 1,
                  transition: SAMARITAN_TRANSITIONS.aperture,
                }}
                exit={{
                  opacity: 0,
                  x: -6,
                  scale: 0.95,
                  transition: SAMARITAN_TRANSITIONS.exit,
                }}
                className="pointer-events-none absolute left-[calc(100%+8px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--sam-text-primary)] shadow-[var(--sam-shadow-md)]"
              >
                {item.label}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Inline Accordion Submenu */}
          <AnimatePresence initial={false}>
            {hasChildren && !usesFlyout && isInlineOpen && item.children && (
              <motion.ul
                key={`inline-${item.key}`}
                role="menu"
                initial={{ opacity: 0, height: 0 }}
                animate={{
                  opacity: 1,
                  height: "auto",
                  transition: {
                    height: { duration: 0.2, ease: SAMARITAN_EASING.fluid },
                    opacity: { duration: 0.16, ease: SAMARITAN_EASING.fluid },
                  },
                }}
                exit={{
                  opacity: 0,
                  height: 0,
                  transition: {
                    height: { duration: 0.19, ease: SAMARITAN_EASING.exit },
                    opacity: { duration: 0.14, ease: SAMARITAN_EASING.exit },
                  },
                }}
                className="m-0 list-none space-y-0.5 overflow-hidden p-0 pt-0.5"
              >
                {renderItems(item.children, depth + 1)}
              </motion.ul>
            )}
          </AnimatePresence>

          {/* Vertical / Horizontal / Collapsed Aperture Flyout Submenu */}
          <AnimatePresence>
            {hasChildren && usesFlyout && isFlyoutOpen && item.children && (
              <motion.div
                key={`flyout-${item.key}`}
                initial={
                  isHorizontal
                    ? { opacity: 0, y: -6, scale: 0.96 }
                    : { opacity: 0, x: -6, scale: 0.96 }
                }
                animate={{
                  opacity: 1,
                  x: 0,
                  y: 0,
                  scale: 1,
                  transition: SAMARITAN_TRANSITIONS.aperture,
                }}
                exit={
                  isHorizontal
                    ? {
                        opacity: 0,
                        y: -6,
                        scale: 0.96,
                        transition: SAMARITAN_TRANSITIONS.exit,
                      }
                    : {
                        opacity: 0,
                        x: -6,
                        scale: 0.96,
                        transition: SAMARITAN_TRANSITIONS.exit,
                      }
                }
                style={{
                  transformOrigin: isHorizontal ? "top left" : "top left",
                }}
                onMouseEnter={() => openFlyout(item.key)}
                onMouseLeave={scheduleCloseFlyout}
                className={cn(
                  "absolute z-50 min-w-[196px] rounded-[var(--sam-radius-md)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] p-1 shadow-[var(--sam-shadow-md)] will-change-transform",
                  isHorizontal
                    ? "left-0 top-[calc(100%+4px)]"
                    : "left-[calc(100%+6px)] top-0"
                )}
              >
                {isCollapsed && (
                  <div className="sam-font-display border-b border-[var(--sam-border-subtle)] px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]">
                    {item.label}
                  </div>
                )}
                <div className={cn(isCollapsed && "pt-1")}>
                  {renderFlyoutList(item.children)}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </li>
      );
    });

  const orientation = useMemo(
    () => (isHorizontal ? "horizontal" : "vertical"),
    [isHorizontal]
  );

  return (
    <ul
      ref={rootRef}
      role="menubar"
      aria-orientation={orientation}
      onKeyDown={handleRootKeyDown}
      style={style}
      className={cn(
        "m-0 list-none select-none",
        isHorizontal
          ? "flex flex-row items-center gap-1 border-b border-[var(--sam-border)] bg-[var(--sam-bg-surface)] px-2"
          : isCollapsed
            ? "flex flex-col items-center gap-1 p-1.5 bg-[var(--sam-bg-surface)]"
            : "flex flex-col gap-0.5 p-1.5 bg-[var(--sam-bg-surface)]",
        className
      )}
    >
      {renderItems(items, 0)}
    </ul>
  );
}
