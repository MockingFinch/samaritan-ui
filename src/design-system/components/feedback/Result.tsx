"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "../../lib/cn";
import { SAMARITAN_TRANSITIONS } from "../../tokens/motion";

export type ResultStatus =
  | "success"
  | "error"
  | "info"
  | "warning"
  | "404"
  | "403"
  | "500";

export interface ResultProps {
  status?: ResultStatus;
  title: React.ReactNode;
  subTitle?: React.ReactNode;
  icon?: React.ReactNode;
  extra?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

function ResultEmblem({ status }: { status: ResultStatus }) {
  const isHttp = status === "404" || status === "403" || status === "500";
  const accent =
    status === "success"
      ? "var(--sam-success)"
      : status === "warning"
        ? "var(--sam-warning)"
        : status === "info"
          ? "var(--sam-text-primary)"
          : "var(--sam-accent-text)";

  if (isHttp) {
    return (
      <div className="relative inline-flex flex-col items-center justify-center rounded-[var(--sam-radius-md)] px-8 py-5 border border-[var(--sam-border-control)] sam-hatch">
        <span
          className="sam-font-display text-4xl font-bold tracking-[0.18em]"
          style={{ color: accent }}
        >
          {status}
        </span>
        <div className="w-12 h-[2px] bg-[var(--sam-text-primary)] mt-2" />
        <svg width="14" height="12" viewBox="0 0 20 18" className="mt-2">
          <polygon points="10,1 19,17 1,17" fill={accent} />
        </svg>
      </div>
    );
  }

  return (
    <div
      className="relative w-16 h-16 rounded-[var(--sam-radius-md)] border flex items-center justify-center bg-[var(--sam-bg-control)]"
      style={{ borderColor: accent }}
    >
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        {status === "success" && (
          <motion.path
            d="M7 16.5L13.2 22.5L25 10"
            stroke={accent}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.22 }}
          />
        )}
        {status === "error" && (
          <>
            <path d="M9 9L23 23" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M23 9L9 23" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          </>
        )}
        {status === "warning" && (
          <>
            <polygon points="16,4 29,27 3,27" stroke={accent} strokeWidth="2" strokeLinejoin="round" />
            <line x1="16" y1="12" x2="16" y2="19" stroke={accent} strokeWidth="2" strokeLinecap="round" />
            <circle cx="16" cy="22.8" r="1.2" fill={accent} />
          </>
        )}
        {status === "info" && (
          <>
            <rect x="4" y="4" width="24" height="24" rx="4" stroke={accent} strokeWidth="1.6" />
            <circle cx="16" cy="11" r="1.3" fill={accent} />
            <line x1="16" y1="15" x2="16" y2="23" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
}

export function Result({
  status = "info",
  title,
  subTitle,
  icon,
  extra,
  children,
  className,
}: ResultProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SAMARITAN_TRANSITIONS.surface}
      className={cn(
        "flex flex-col items-center text-center py-10 px-6 rounded-[var(--sam-radius-md)] bg-[var(--sam-bg-surface)] border border-[var(--sam-border)]",
        className
      )}
    >
      <div className="mb-5">{icon ?? <ResultEmblem status={status} />}</div>
      <h3 className="sam-font-display text-xl font-semibold tracking-[0.08em] uppercase text-[var(--sam-text-primary)]">
        {title}
      </h3>
      {subTitle && (
        <p className="mt-2 max-w-md text-sm text-[var(--sam-text-secondary)] leading-relaxed">
          {subTitle}
        </p>
      )}
      {extra && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {extra}
        </div>
      )}
      {children && (
        <div className="mt-6 w-full max-w-xl text-left border-t border-[var(--sam-border)] pt-5">
          {children}
        </div>
      )}
    </motion.div>
  );
}
