"use client";

import React, { createContext, forwardRef, useContext } from "react";
import { motion } from "framer-motion";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_SPRINGS } from "../../tokens/motion";
import type { ComponentSize } from "../../types";

export type ButtonVariant =
  | "primary"
  | "default"
  | "dashed"
  | "obsidian"
  | "ghost"
  | "text"
  | "link";

export type ButtonShape = "sharp" | "square";

interface ButtonGroupContextValue {
  size?: ComponentSize;
  variant?: ButtonVariant;
  disabled?: boolean;
  attached?: boolean;
}

const ButtonGroupContext = createContext<ButtonGroupContextValue | null>(null);

type NativeButtonProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationIteration"
>;

export interface ButtonProps extends NativeButtonProps {
  variant?: ButtonVariant;
  danger?: boolean;
  size?: ComponentSize;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: "start" | "end";
  block?: boolean;
  shape?: ButtonShape;
  /** Play subtle mechanical click audio when global sound is enabled */
  sound?: boolean;
}

const SIZE_CLASSES: Record<ComponentSize, string> = {
  sm: "h-7 px-2.5 text-xs gap-1.5",
  md: "h-9 px-3.5 text-[13px] gap-2",
  lg: "h-11 px-5 text-sm gap-2.5",
};

const SQUARE_SIZE_CLASSES: Record<ComponentSize, string> = {
  sm: "h-7 w-7 p-0 text-xs",
  md: "h-9 w-9 p-0 text-[13px]",
  lg: "h-11 w-11 p-0 text-sm",
};

const SPINNER_SIZE: Record<ComponentSize, number> = {
  sm: 13,
  md: 15,
  lg: 17,
};

function ConcentricSpinner({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle
        cx="10"
        cy="10"
        r="8"
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeWidth="1.75"
      />
      <path
        d="M10 2A8 8 0 0 1 18 10"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="square"
        className="origin-center animate-sam-spin"
      />
      <path
        d="M10 14.5A4.5 4.5 0 0 1 5.5 10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.75"
        strokeLinecap="square"
        className="origin-center animate-sam-spin-rev"
      />
    </svg>
  );
}

function getVariantClasses(variant: ButtonVariant, danger: boolean): string {
  if (danger) {
    switch (variant) {
      case "primary":
        return [
          "bg-[var(--sam-accent)] text-white border border-[var(--sam-accent)]",
          "hover:bg-[var(--sam-accent-hover)] active:bg-[var(--sam-accent-active)]",
          "shadow-[var(--sam-shadow-sm)]",
        ].join(" ");
      case "default":
        return [
          "bg-[var(--sam-bg-control)] text-[var(--sam-error)] border border-[var(--sam-error-border)]",
          "hover:bg-[var(--sam-error-soft)] hover:border-[var(--sam-error)]",
        ].join(" ");
      case "dashed":
        return [
          "bg-[var(--sam-bg-control)] text-[var(--sam-error)] border border-dashed border-[var(--sam-error-border)]",
          "hover:bg-[var(--sam-error-soft)] hover:border-[var(--sam-error)]",
        ].join(" ");
      case "obsidian":
        return [
          "bg-[#0b0d11] text-[#ff6b70] border border-[var(--sam-error-border)]",
          "hover:bg-[#191318] hover:border-[var(--sam-error)] hover:text-[#ff8589]",
        ].join(" ");
      case "ghost":
        return [
          "bg-transparent text-[var(--sam-error)] border border-[var(--sam-error-border)]",
          "hover:bg-[var(--sam-error-soft)] hover:border-[var(--sam-error)]",
        ].join(" ");
      case "text":
        return [
          "bg-transparent text-[var(--sam-error)] border border-transparent",
          "hover:bg-[var(--sam-error-soft)]",
        ].join(" ");
      case "link":
        return [
          "bg-transparent text-[var(--sam-error)] border border-transparent px-1",
          "hover:text-[var(--sam-accent-hover)] hover:underline underline-offset-4",
        ].join(" ");
    }
  }

  switch (variant) {
    case "primary":
      return [
        "bg-[var(--sam-accent)] text-white border border-[var(--sam-accent)]",
        "hover:bg-[var(--sam-accent-hover)] hover:border-[var(--sam-accent-hover)]",
        "active:bg-[var(--sam-accent-active)] shadow-[var(--sam-shadow-sm)]",
      ].join(" ");
    case "default":
      return [
        "bg-[var(--sam-bg-control)] text-[var(--sam-text-primary)] border border-[var(--sam-border-control)]",
        "hover:bg-[var(--sam-bg-hover)] hover:border-[var(--sam-border-control-hover)]",
        "active:bg-[var(--sam-bg-active)]",
      ].join(" ");
    case "dashed":
      return [
        "bg-[var(--sam-bg-control)] text-[var(--sam-text-primary)] border border-dashed border-[var(--sam-border-control)]",
        "hover:border-[var(--sam-accent-text)] hover:text-[var(--sam-accent-text)] hover:bg-[var(--sam-accent-soft)]",
      ].join(" ");
    case "obsidian":
      return [
        "bg-[var(--sam-bg-inverse)] text-[var(--sam-text-inverse)] border border-[var(--sam-bg-inverse)]",
        "hover:opacity-90 active:opacity-80 shadow-[var(--sam-shadow-sm)]",
      ].join(" ");
    case "ghost":
      return [
        "bg-transparent text-[var(--sam-text-primary)] border border-[var(--sam-border-control)]",
        "hover:border-[var(--sam-accent-text)] hover:text-[var(--sam-accent-text)] hover:bg-[var(--sam-accent-soft)]",
      ].join(" ");
    case "text":
      return [
        "bg-transparent text-[var(--sam-text-primary)] border border-transparent",
        "hover:bg-[var(--sam-bg-hover)] active:bg-[var(--sam-bg-active)]",
      ].join(" ");
    case "link":
      return [
        "bg-transparent text-[var(--sam-accent-text)] border border-transparent px-1",
        "hover:text-[var(--sam-accent-hover)] hover:underline underline-offset-4",
      ].join(" ");
  }
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant: propVariant,
      danger = false,
      size: propSize,
      loading = false,
      icon,
      iconPosition = "start",
      block = false,
      shape = "sharp",
      sound = true,
      disabled: propDisabled = false,
      type = "button",
      className,
      children,
      onClick,
      ...rest
    },
    ref
  ) {
    const config = useSamaritanConfig();
    const group = useContext(ButtonGroupContext);

    const variant = propVariant ?? group?.variant ?? "default";
    const size = propSize ?? group?.size ?? config.size;
    const isDisabled = propDisabled || group?.disabled || loading;
    const isInteractive = !isDisabled;

    const showLeftRail =
      (variant === "default" || variant === "obsidian") && isInteractive;
    const showDangerHazard =
      danger && (variant === "primary" || variant === "obsidian" || variant === "default");

    const handleClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
      if (isDisabled) {
        e.preventDefault();
        return;
      }
      if (sound) {
        samaritanAudio.play("click");
      }
      onClick?.(e);
    };

    const renderedIcon = loading ? (
      <ConcentricSpinner size={SPINNER_SIZE[size]} />
    ) : (
      icon && (
        <span className="inline-flex shrink-0 items-center justify-center">
          {icon}
        </span>
      )
    );

    const isIconOnly = shape === "square" || (!children && Boolean(renderedIcon));

    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        whileTap={isInteractive ? { scale: 0.985 } : undefined}
        transition={SAMARITAN_SPRINGS.tactile}
        onClick={handleClick}
        className={cn(
          "group relative inline-flex select-none items-center justify-center overflow-hidden rounded-[var(--sam-radius-sm)]",
          "font-medium tracking-[0.01em] whitespace-nowrap",
          "transition-[background-color,border-color,color,box-shadow] duration-150 ease-[var(--sam-ease-fluid)]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--sam-bg-canvas)]",
          isIconOnly ? SQUARE_SIZE_CLASSES[size] : SIZE_CLASSES[size],
          getVariantClasses(variant, danger),
          block && "w-full",
          isDisabled
            ? "cursor-not-allowed opacity-50 pointer-events-none"
            : "cursor-pointer",
          group?.attached && "focus-visible:z-20 hover:z-10",
          className
        )}
        {...rest}
      >
        {/* Sliding crimson left-edge rail on default & obsidian hover */}
        {showLeftRail && (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 left-0 w-[2px] origin-bottom scale-y-0 transition-transform duration-200 ease-[var(--sam-ease-snap)] group-hover:scale-y-100",
              danger ? "bg-[var(--sam-error)]" : "bg-[var(--sam-accent)]"
            )}
          />
        )}

        {/* Subtle crimson hazard accent bar on danger buttons */}
        {showDangerHazard && (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 h-[2px] sam-hazard-crimson",
              variant === "primary" ? "opacity-45" : "opacity-65"
            )}
          />
        )}

        {iconPosition === "start" && renderedIcon}
        {children != null && (
          <span className="inline-flex items-center truncate">{children}</span>
        )}
        {iconPosition === "end" && renderedIcon}
      </motion.button>
    );
  }
);

export interface ButtonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: ComponentSize;
  variant?: ButtonVariant;
  disabled?: boolean;
  /** Collapse adjacent borders into crisp shared 1px hairlines */
  attached?: boolean;
}

export function ButtonGroup({
  size,
  variant,
  disabled,
  attached = true,
  className,
  children,
  ...rest
}: ButtonGroupProps) {
  return (
    <ButtonGroupContext.Provider value={{ size, variant, disabled, attached }}>
      <div
        role="group"
        className={cn(
          "inline-flex items-stretch",
          attached
            ? "[&>*:not(:first-child)]:-ml-px [&>*]:relative [&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none"
            : "gap-2",
          className
        )}
        {...rest}
      >
        {children}
      </div>
    </ButtonGroupContext.Provider>
  );
}
