"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Plus } from "lucide-react";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import {
  SAMARITAN_EASING,
  SAMARITAN_SPRINGS,
  SAMARITAN_TRANSITIONS,
} from "../../tokens/motion";

const FLOAT_GROUP_MENU_VARIANTS = {
  open: {
    transition: {
      staggerChildren: 0.036,
      staggerDirection: -1,
    },
  },
  closed: {
    transition: {
      staggerChildren: 0.036,
      staggerDirection: 1,
    },
  },
} as const;

const FLOAT_GROUP_ITEM_VARIANTS = {
  open: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.18,
      ease: SAMARITAN_EASING.fluid,
    },
  },
  closed: {
    opacity: 0,
    y: 14,
    scale: 0.84,
    transition: {
      duration: 0.16,
      ease: SAMARITAN_EASING.exit,
    },
  },
} as const;

/* ==========================================================================
   FLOAT BUTTON CONTEXT
   ========================================================================== */

export type FloatButtonType = "default" | "primary";
export type FloatButtonShape = "square" | "circle";

interface FloatButtonGroupContextValue {
  inGroup: boolean;
  shape?: FloatButtonShape;
}

const FloatButtonGroupContext = createContext<FloatButtonGroupContextValue>({
  inGroup: false,
});

/* ==========================================================================
   FLOAT BUTTON
   ========================================================================== */

export interface FloatButtonBadge {
  count?: number;
  dot?: boolean;
}

export interface FloatButtonProps {
  icon?: React.ReactNode;
  description?: React.ReactNode;
  tooltip?: React.ReactNode;
  type?: FloatButtonType;
  shape?: FloatButtonShape;
  badge?: FloatButtonBadge;
  href?: string;
  target?: string;
  disabled?: boolean;
  /** Pin to viewport bottom-right when rendered standalone (default: true) */
  fixed?: boolean;
  onClick?: React.MouseEventHandler<HTMLElement>;
  "aria-label"?: string;
  className?: string;
  style?: React.CSSProperties;
}

function FloatButtonBase({
  icon,
  description,
  tooltip,
  type = "default",
  shape: propShape,
  badge,
  href,
  target,
  disabled = false,
  fixed,
  onClick,
  "aria-label": ariaLabel,
  className,
  style,
}: FloatButtonProps) {
  const group = useContext(FloatButtonGroupContext);
  const shape = propShape ?? group.shape ?? "square";
  const isFixed = fixed ?? !group.inGroup;
  const [hovered, setHovered] = useState(false);

  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    if (disabled) {
      e.preventDefault();
      return;
    }
    samaritanAudio.play("click");
    onClick?.(e);
  };

  const shapeClass =
    shape === "circle" ? "rounded-full" : "rounded-[var(--sam-radius-sm)]";

  const surfaceClass =
    type === "primary"
      ? "bg-[var(--sam-accent)] text-white border-[var(--sam-accent)] hover:bg-[var(--sam-accent-hover)] hover:border-[var(--sam-accent-hover)] shadow-[var(--sam-shadow-md)]"
      : "bg-[var(--sam-bg-control)] text-[var(--sam-text-primary)] border-[var(--sam-border-control)] hover:bg-[var(--sam-bg-hover)] hover:border-[var(--sam-border-control-hover)] shadow-[var(--sam-shadow-md)]";

  const controlClasses = cn(
    "group relative inline-flex select-none flex-col items-center justify-center border transition-[background-color,border-color,color,box-shadow] duration-150",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--sam-bg-canvas)]",
    description ? "min-h-11 min-w-11 px-2 py-1.5 gap-0.5" : "h-10 w-10",
    shapeClass,
    surfaceClass,
    disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
    className
  );

  const innerContent = (
    <>
      {icon && (
        <span className="inline-flex shrink-0 items-center justify-center">
          {icon}
        </span>
      )}
      {description && (
        <span className="sam-font-display text-[9px] font-semibold uppercase leading-none tracking-[0.08em]">
          {description}
        </span>
      )}
      {badge && (badge.dot || (badge.count !== undefined && badge.count > 0)) && (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute -right-1 -top-1 flex items-center justify-center border border-[var(--sam-bg-surface)] bg-[var(--sam-accent)] text-white",
            badge.dot
              ? "h-2.5 w-2.5 rounded-full"
              : "sam-font-telemetry min-w-[18px] h-[18px] px-1 rounded-[var(--sam-radius-xs)] text-[10px] font-medium leading-none"
          )}
        >
          {!badge.dot && badge.count !== undefined
            ? badge.count > 99
              ? "99+"
              : badge.count
            : null}
        </span>
      )}
    </>
  );

  return (
    <div
      style={isFixed ? style : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className={cn(
        "relative inline-flex items-center justify-center",
        isFixed && "fixed bottom-6 right-6 z-40"
      )}
    >
      {/* Crisp Tooltip */}
      <AnimatePresence>
        {tooltip && hovered && !disabled && (
          <motion.div
            key="float-btn-tooltip"
            role="tooltip"
            initial={{ opacity: 0, x: 6, scale: 0.95 }}
            animate={{
              opacity: 1,
              x: 0,
              scale: 1,
              transition: SAMARITAN_TRANSITIONS.aperture,
            }}
            exit={{
              opacity: 0,
              x: 6,
              scale: 0.95,
              transition: SAMARITAN_TRANSITIONS.exit,
            }}
            className="pointer-events-none absolute right-[calc(100%+10px)] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] px-2.5 py-1 text-xs text-[var(--sam-text-primary)] shadow-[var(--sam-shadow-md)] z-50"
          >
            {tooltip}
          </motion.div>
        )}
      </AnimatePresence>

      {href && !disabled ? (
        <motion.a
          href={href}
          target={target}
          rel={target === "_blank" ? "noopener noreferrer" : undefined}
          aria-label={ariaLabel}
          whileTap={{ scale: 0.96 }}
          transition={SAMARITAN_SPRINGS.tactile}
          onClick={handleClick}
          style={!isFixed ? style : undefined}
          className={controlClasses}
        >
          {innerContent}
        </motion.a>
      ) : (
        <motion.button
          type="button"
          disabled={disabled}
          aria-label={ariaLabel}
          whileTap={disabled ? undefined : { scale: 0.96 }}
          transition={SAMARITAN_SPRINGS.tactile}
          onClick={handleClick}
          style={!isFixed ? style : undefined}
          className={controlClasses}
        >
          {innerContent}
        </motion.button>
      )}
    </div>
  );
}

/* ==========================================================================
   FLOAT BUTTON GROUP
   ========================================================================== */

export interface FloatButtonGroupProps {
  trigger?: "click" | "hover";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  icon?: React.ReactNode;
  closeIcon?: React.ReactNode;
  type?: FloatButtonType;
  shape?: FloatButtonShape;
  tooltip?: React.ReactNode;
  description?: React.ReactNode;
  /** Pin dock to viewport bottom-right (default: true) */
  fixed?: boolean;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export function FloatButtonGroup({
  trigger,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  icon,
  closeIcon,
  type = "primary",
  shape = "square",
  tooltip,
  description,
  fixed = true,
  children,
  className,
  style,
}: FloatButtonGroupProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = controlledOpen ?? internalOpen;
  const containerRef = useRef<HTMLDivElement>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setOpenState = useCallback(
    (next: boolean) => {
      if (next === isOpen) return;
      if (controlledOpen === undefined) {
        setInternalOpen(next);
      }
      onOpenChange?.(next);
    },
    [controlledOpen, isOpen, onOpenChange]
  );

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!trigger || !isOpen) return;

    const handleOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setOpenState(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenState(false);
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
  }, [trigger, isOpen, setOpenState]);

  const childItems = React.Children.toArray(children);

  // Static docked group when no trigger mode is specified
  if (!trigger) {
    return (
      <FloatButtonGroupContext.Provider value={{ inGroup: true, shape }}>
        <div
          ref={containerRef}
          style={style}
          className={cn(
            "flex flex-col items-center gap-2",
            fixed && "fixed bottom-6 right-6 z-40",
            className
          )}
        >
          {childItems}
        </div>
      </FloatButtonGroupContext.Provider>
    );
  }

  const handleMouseEnter = () => {
    if (trigger !== "hover") return;
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    if (!isOpen) {
      samaritanAudio.play("aperture");
      setOpenState(true);
    }
  };

  const handleMouseLeave = () => {
    if (trigger !== "hover") return;
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      setOpenState(false);
    }, 120);
  };

  const handleTriggerClick = () => {
    if (trigger === "click") {
      samaritanAudio.play(isOpen ? "click" : "aperture");
      setOpenState(!isOpen);
    }
  };

  const renderedTriggerIcon = closeIcon ? (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={isOpen ? "close" : "open"}
        initial={{ opacity: 0, rotate: -45, scale: 0.8 }}
        animate={{ opacity: 1, rotate: 0, scale: 1 }}
        exit={{ opacity: 0, rotate: 45, scale: 0.8 }}
        transition={SAMARITAN_SPRINGS.tactile}
        className="inline-flex items-center justify-center"
      >
        {isOpen ? closeIcon : icon ?? <Plus className="h-4 w-4" />}
      </motion.span>
    </AnimatePresence>
  ) : (
    <motion.span
      animate={{ rotate: isOpen ? 45 : 0 }}
      transition={SAMARITAN_SPRINGS.tactile}
      className="inline-flex items-center justify-center will-change-transform"
    >
      {icon ?? <Plus className="h-4 w-4" />}
    </motion.span>
  );

  return (
    <FloatButtonGroupContext.Provider value={{ inGroup: true, shape }}>
      <div
        ref={containerRef}
        style={style}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={cn(
          "relative inline-flex flex-col items-center",
          fixed && "fixed bottom-6 right-6 z-40",
          className
        )}
      >
        {/* Staggered Vertical Menu — blooms bottom-to-top on open, folds top-to-bottom on close */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              key="float-group-menu"
              role="menu"
              variants={FLOAT_GROUP_MENU_VARIANTS}
              initial="closed"
              animate="open"
              exit="closed"
              className="absolute bottom-[calc(100%+10px)] left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2"
            >
              {childItems.map((child, idx) => (
                <motion.div
                  key={idx}
                  variants={FLOAT_GROUP_ITEM_VARIANTS}
                  className="will-change-transform"
                >
                  {child}
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Trigger Button */}
        <FloatButtonBase
          type={type}
          shape={shape}
          icon={renderedTriggerIcon}
          tooltip={isOpen ? undefined : tooltip}
          description={description}
          fixed={false}
          aria-label={isOpen ? "Close action group" : "Open action group"}
          onClick={handleTriggerClick}
        />
      </div>
    </FloatButtonGroupContext.Provider>
  );
}

/* ==========================================================================
   BACK TOP
   ========================================================================== */

export interface BackTopProps
  extends Omit<FloatButtonProps, "onClick" | "target" | "href"> {
  /** Scroll offset (px) before BackTop reveals (default: 400) */
  visibilityHeight?: number;
  /** Scroll container getter (defaults to window) */
  target?: () => HTMLElement | Window | Document | null;
  onClick?: React.MouseEventHandler<HTMLElement>;
}

function getScrollTop(target: HTMLElement | Window | Document | null): number {
  if (!target || typeof window === "undefined") return 0;
  if (target === window) {
    return window.scrollY || document.documentElement.scrollTop || 0;
  }
  if (target === document) {
    return document.documentElement.scrollTop || document.body.scrollTop || 0;
  }
  return (target as HTMLElement).scrollTop;
}

export function BackTop({
  visibilityHeight = 400,
  target,
  icon,
  tooltip = "Back to top",
  type = "default",
  shape = "square",
  fixed,
  onClick,
  className,
  style,
  ...rest
}: BackTopProps) {
  const group = useContext(FloatButtonGroupContext);
  const isFixed = fixed ?? !group.inGroup;
  const [visible, setVisible] = useState(visibilityHeight <= 0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const scrollTarget = target ? target() : window;
    if (!scrollTarget) return;

    const checkScroll = () => {
      setVisible(getScrollTop(scrollTarget) >= visibilityHeight);
    };

    checkScroll();
    scrollTarget.addEventListener("scroll", checkScroll, { passive: true });
    return () => {
      scrollTarget.removeEventListener("scroll", checkScroll);
    };
  }, [target, visibilityHeight]);

  const handleBackTop = (e: React.MouseEvent<HTMLElement>) => {
    if (typeof window !== "undefined") {
      const scrollTarget = target ? target() : window;
      if (scrollTarget === window || scrollTarget === document) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (scrollTarget instanceof HTMLElement) {
        scrollTarget.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
    onClick?.(e);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="sam-back-top"
          style={isFixed ? style : undefined}
          initial={{ opacity: 0, y: 12, scale: 0.88 }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
            transition: SAMARITAN_TRANSITIONS.aperture,
          }}
          exit={{
            opacity: 0,
            y: 12,
            scale: 0.88,
            transition: SAMARITAN_TRANSITIONS.exit,
          }}
          className={cn(
            "inline-flex will-change-transform",
            isFixed && "fixed bottom-6 right-6 z-40"
          )}
        >
          <FloatButtonBase
            type={type}
            shape={shape}
            icon={icon ?? <ArrowUp className="h-4 w-4" />}
            tooltip={tooltip}
            fixed={false}
            aria-label="Back to top"
            onClick={handleBackTop}
            className={className}
            style={!isFixed ? style : undefined}
            {...rest}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export const FloatButton = Object.assign(FloatButtonBase, {
  Group: FloatButtonGroup,
  BackTop,
});
