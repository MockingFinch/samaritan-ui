"use client";

import React from "react";
import { cn } from "../../lib/cn";

export type FlexGap = "xs" | "sm" | "md" | "lg" | number;
export type FlexWrap = boolean | "wrap" | "nowrap" | "wrap-reverse";

export interface FlexProps extends React.HTMLAttributes<HTMLElement> {
  vertical?: boolean;
  wrap?: FlexWrap;
  justify?: React.CSSProperties["justifyContent"];
  align?: React.CSSProperties["alignItems"];
  gap?: FlexGap;
  flex?: React.CSSProperties["flex"];
  component?: React.ElementType;
  children?: React.ReactNode;
}

const GAP_MAP: Record<"xs" | "sm" | "md" | "lg", number> = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
};

function resolveGap(gap?: FlexGap): number | undefined {
  if (gap === undefined) return undefined;
  if (typeof gap === "number") return gap;
  return GAP_MAP[gap];
}

function resolveWrap(wrap?: FlexWrap): React.CSSProperties["flexWrap"] | undefined {
  if (wrap === undefined || wrap === false) return undefined;
  if (wrap === true) return "wrap";
  return wrap;
}

export function Flex({
  vertical = false,
  wrap = false,
  justify,
  align,
  gap,
  flex,
  component: Component = "div",
  className,
  style,
  children,
  ...rest
}: FlexProps) {
  const resolvedGap = resolveGap(gap);
  const resolvedWrap = resolveWrap(wrap);

  const mergedStyle: React.CSSProperties = {
    ...(justify !== undefined ? { justifyContent: justify } : {}),
    ...(align !== undefined ? { alignItems: align } : {}),
    ...(resolvedWrap !== undefined ? { flexWrap: resolvedWrap } : {}),
    ...(resolvedGap !== undefined ? { gap: `${resolvedGap}px` } : {}),
    ...(flex !== undefined ? { flex } : {}),
    ...style,
  };

  return (
    <Component
      style={mergedStyle}
      className={cn(
        "flex",
        vertical ? "flex-col" : "flex-row",
        className
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}
