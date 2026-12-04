"use client";

import React, { createContext, useContext, useMemo } from "react";
import { cn } from "../../lib/cn";

/* ==========================================================================
   ROW — 24-Column Responsive Flex Grid Container
   ========================================================================== */

export type Gutter = number | [number, number];
export type RowAlign = "top" | "middle" | "bottom" | "stretch";
export type RowJustify =
  | "start"
  | "end"
  | "center"
  | "space-around"
  | "space-between"
  | "space-evenly";

interface RowContextValue {
  gutter: [number, number];
}

const RowContext = createContext<RowContextValue>({ gutter: [0, 0] });

export interface RowProps extends React.HTMLAttributes<HTMLDivElement> {
  gutter?: Gutter;
  align?: RowAlign;
  justify?: RowJustify;
  wrap?: boolean;
  children?: React.ReactNode;
}

const ALIGN_CLASS: Record<RowAlign, string> = {
  top: "items-start",
  middle: "items-center",
  bottom: "items-end",
  stretch: "items-stretch",
};

const JUSTIFY_CLASS: Record<RowJustify, string> = {
  start: "justify-start",
  end: "justify-end",
  center: "justify-center",
  "space-around": "justify-around",
  "space-between": "justify-between",
  "space-evenly": "justify-evenly",
};

export function Row({
  gutter = 0,
  align = "top",
  justify = "start",
  wrap = true,
  className,
  style,
  children,
  ...rest
}: RowProps) {
  const [horizontalGutter, verticalGutter] = Array.isArray(gutter)
    ? gutter
    : [gutter, 0];

  const contextValue = useMemo<RowContextValue>(
    () => ({ gutter: [horizontalGutter, verticalGutter] }),
    [horizontalGutter, verticalGutter]
  );

  const rowStyle: React.CSSProperties = {
    ...(horizontalGutter > 0
      ? {
          marginLeft: `-${horizontalGutter / 2}px`,
          marginRight: `-${horizontalGutter / 2}px`,
        }
      : {}),
    ...(verticalGutter > 0 ? { rowGap: `${verticalGutter}px` } : {}),
    ...style,
  };

  return (
    <RowContext.Provider value={contextValue}>
      <div
        style={rowStyle}
        className={cn(
          "flex",
          wrap ? "flex-wrap" : "flex-nowrap",
          ALIGN_CLASS[align],
          JUSTIFY_CLASS[justify],
          className
        )}
        {...rest}
      >
        {children}
      </div>
    </RowContext.Provider>
  );
}

/* ==========================================================================
   COL — Static Responsive 24-Column Maps (SSR-Safe, Zero Layout Shift)
   ========================================================================== */

export interface ColSize {
  span?: number;
  offset?: number;
  order?: number;
}

export interface ColProps extends React.HTMLAttributes<HTMLDivElement> {
  span?: number;
  offset?: number;
  order?: number;
  flex?: string | number;
  sm?: number | ColSize;
  md?: number | ColSize;
  lg?: number | ColSize;
  xl?: number | ColSize;
  children?: React.ReactNode;
}

const BASE_SPAN: Record<number, string> = {
  0: "hidden",
  1: "block basis-[4.166667%] max-w-[4.166667%]",
  2: "block basis-[8.333333%] max-w-[8.333333%]",
  3: "block basis-[12.5%] max-w-[12.5%]",
  4: "block basis-[16.666667%] max-w-[16.666667%]",
  5: "block basis-[20.833333%] max-w-[20.833333%]",
  6: "block basis-[25%] max-w-[25%]",
  7: "block basis-[29.166667%] max-w-[29.166667%]",
  8: "block basis-[33.333333%] max-w-[33.333333%]",
  9: "block basis-[37.5%] max-w-[37.5%]",
  10: "block basis-[41.666667%] max-w-[41.666667%]",
  11: "block basis-[45.833333%] max-w-[45.833333%]",
  12: "block basis-[50%] max-w-[50%]",
  13: "block basis-[54.166667%] max-w-[54.166667%]",
  14: "block basis-[58.333333%] max-w-[58.333333%]",
  15: "block basis-[62.5%] max-w-[62.5%]",
  16: "block basis-[66.666667%] max-w-[66.666667%]",
  17: "block basis-[70.833333%] max-w-[70.833333%]",
  18: "block basis-[75%] max-w-[75%]",
  19: "block basis-[79.166667%] max-w-[79.166667%]",
  20: "block basis-[83.333333%] max-w-[83.333333%]",
  21: "block basis-[87.5%] max-w-[87.5%]",
  22: "block basis-[91.666667%] max-w-[91.666667%]",
  23: "block basis-[95.833333%] max-w-[95.833333%]",
  24: "block basis-full max-w-full",
};

const SM_SPAN: Record<number, string> = {
  0: "sm:hidden",
  1: "sm:block sm:basis-[4.166667%] sm:max-w-[4.166667%]",
  2: "sm:block sm:basis-[8.333333%] sm:max-w-[8.333333%]",
  3: "sm:block sm:basis-[12.5%] sm:max-w-[12.5%]",
  4: "sm:block sm:basis-[16.666667%] sm:max-w-[16.666667%]",
  5: "sm:block sm:basis-[20.833333%] sm:max-w-[20.833333%]",
  6: "sm:block sm:basis-[25%] sm:max-w-[25%]",
  7: "sm:block sm:basis-[29.166667%] sm:max-w-[29.166667%]",
  8: "sm:block sm:basis-[33.333333%] sm:max-w-[33.333333%]",
  9: "sm:block sm:basis-[37.5%] sm:max-w-[37.5%]",
  10: "sm:block sm:basis-[41.666667%] sm:max-w-[41.666667%]",
  11: "sm:block sm:basis-[45.833333%] sm:max-w-[45.833333%]",
  12: "sm:block sm:basis-[50%] sm:max-w-[50%]",
  13: "sm:block sm:basis-[54.166667%] sm:max-w-[54.166667%]",
  14: "sm:block sm:basis-[58.333333%] sm:max-w-[58.333333%]",
  15: "sm:block sm:basis-[62.5%] sm:max-w-[62.5%]",
  16: "sm:block sm:basis-[66.666667%] sm:max-w-[66.666667%]",
  17: "sm:block sm:basis-[70.833333%] sm:max-w-[70.833333%]",
  18: "sm:block sm:basis-[75%] sm:max-w-[75%]",
  19: "sm:block sm:basis-[79.166667%] sm:max-w-[79.166667%]",
  20: "sm:block sm:basis-[83.333333%] sm:max-w-[83.333333%]",
  21: "sm:block sm:basis-[87.5%] sm:max-w-[87.5%]",
  22: "sm:block sm:basis-[91.666667%] sm:max-w-[91.666667%]",
  23: "sm:block sm:basis-[95.833333%] sm:max-w-[95.833333%]",
  24: "sm:block sm:basis-full sm:max-w-full",
};

const MD_SPAN: Record<number, string> = {
  0: "md:hidden",
  1: "md:block md:basis-[4.166667%] md:max-w-[4.166667%]",
  2: "md:block md:basis-[8.333333%] md:max-w-[8.333333%]",
  3: "md:block md:basis-[12.5%] md:max-w-[12.5%]",
  4: "md:block md:basis-[16.666667%] md:max-w-[16.666667%]",
  5: "md:block md:basis-[20.833333%] md:max-w-[20.833333%]",
  6: "md:block md:basis-[25%] md:max-w-[25%]",
  7: "md:block md:basis-[29.166667%] md:max-w-[29.166667%]",
  8: "md:block md:basis-[33.333333%] md:max-w-[33.333333%]",
  9: "md:block md:basis-[37.5%] md:max-w-[37.5%]",
  10: "md:block md:basis-[41.666667%] md:max-w-[41.666667%]",
  11: "md:block md:basis-[45.833333%] md:max-w-[45.833333%]",
  12: "md:block md:basis-[50%] md:max-w-[50%]",
  13: "md:block md:basis-[54.166667%] md:max-w-[54.166667%]",
  14: "md:block md:basis-[58.333333%] md:max-w-[58.333333%]",
  15: "md:block md:basis-[62.5%] md:max-w-[62.5%]",
  16: "md:block md:basis-[66.666667%] md:max-w-[66.666667%]",
  17: "md:block md:basis-[70.833333%] md:max-w-[70.833333%]",
  18: "md:block md:basis-[75%] md:max-w-[75%]",
  19: "md:block md:basis-[79.166667%] md:max-w-[79.166667%]",
  20: "md:block md:basis-[83.333333%] md:max-w-[83.333333%]",
  21: "md:block md:basis-[87.5%] md:max-w-[87.5%]",
  22: "md:block md:basis-[91.666667%] md:max-w-[91.666667%]",
  23: "md:block md:basis-[95.833333%] md:max-w-[95.833333%]",
  24: "md:block md:basis-full md:max-w-full",
};

const LG_SPAN: Record<number, string> = {
  0: "lg:hidden",
  1: "lg:block lg:basis-[4.166667%] lg:max-w-[4.166667%]",
  2: "lg:block lg:basis-[8.333333%] lg:max-w-[8.333333%]",
  3: "lg:block lg:basis-[12.5%] lg:max-w-[12.5%]",
  4: "lg:block lg:basis-[16.666667%] lg:max-w-[16.666667%]",
  5: "lg:block lg:basis-[20.833333%] lg:max-w-[20.833333%]",
  6: "lg:block lg:basis-[25%] lg:max-w-[25%]",
  7: "lg:block lg:basis-[29.166667%] lg:max-w-[29.166667%]",
  8: "lg:block lg:basis-[33.333333%] lg:max-w-[33.333333%]",
  9: "lg:block lg:basis-[37.5%] lg:max-w-[37.5%]",
  10: "lg:block lg:basis-[41.666667%] lg:max-w-[41.666667%]",
  11: "lg:block lg:basis-[45.833333%] lg:max-w-[45.833333%]",
  12: "lg:block lg:basis-[50%] lg:max-w-[50%]",
  13: "lg:block lg:basis-[54.166667%] lg:max-w-[54.166667%]",
  14: "lg:block lg:basis-[58.333333%] lg:max-w-[58.333333%]",
  15: "lg:block lg:basis-[62.5%] lg:max-w-[62.5%]",
  16: "lg:block lg:basis-[66.666667%] lg:max-w-[66.666667%]",
  17: "lg:block lg:basis-[70.833333%] lg:max-w-[70.833333%]",
  18: "lg:block lg:basis-[75%] lg:max-w-[75%]",
  19: "lg:block lg:basis-[79.166667%] lg:max-w-[79.166667%]",
  20: "lg:block lg:basis-[83.333333%] lg:max-w-[83.333333%]",
  21: "lg:block lg:basis-[87.5%] lg:max-w-[87.5%]",
  22: "lg:block lg:basis-[91.666667%] lg:max-w-[91.666667%]",
  23: "lg:block lg:basis-[95.833333%] lg:max-w-[95.833333%]",
  24: "lg:block lg:basis-full lg:max-w-full",
};

const XL_SPAN: Record<number, string> = {
  0: "xl:hidden",
  1: "xl:block xl:basis-[4.166667%] xl:max-w-[4.166667%]",
  2: "xl:block xl:basis-[8.333333%] xl:max-w-[8.333333%]",
  3: "xl:block xl:basis-[12.5%] xl:max-w-[12.5%]",
  4: "xl:block xl:basis-[16.666667%] xl:max-w-[16.666667%]",
  5: "xl:block xl:basis-[20.833333%] xl:max-w-[20.833333%]",
  6: "xl:block xl:basis-[25%] xl:max-w-[25%]",
  7: "xl:block xl:basis-[29.166667%] xl:max-w-[29.166667%]",
  8: "xl:block xl:basis-[33.333333%] xl:max-w-[33.333333%]",
  9: "xl:block xl:basis-[37.5%] xl:max-w-[37.5%]",
  10: "xl:block xl:basis-[41.666667%] xl:max-w-[41.666667%]",
  11: "xl:block xl:basis-[45.833333%] xl:max-w-[45.833333%]",
  12: "xl:block xl:basis-[50%] xl:max-w-[50%]",
  13: "xl:block xl:basis-[54.166667%] xl:max-w-[54.166667%]",
  14: "xl:block xl:basis-[58.333333%] xl:max-w-[58.333333%]",
  15: "xl:block xl:basis-[62.5%] xl:max-w-[62.5%]",
  16: "xl:block xl:basis-[66.666667%] xl:max-w-[66.666667%]",
  17: "xl:block xl:basis-[70.833333%] xl:max-w-[70.833333%]",
  18: "xl:block xl:basis-[75%] xl:max-w-[75%]",
  19: "xl:block xl:basis-[79.166667%] xl:max-w-[79.166667%]",
  20: "xl:block xl:basis-[83.333333%] xl:max-w-[83.333333%]",
  21: "xl:block xl:basis-[87.5%] xl:max-w-[87.5%]",
  22: "xl:block xl:basis-[91.666667%] xl:max-w-[91.666667%]",
  23: "xl:block xl:basis-[95.833333%] xl:max-w-[95.833333%]",
  24: "xl:block xl:basis-full xl:max-w-full",
};

const BASE_OFFSET: Record<number, string> = {
  0: "ml-0",
  1: "ml-[4.166667%]",
  2: "ml-[8.333333%]",
  3: "ml-[12.5%]",
  4: "ml-[16.666667%]",
  5: "ml-[20.833333%]",
  6: "ml-[25%]",
  7: "ml-[29.166667%]",
  8: "ml-[33.333333%]",
  9: "ml-[37.5%]",
  10: "ml-[41.666667%]",
  11: "ml-[45.833333%]",
  12: "ml-[50%]",
  13: "ml-[54.166667%]",
  14: "ml-[58.333333%]",
  15: "ml-[62.5%]",
  16: "ml-[66.666667%]",
  17: "ml-[70.833333%]",
  18: "ml-[75%]",
  19: "ml-[79.166667%]",
  20: "ml-[83.333333%]",
  21: "ml-[87.5%]",
  22: "ml-[91.666667%]",
  23: "ml-[95.833333%]",
};

const SM_OFFSET: Record<number, string> = {
  0: "sm:ml-0",
  1: "sm:ml-[4.166667%]",
  2: "sm:ml-[8.333333%]",
  3: "sm:ml-[12.5%]",
  4: "sm:ml-[16.666667%]",
  5: "sm:ml-[20.833333%]",
  6: "sm:ml-[25%]",
  7: "sm:ml-[29.166667%]",
  8: "sm:ml-[33.333333%]",
  9: "sm:ml-[37.5%]",
  10: "sm:ml-[41.666667%]",
  11: "sm:ml-[45.833333%]",
  12: "sm:ml-[50%]",
  13: "sm:ml-[54.166667%]",
  14: "sm:ml-[58.333333%]",
  15: "sm:ml-[62.5%]",
  16: "sm:ml-[66.666667%]",
  17: "sm:ml-[70.833333%]",
  18: "sm:ml-[75%]",
  19: "sm:ml-[79.166667%]",
  20: "sm:ml-[83.333333%]",
  21: "sm:ml-[87.5%]",
  22: "sm:ml-[91.666667%]",
  23: "sm:ml-[95.833333%]",
};

const MD_OFFSET: Record<number, string> = {
  0: "md:ml-0",
  1: "md:ml-[4.166667%]",
  2: "md:ml-[8.333333%]",
  3: "md:ml-[12.5%]",
  4: "md:ml-[16.666667%]",
  5: "md:ml-[20.833333%]",
  6: "md:ml-[25%]",
  7: "md:ml-[29.166667%]",
  8: "md:ml-[33.333333%]",
  9: "md:ml-[37.5%]",
  10: "md:ml-[41.666667%]",
  11: "md:ml-[45.833333%]",
  12: "md:ml-[50%]",
  13: "md:ml-[54.166667%]",
  14: "md:ml-[58.333333%]",
  15: "md:ml-[62.5%]",
  16: "md:ml-[66.666667%]",
  17: "md:ml-[70.833333%]",
  18: "md:ml-[75%]",
  19: "md:ml-[79.166667%]",
  20: "md:ml-[83.333333%]",
  21: "md:ml-[87.5%]",
  22: "md:ml-[91.666667%]",
  23: "md:ml-[95.833333%]",
};

const LG_OFFSET: Record<number, string> = {
  0: "lg:ml-0",
  1: "lg:ml-[4.166667%]",
  2: "lg:ml-[8.333333%]",
  3: "lg:ml-[12.5%]",
  4: "lg:ml-[16.666667%]",
  5: "lg:ml-[20.833333%]",
  6: "lg:ml-[25%]",
  7: "lg:ml-[29.166667%]",
  8: "lg:ml-[33.333333%]",
  9: "lg:ml-[37.5%]",
  10: "lg:ml-[41.666667%]",
  11: "lg:ml-[45.833333%]",
  12: "lg:ml-[50%]",
  13: "lg:ml-[54.166667%]",
  14: "lg:ml-[58.333333%]",
  15: "lg:ml-[62.5%]",
  16: "lg:ml-[66.666667%]",
  17: "lg:ml-[70.833333%]",
  18: "lg:ml-[75%]",
  19: "lg:ml-[79.166667%]",
  20: "lg:ml-[83.333333%]",
  21: "lg:ml-[87.5%]",
  22: "lg:ml-[91.666667%]",
  23: "lg:ml-[95.833333%]",
};

const XL_OFFSET: Record<number, string> = {
  0: "xl:ml-0",
  1: "xl:ml-[4.166667%]",
  2: "xl:ml-[8.333333%]",
  3: "xl:ml-[12.5%]",
  4: "xl:ml-[16.666667%]",
  5: "xl:ml-[20.833333%]",
  6: "xl:ml-[25%]",
  7: "xl:ml-[29.166667%]",
  8: "xl:ml-[33.333333%]",
  9: "xl:ml-[37.5%]",
  10: "xl:ml-[41.666667%]",
  11: "xl:ml-[45.833333%]",
  12: "xl:ml-[50%]",
  13: "xl:ml-[54.166667%]",
  14: "xl:ml-[58.333333%]",
  15: "xl:ml-[62.5%]",
  16: "xl:ml-[66.666667%]",
  17: "xl:ml-[70.833333%]",
  18: "xl:ml-[75%]",
  19: "xl:ml-[79.166667%]",
  20: "xl:ml-[83.333333%]",
  21: "xl:ml-[87.5%]",
  22: "xl:ml-[91.666667%]",
  23: "xl:ml-[95.833333%]",
};

const SM_ORDER: Record<number, string> = {
  0: "sm:order-none",
  1: "sm:order-1",
  2: "sm:order-2",
  3: "sm:order-3",
  4: "sm:order-4",
  5: "sm:order-5",
  6: "sm:order-6",
  7: "sm:order-7",
  8: "sm:order-8",
  9: "sm:order-9",
  10: "sm:order-10",
  11: "sm:order-11",
  12: "sm:order-12",
};

const MD_ORDER: Record<number, string> = {
  0: "md:order-none",
  1: "md:order-1",
  2: "md:order-2",
  3: "md:order-3",
  4: "md:order-4",
  5: "md:order-5",
  6: "md:order-6",
  7: "md:order-7",
  8: "md:order-8",
  9: "md:order-9",
  10: "md:order-10",
  11: "md:order-11",
  12: "md:order-12",
};

const LG_ORDER: Record<number, string> = {
  0: "lg:order-none",
  1: "lg:order-1",
  2: "lg:order-2",
  3: "lg:order-3",
  4: "lg:order-4",
  5: "lg:order-5",
  6: "lg:order-6",
  7: "lg:order-7",
  8: "lg:order-8",
  9: "lg:order-9",
  10: "lg:order-10",
  11: "lg:order-11",
  12: "lg:order-12",
};

const XL_ORDER: Record<number, string> = {
  0: "xl:order-none",
  1: "xl:order-1",
  2: "xl:order-2",
  3: "xl:order-3",
  4: "xl:order-4",
  5: "xl:order-5",
  6: "xl:order-6",
  7: "xl:order-7",
  8: "xl:order-8",
  9: "xl:order-9",
  10: "xl:order-10",
  11: "xl:order-11",
  12: "xl:order-12",
};

function clampCol(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function normalizeResponsive(prop?: number | ColSize): ColSize | null {
  if (prop === undefined) return null;
  if (typeof prop === "number") return { span: prop };
  return prop;
}

function parseFlex(flex?: string | number): string | undefined {
  if (flex === undefined) return undefined;
  if (typeof flex === "number") return `${flex} ${flex} auto`;
  if (/^\d+(\.\d+)?(px|em|rem|%)$/.test(flex)) return `0 0 ${flex}`;
  return flex;
}

export function Col({
  span,
  offset,
  order,
  flex,
  sm,
  md,
  lg,
  xl,
  className,
  style,
  children,
  ...rest
}: ColProps) {
  const { gutter } = useContext(RowContext);
  const horizontalGutter = gutter[0];

  const smCfg = normalizeResponsive(sm);
  const mdCfg = normalizeResponsive(md);
  const lgCfg = normalizeResponsive(lg);
  const xlCfg = normalizeResponsive(xl);

  const hasExplicitSpan =
    span !== undefined ||
    smCfg?.span !== undefined ||
    mdCfg?.span !== undefined ||
    lgCfg?.span !== undefined ||
    xlCfg?.span !== undefined;

  const colStyle: React.CSSProperties = {
    ...(horizontalGutter > 0
      ? {
          paddingLeft: `${horizontalGutter / 2}px`,
          paddingRight: `${horizontalGutter / 2}px`,
        }
      : {}),
    ...(order !== undefined ? { order } : {}),
    ...(flex !== undefined ? { flex: parseFlex(flex) } : {}),
    ...style,
  };

  return (
    <div
      style={colStyle}
      className={cn(
        "min-w-0",
        hasExplicitSpan && flex === undefined && "shrink-0 grow-0",
        span !== undefined && BASE_SPAN[clampCol(span, 0, 24)],
        offset !== undefined && BASE_OFFSET[clampCol(offset, 0, 23)],
        smCfg?.span !== undefined && SM_SPAN[clampCol(smCfg.span, 0, 24)],
        smCfg?.offset !== undefined && SM_OFFSET[clampCol(smCfg.offset, 0, 23)],
        smCfg?.order !== undefined && SM_ORDER[clampCol(smCfg.order, 0, 12)],
        mdCfg?.span !== undefined && MD_SPAN[clampCol(mdCfg.span, 0, 24)],
        mdCfg?.offset !== undefined && MD_OFFSET[clampCol(mdCfg.offset, 0, 23)],
        mdCfg?.order !== undefined && MD_ORDER[clampCol(mdCfg.order, 0, 12)],
        lgCfg?.span !== undefined && LG_SPAN[clampCol(lgCfg.span, 0, 24)],
        lgCfg?.offset !== undefined && LG_OFFSET[clampCol(lgCfg.offset, 0, 23)],
        lgCfg?.order !== undefined && LG_ORDER[clampCol(lgCfg.order, 0, 12)],
        xlCfg?.span !== undefined && XL_SPAN[clampCol(xlCfg.span, 0, 24)],
        xlCfg?.offset !== undefined && XL_OFFSET[clampCol(xlCfg.offset, 0, 23)],
        xlCfg?.order !== undefined && XL_ORDER[clampCol(xlCfg.order, 0, 12)],
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
