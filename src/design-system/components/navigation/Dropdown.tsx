"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_TRANSITIONS } from "../../tokens/motion";
import { FloatingPortal } from "../data-entry/_portal";

/* ==========================================================================
   DROPDOWN TYPES
   ========================================================================== */

export type DropdownTrigger = "click" | "hover";
export type DropdownPlacement =
  | "bottomLeft"
  | "bottomRight"
  | "topLeft"
  | "topRight";

export interface DropdownActionItem {
  type?: "item";
  key: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export interface DropdownDividerItem {
  type: "divider";
  key?: string;
}

export interface DropdownGroupItem {
  type: "group";
  key?: string;
  label: React.ReactNode;
}

export type DropdownMenuItem =
  | DropdownActionItem
  | DropdownDividerItem
  | DropdownGroupItem;

export interface DropdownMenuConfig {
  items: DropdownMenuItem[];
  onClick?: (key: string) => void;
}

export interface DropdownProps {
  menu: DropdownMenuConfig;
  trigger?: DropdownTrigger;
  placement?: DropdownPlacement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
  overlayClassName?: string;
}

function isActionItem(item: DropdownMenuItem): item is DropdownActionItem {
  return item.type === undefined || item.type === "item";
}

const PLACEMENT_ORIGIN: Record<DropdownPlacement, string> = {
  bottomLeft: "top left",
  bottomRight: "top right",
  topLeft: "bottom left",
  topRight: "bottom right",
};

/* ==========================================================================
   DROPDOWN COMPONENT
   ========================================================================== */

export function Dropdown({
  menu,
  trigger = "click",
  placement = "bottomLeft",
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  children,
  className,
  overlayClassName,
}: DropdownProps) {
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hoverCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = !disabled && (controlledOpen ?? internalOpen);
  const [focusedIdx, setFocusedIdx] = useState<number>(-1);

  const setOpenState = useCallback(
    (next: boolean) => {
      if (disabled && next) return;
      if (next === isOpen) return;
      if (next) {
        samaritanAudio.play("aperture");
      }
      if (controlledOpen === undefined) {
        setInternalOpen(next);
      }
      onOpenChange?.(next);
      if (!next) {
        setFocusedIdx(-1);
      }
    },
    [disabled, isOpen, controlledOpen, onOpenChange]
  );

  // Build flat index of actionable items for keyboard navigation
  const actionableIndices = useMemo(() => {
    const indices: number[] = [];
    menu.items.forEach((item, idx) => {
      if (isActionItem(item) && !item.disabled) {
        indices.push(idx);
      }
    });
    return indices;
  }, [menu.items]);

  useEffect(() => {
    return () => {
      if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current);
    };
  }, []);

  // Outside pointer click & Escape close
  useEffect(() => {
    if (!isOpen) return;

    const handleOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (containerRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      setOpenState(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpenState(false);
        const focusable = triggerRef.current?.querySelector<HTMLElement>(
          "button, a, [tabindex]"
        );
        focusable?.focus();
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
  }, [isOpen, setOpenState]);

  const moveFocus = (delta: 1 | -1 | "first" | "last") => {
    if (actionableIndices.length === 0) return;
    let nextIdx: number;
    if (delta === "first") {
      nextIdx = actionableIndices[0];
    } else if (delta === "last") {
      nextIdx = actionableIndices[actionableIndices.length - 1];
    } else {
      const currentPos = actionableIndices.indexOf(focusedIdx);
      if (currentPos === -1) {
        nextIdx = delta === 1 ? actionableIndices[0] : actionableIndices[actionableIndices.length - 1];
      } else {
        nextIdx =
          actionableIndices[
            (currentPos + delta + actionableIndices.length) %
              actionableIndices.length
          ];
      }
    }
    setFocusedIdx(nextIdx);
    itemRefs.current[nextIdx]?.focus();
  };

  const handleContainerKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen) {
        setOpenState(true);
        if (actionableIndices.length > 0) {
          const first = actionableIndices[0];
          setFocusedIdx(first);
          requestAnimationFrame(() => itemRefs.current[first]?.focus());
        }
      } else {
        moveFocus(1);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) {
        setOpenState(true);
        if (actionableIndices.length > 0) {
          const last = actionableIndices[actionableIndices.length - 1];
          setFocusedIdx(last);
          requestAnimationFrame(() => itemRefs.current[last]?.focus());
        }
      } else {
        moveFocus(-1);
      }
    } else if (e.key === "Home" && isOpen) {
      e.preventDefault();
      moveFocus("first");
    } else if (e.key === "End" && isOpen) {
      e.preventDefault();
      moveFocus("last");
    }
  };

  const handleTriggerClick = () => {
    if (disabled || trigger !== "click") return;
    setOpenState(!isOpen);
  };

  const handleMouseEnter = () => {
    if (disabled || trigger !== "hover") return;
    if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current);
    setOpenState(true);
  };

  const handleMouseLeave = () => {
    if (disabled || trigger !== "hover") return;
    if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current);
    hoverCloseTimer.current = setTimeout(() => {
      setOpenState(false);
    }, 110);
  };

  const handleSelectItem = (item: DropdownActionItem) => {
    if (item.disabled) return;
    samaritanAudio.play("click");
    item.onClick?.();
    menu.onClick?.(item.key);
    setOpenState(false);
  };

  const isTop = placement === "topLeft" || placement === "topRight";

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onKeyDown={handleContainerKeyDown}
      className={cn("relative inline-flex", className)}
    >
      <div
        ref={triggerRef}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        aria-disabled={disabled || undefined}
        onClick={handleTriggerClick}
        className={cn(
          "inline-flex",
          disabled && "cursor-not-allowed opacity-50 pointer-events-none"
        )}
      >
        {children}
      </div>

      <FloatingPortal
        open={isOpen}
        anchorRef={triggerRef}
        panelRef={panelRef}
        placement={placement}
        gap={4}
      >
        <motion.div
          id={menuId}
          role="menu"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onKeyDown={handleContainerKeyDown}
          initial={{ opacity: 0, y: isTop ? 6 : -6, scale: 0.96 }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
            transition: SAMARITAN_TRANSITIONS.aperture,
          }}
          exit={{
            opacity: 0,
            y: isTop ? 6 : -6,
            scale: 0.96,
            transition: SAMARITAN_TRANSITIONS.exit,
          }}
          style={{ transformOrigin: PLACEMENT_ORIGIN[placement] }}
          className={cn(
            "min-w-[184px] rounded-[var(--sam-radius-md)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] p-1 shadow-[var(--sam-shadow-md)] will-change-transform",
            overlayClassName
          )}
        >
            {menu.items.map((item, idx) => {
              if (item.type === "divider") {
                return (
                  <div
                    key={item.key ?? `divider-${idx}`}
                    role="separator"
                    className="my-1 border-t border-[var(--sam-border-subtle)]"
                  />
                );
              }

              if (item.type === "group") {
                return (
                  <div
                    key={item.key ?? `group-${idx}`}
                    role="presentation"
                    className="sam-font-mono px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)] select-none"
                  >
                    {item.label}
                  </div>
                );
              }

              const isFocused = idx === focusedIdx;
              return (
                <button
                  key={item.key}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  onMouseEnter={() => {
                    if (!item.disabled) setFocusedIdx(idx);
                  }}
                  onClick={() => handleSelectItem(item)}
                  className={cn(
                    "sam-font-sans flex w-full items-center justify-between gap-3 rounded-[var(--sam-radius-xs)] px-2.5 py-1.5 text-left text-[13px] transition-colors duration-100",
                    "focus-visible:outline-none",
                    item.disabled
                      ? "cursor-not-allowed text-[var(--sam-text-disabled)] opacity-50"
                      : item.danger
                        ? cn(
                            "cursor-pointer text-[var(--sam-error)] hover:bg-[var(--sam-error-soft)] focus-visible:bg-[var(--sam-error-soft)]",
                            isFocused && "bg-[var(--sam-error-soft)]"
                          )
                        : cn(
                            "cursor-pointer text-[var(--sam-text-primary)] hover:bg-[var(--sam-bg-hover)] focus-visible:bg-[var(--sam-bg-hover)]",
                            isFocused && "bg-[var(--sam-bg-hover)]"
                          )
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {item.icon && (
                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center [&>svg]:h-3.5 [&>svg]:w-3.5",
                          item.danger
                            ? "text-[var(--sam-error)]"
                            : "text-[var(--sam-text-tertiary)]"
                        )}
                      >
                        {item.icon}
                      </span>
                    )}
                    <span className="truncate">{item.label}</span>
                  </span>

                  {item.shortcut && (
                    <kbd className="sam-font-telemetry shrink-0 rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-subtle)] bg-[var(--sam-bg-subtle)] px-1.5 py-0.5 text-[10px] leading-none text-[var(--sam-text-tertiary)]">
                      {item.shortcut}
                    </kbd>
                  )}
                </button>
              );
            })}
        </motion.div>
      </FloatingPortal>
    </div>
  );
}
