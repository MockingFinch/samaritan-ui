"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy } from "lucide-react";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_SPRINGS } from "../../tokens/motion";

/* ==========================================================================
   SHARED TYPOGRAPHY TYPES & UTILITIES
   ========================================================================== */

export type TypographyType = "secondary" | "success" | "warning" | "danger";

export interface CopyConfig {
  text?: string;
  onCopy?: () => void;
  tooltips?: [string, string];
}

export interface EllipsisConfig {
  rows?: number;
  expandable?: boolean;
  symbol?: React.ReactNode;
  onExpand?: (expanded: boolean) => void;
}

const TYPE_COLOR_CLASS: Record<TypographyType, string> = {
  secondary: "text-[var(--sam-text-secondary)]",
  success: "text-[var(--sam-success)]",
  warning: "text-[var(--sam-warning)]",
  danger: "text-[var(--sam-error)]",
};

function extractPlainText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractPlainText).join("");
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractPlainText(node.props.children);
  }
  return "";
}

async function writeToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }
  if (typeof document === "undefined") return false;
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function CopyTrigger({
  config,
  fallbackText,
}: {
  config: boolean | CopyConfig;
  fallbackText: string;
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const resolvedConfig: CopyConfig = typeof config === "object" ? config : {};
  const copyLabel = resolvedConfig.tooltips?.[0] ?? "Copy";
  const copiedLabel = resolvedConfig.tooltips?.[1] ?? "Copied";

  const handleCopy = useCallback(
    async (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      const targetText = resolvedConfig.text ?? fallbackText;
      const ok = await writeToClipboard(targetText);
      if (ok) {
        samaritanAudio.play("click");
        setCopied(true);
        resolvedConfig.onCopy?.();
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setCopied(false), 1800);
      }
    },
    [resolvedConfig, fallbackText]
  );

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={copied ? copiedLabel : copyLabel}
      aria-label={copied ? copiedLabel : copyLabel}
      className={cn(
        "ml-1.5 inline-flex h-5 w-5 shrink-0 items-center justify-center align-middle rounded-[var(--sam-radius-xs)] border transition-colors duration-150 cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--sam-bg-canvas)]",
        copied
          ? "border-[var(--sam-success-border)] bg-[var(--sam-success-soft)] text-[var(--sam-success)]"
          : "border-transparent bg-transparent text-[var(--sam-text-tertiary)] hover:border-[var(--sam-border-control)] hover:bg-[var(--sam-bg-control)] hover:text-[var(--sam-accent-text)]"
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="copied"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={SAMARITAN_SPRINGS.tactile}
            className="inline-flex items-center justify-center"
          >
            <Check className="h-3 w-3" strokeWidth={2.5} />
          </motion.span>
        ) : (
          <motion.span
            key="copy"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={SAMARITAN_SPRINGS.tactile}
            className="inline-flex items-center justify-center"
          >
            <Copy className="h-3 w-3" />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

interface DecorationOptions {
  strong?: boolean;
  italic?: boolean;
  underline?: boolean;
  delete?: boolean;
  code?: boolean;
  keyboard?: boolean;
  mark?: boolean;
}

function wrapDecorations(
  content: React.ReactNode,
  opts: DecorationOptions
): React.ReactNode {
  let node = content;
  if (opts.code) {
    node = (
      <code className="sam-font-telemetry rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-subtle)] px-1.5 py-[1px] text-[0.86em] text-[var(--sam-text-primary)]">
        {node}
      </code>
    );
  }
  if (opts.keyboard) {
    node = (
      <kbd className="sam-font-telemetry inline-flex items-center rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-control)] px-1.5 py-[1px] text-[0.8em] font-medium leading-tight text-[var(--sam-text-primary)] shadow-[0_1px_0_var(--sam-border-strong)]">
        {node}
      </kbd>
    );
  }
  if (opts.mark) {
    node = (
      <mark className="rounded-[var(--sam-radius-xs)] border-b border-[var(--sam-accent-border)] bg-[var(--sam-accent-soft)] px-1 py-[1px] text-inherit">
        {node}
      </mark>
    );
  }
  if (opts.underline) {
    node = <u className="underline decoration-[var(--sam-border-strong)] underline-offset-4">{node}</u>;
  }
  if (opts.delete) {
    node = <del className="line-through opacity-75">{node}</del>;
  }
  if (opts.strong) {
    node = <strong className="font-semibold">{node}</strong>;
  }
  if (opts.italic) {
    node = <em className="italic">{node}</em>;
  }
  return node;
}

/* ==========================================================================
   TITLE
   ========================================================================== */

export type TitleLevel = 1 | 2 | 3 | 4 | 5;

export interface TitleProps
  extends Omit<React.HTMLAttributes<HTMLHeadingElement>, "children"> {
  level?: TitleLevel;
  type?: TypographyType;
  italic?: boolean;
  underline?: boolean;
  delete?: boolean;
  code?: boolean;
  mark?: boolean;
  disabled?: boolean;
  copyable?: boolean | CopyConfig;
  ellipsis?: boolean | { rows?: number };
  children?: React.ReactNode;
}

const TITLE_LEVEL_CLASS: Record<TitleLevel, string> = {
  1: "sam-font-display text-3xl sm:text-[2rem] font-semibold leading-[1.15] tracking-[0.05em]",
  2: "sam-font-display text-2xl font-semibold leading-[1.22] tracking-[0.06em]",
  3: "sam-font-display text-xl font-semibold leading-[1.28] tracking-[0.06em]",
  4: "sam-font-display text-base font-semibold leading-[1.35] tracking-[0.07em]",
  5: "sam-font-display text-sm font-semibold leading-[1.4] tracking-[0.08em]",
};

export function Title({
  level = 1,
  type,
  italic = false,
  underline = false,
  delete: del = false,
  code = false,
  mark = false,
  disabled = false,
  copyable = false,
  ellipsis = false,
  className,
  style,
  children,
  ...rest
}: TitleProps) {
  const Tag: `h${TitleLevel}` = `h${level}`;
  const ellipsisRows =
    typeof ellipsis === "object" ? ellipsis.rows ?? 1 : ellipsis ? 1 : undefined;

  const clampStyle: React.CSSProperties | undefined =
    ellipsisRows && ellipsisRows > 1
      ? {
          display: "-webkit-box",
          WebkitLineClamp: ellipsisRows,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
          ...style,
        }
      : style;

  const decorated = wrapDecorations(children, {
    italic,
    underline,
    delete: del,
    code,
    mark,
  });

  return (
    <Tag
      style={clampStyle}
      className={cn(
        "m-0 text-[var(--sam-text-primary)]",
        TITLE_LEVEL_CLASS[level],
        type && TYPE_COLOR_CLASS[type],
        disabled && "cursor-not-allowed text-[var(--sam-text-disabled)] select-none",
        ellipsisRows === 1 && "truncate",
        className
      )}
      {...rest}
    >
      {decorated}
      {copyable && !disabled && (
        <CopyTrigger config={copyable} fallbackText={extractPlainText(children)} />
      )}
    </Tag>
  );
}

/* ==========================================================================
   TEXT
   ========================================================================== */

export interface TextProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  type?: TypographyType;
  strong?: boolean;
  italic?: boolean;
  underline?: boolean;
  delete?: boolean;
  code?: boolean;
  keyboard?: boolean;
  mark?: boolean;
  disabled?: boolean;
  copyable?: boolean | CopyConfig;
  ellipsis?: boolean;
  children?: React.ReactNode;
}

export function Text({
  type,
  strong = false,
  italic = false,
  underline = false,
  delete: del = false,
  code = false,
  keyboard = false,
  mark = false,
  disabled = false,
  copyable = false,
  ellipsis = false,
  className,
  children,
  ...rest
}: TextProps) {
  const decorated = wrapDecorations(children, {
    strong,
    italic,
    underline,
    delete: del,
    code,
    keyboard,
    mark,
  });

  return (
    <span
      className={cn(
        "sam-font-sans text-sm leading-relaxed text-[var(--sam-text-primary)]",
        type && TYPE_COLOR_CLASS[type],
        disabled && "cursor-not-allowed text-[var(--sam-text-disabled)] select-none",
        ellipsis && "inline-block max-w-full truncate align-bottom",
        className
      )}
      {...rest}
    >
      {decorated}
      {copyable && !disabled && (
        <CopyTrigger config={copyable} fallbackText={extractPlainText(children)} />
      )}
    </span>
  );
}

/* ==========================================================================
   PARAGRAPH
   ========================================================================== */

export interface ParagraphProps
  extends Omit<React.HTMLAttributes<HTMLParagraphElement>, "children"> {
  type?: TypographyType;
  strong?: boolean;
  italic?: boolean;
  underline?: boolean;
  delete?: boolean;
  code?: boolean;
  mark?: boolean;
  disabled?: boolean;
  copyable?: boolean | CopyConfig;
  ellipsis?: boolean | EllipsisConfig;
  children?: React.ReactNode;
}

export function Paragraph({
  type,
  strong = false,
  italic = false,
  underline = false,
  delete: del = false,
  code = false,
  mark = false,
  disabled = false,
  copyable = false,
  ellipsis = false,
  className,
  style,
  children,
  ...rest
}: ParagraphProps) {
  const [expanded, setExpanded] = useState(false);

  const ellipsisConfig: EllipsisConfig | null =
    typeof ellipsis === "object"
      ? ellipsis
      : ellipsis
        ? { rows: 1, expandable: false }
        : null;

  const rows = ellipsisConfig?.rows ?? 2;
  const isExpandable = Boolean(ellipsisConfig?.expandable);
  const isClamped = Boolean(ellipsisConfig) && !expanded;

  const clampStyle: React.CSSProperties | undefined = isClamped
    ? {
        display: "-webkit-box",
        WebkitLineClamp: rows,
        WebkitBoxOrient: "vertical",
        overflow: "hidden",
        ...style,
      }
    : style;

  const decorated = wrapDecorations(children, {
    strong,
    italic,
    underline,
    delete: del,
    code,
    mark,
  });

  const toggleExpand = () => {
    samaritanAudio.play("click");
    setExpanded((prev) => {
      const next = !prev;
      ellipsisConfig?.onExpand?.(next);
      return next;
    });
  };

  return (
    <div className="mb-3 last:mb-0">
      <p
        style={clampStyle}
        className={cn(
          "m-0 sam-font-sans text-sm leading-[1.6] text-[var(--sam-text-primary)]",
          type && TYPE_COLOR_CLASS[type],
          disabled && "cursor-not-allowed text-[var(--sam-text-disabled)] select-none",
          className
        )}
        {...rest}
      >
        {decorated}
        {copyable && !disabled && !isClamped && (
          <CopyTrigger
            config={copyable}
            fallbackText={extractPlainText(children)}
          />
        )}
      </p>

      {(isExpandable || (copyable && !disabled && isClamped)) && (
        <div className="mt-1 flex items-center gap-2">
          {isExpandable && (
            <button
              type="button"
              onClick={toggleExpand}
              aria-expanded={expanded}
              className="sam-font-display inline-flex items-center rounded-[var(--sam-radius-xs)] text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-accent-text)] transition-colors hover:text-[var(--sam-accent-hover)] hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)] cursor-pointer"
            >
              {expanded
                ? "Collapse"
                : ellipsisConfig?.symbol ?? "Expand"}
            </button>
          )}
          {copyable && !disabled && isClamped && (
            <CopyTrigger
              config={copyable}
              fallbackText={extractPlainText(children)}
            />
          )}
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   LINK
   ========================================================================== */

export interface LinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "children"> {
  type?: TypographyType;
  strong?: boolean;
  italic?: boolean;
  underline?: boolean;
  code?: boolean;
  disabled?: boolean;
  copyable?: boolean | CopyConfig;
  children?: React.ReactNode;
}

export function Link({
  type,
  strong = false,
  italic = false,
  underline = false,
  code = false,
  disabled = false,
  copyable = false,
  href,
  onClick,
  className,
  children,
  ...rest
}: LinkProps) {
  const decorated = wrapDecorations(children, {
    strong,
    italic,
    underline,
    code,
  });

  const handleClick: React.MouseEventHandler<HTMLAnchorElement> = (e) => {
    if (disabled) {
      e.preventDefault();
      return;
    }
    onClick?.(e);
  };

  return (
    <span className="inline-flex items-center">
      <a
        href={disabled ? undefined : href}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : rest.tabIndex}
        onClick={handleClick}
        className={cn(
          "sam-font-sans inline-flex items-center rounded-[var(--sam-radius-xs)] text-sm font-medium underline-offset-4 transition-colors duration-150",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--sam-bg-canvas)]",
          disabled
            ? "cursor-not-allowed text-[var(--sam-text-disabled)] no-underline pointer-events-none"
            : type
              ? cn(TYPE_COLOR_CLASS[type], "hover:underline")
              : "text-[var(--sam-accent-text)] hover:text-[var(--sam-accent-hover)] hover:underline",
          className
        )}
        {...rest}
      >
        {decorated}
      </a>
      {copyable && !disabled && (
        <CopyTrigger config={copyable} fallbackText={extractPlainText(children)} />
      )}
    </span>
  );
}

/* ==========================================================================
   COMBINED TYPOGRAPHY NAMESPACE
   ========================================================================== */

export interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  children?: React.ReactNode;
}

function TypographyRoot({ className, children, ...rest }: TypographyProps) {
  return (
    <article
      className={cn(
        "sam-font-sans text-[var(--sam-text-primary)]",
        className
      )}
      {...rest}
    >
      {children}
    </article>
  );
}

export const Typography = Object.assign(TypographyRoot, {
  Title,
  Text,
  Paragraph,
  Link,
});
