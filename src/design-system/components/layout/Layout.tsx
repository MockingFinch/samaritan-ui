"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";
import { motion } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import {
  SAMARITAN_DURATIONS,
  SAMARITAN_EASING,
  SAMARITAN_SPRINGS,
} from "../../tokens/motion";

/* ==========================================================================
   LAYOUT & SIDER CONTEXTS
   ========================================================================== */

interface LayoutContextValue {
  addSider: (id: string) => void;
  removeSider: (id: string) => void;
}

const LayoutContext = createContext<LayoutContextValue>({
  addSider: () => {},
  removeSider: () => {},
});

export interface SiderContextValue {
  collapsed: boolean;
}

export const SiderContext = createContext<SiderContextValue>({
  collapsed: false,
});

/* ==========================================================================
   LAYOUT ROOT
   ========================================================================== */

export interface LayoutProps extends React.HTMLAttributes<HTMLElement> {
  hasSider?: boolean;
  children?: React.ReactNode;
}

function LayoutRoot({
  hasSider,
  className,
  children,
  ...rest
}: LayoutProps) {
  const [siderIds, setSiderIds] = useState<string[]>([]);

  const addSider = useCallback((id: string) => {
    setSiderIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const removeSider = useCallback((id: string) => {
    setSiderIds((prev) => prev.filter((item) => item !== id));
  }, []);

  const contextValue = useMemo(
    () => ({ addSider, removeSider }),
    [addSider, removeSider]
  );

  // Detect direct Sider children synchronously for SSR-safe initial flex-row
  const childHasSider = useMemo(() => {
    let found = false;
    React.Children.forEach(children, (child) => {
      if (React.isValidElement(child) && child.type === Sider) {
        found = true;
      }
    });
    return found;
  }, [children]);

  const resolvedHasSider =
    hasSider !== undefined ? hasSider : childHasSider || siderIds.length > 0;

  return (
    <LayoutContext.Provider value={contextValue}>
      <section
        className={cn(
          "flex min-w-0 flex-auto bg-[var(--sam-bg-canvas)] text-[var(--sam-text-primary)]",
          resolvedHasSider ? "flex-row" : "flex-col",
          className
        )}
        {...rest}
      >
        {children}
      </section>
    </LayoutContext.Provider>
  );
}

/* ==========================================================================
   HEADER
   ========================================================================== */

export interface HeaderProps extends React.HTMLAttributes<HTMLElement> {
  children?: React.ReactNode;
}

export function Header({ className, children, ...rest }: HeaderProps) {
  return (
    <header
      className={cn(
        "flex h-14 shrink-0 items-center justify-between gap-4 border-b border-[var(--sam-border)] bg-[var(--sam-bg-header)] px-5 text-[var(--sam-text-primary)]",
        className
      )}
      {...rest}
    >
      {children}
    </header>
  );
}

/* ==========================================================================
   SIDER — Smooth 0.5× Collapsible Sidebar with Built-in Alloy Toggle
   ========================================================================== */

type NativeAsideProps = Omit<
  React.HTMLAttributes<HTMLElement>,
  "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationIteration"
>;

export interface SiderProps extends NativeAsideProps {
  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapse?: (collapsed: boolean) => void;
  width?: number | string;
  collapsedWidth?: number | string;
  /** Pass null to hide built-in trigger, or a ReactNode to customize it */
  trigger?: React.ReactNode;
  reverseArrow?: boolean;
  children?: React.ReactNode;
}

export function Sider({
  collapsible = false,
  collapsed: controlledCollapsed,
  defaultCollapsed = false,
  onCollapse,
  width = 240,
  collapsedWidth = 64,
  trigger,
  reverseArrow = false,
  className,
  style,
  children,
  ...rest
}: SiderProps) {
  const siderId = useId();
  const { addSider, removeSider } = useContext(LayoutContext);
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);

  const isCollapsed = controlledCollapsed ?? internalCollapsed;

  useEffect(() => {
    addSider(siderId);
    return () => removeSider(siderId);
  }, [siderId, addSider, removeSider]);

  const toggleCollapse = () => {
    const next = !isCollapsed;
    samaritanAudio.play("aperture");
    if (controlledCollapsed === undefined) {
      setInternalCollapsed(next);
    }
    onCollapse?.(next);
  };

  const targetWidth = isCollapsed ? collapsedWidth : width;
  const showTrigger = collapsible && trigger !== null;

  return (
    <SiderContext.Provider value={{ collapsed: isCollapsed }}>
      <motion.aside
        initial={false}
        animate={{ width: targetWidth }}
        transition={{
          duration: SAMARITAN_DURATIONS.drawer,
          ease: SAMARITAN_EASING.fluid,
        }}
        style={style}
        data-collapsed={isCollapsed ? "true" : "false"}
        className={cn(
          "relative flex shrink-0 flex-col overflow-hidden border-r border-[var(--sam-border)] bg-[var(--sam-bg-surface)] text-[var(--sam-text-primary)]",
          className
        )}
        {...rest}
      >
        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
          {children}
        </div>

        {showTrigger && (
          <button
            type="button"
            onClick={toggleCollapse}
            aria-expanded={!isCollapsed}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "flex h-10 shrink-0 items-center justify-center border-t border-[var(--sam-border)] bg-[var(--sam-bg-header)] text-[var(--sam-text-secondary)] transition-colors duration-150 cursor-pointer",
              "hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-accent-text)]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--sam-border-focus)]"
            )}
          >
            {trigger !== undefined ? (
              trigger
            ) : (
              <motion.span
                animate={{
                  rotate: (isCollapsed ? 180 : 0) + (reverseArrow ? 180 : 0),
                }}
                transition={SAMARITAN_SPRINGS.tactile}
                className="inline-flex items-center justify-center will-change-transform"
              >
                <ChevronLeft className="h-4 w-4" />
              </motion.span>
            )}
          </button>
        )}
      </motion.aside>
    </SiderContext.Provider>
  );
}

/* ==========================================================================
   CONTENT
   ========================================================================== */

export interface ContentProps extends React.HTMLAttributes<HTMLElement> {
  children?: React.ReactNode;
}

export function Content({ className, children, ...rest }: ContentProps) {
  return (
    <main
      className={cn(
        "min-w-0 flex-auto bg-[var(--sam-bg-canvas)] text-[var(--sam-text-primary)]",
        className
      )}
      {...rest}
    >
      {children}
    </main>
  );
}

/* ==========================================================================
   FOOTER
   ========================================================================== */

export interface FooterProps extends React.HTMLAttributes<HTMLElement> {
  children?: React.ReactNode;
}

export function Footer({ className, children, ...rest }: FooterProps) {
  return (
    <footer
      className={cn(
        "shrink-0 border-t border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] px-5 py-3.5 text-xs text-[var(--sam-text-secondary)]",
        className
      )}
      {...rest}
    >
      {children}
    </footer>
  );
}

export const Layout = Object.assign(LayoutRoot, {
  Header,
  Sider,
  Content,
  Footer,
});
