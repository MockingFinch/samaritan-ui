"use client";

import React, { useState } from "react";
import { Check, Code2, Copy, Eye } from "lucide-react";
import { cn } from "@/design-system/lib/cn";
import { samaritanAudio } from "@/design-system/lib/sound";

export interface SpecimenBlockProps {
  id: string;
  index: string;
  name: string;
  category: string;
  motionTag: string;
  description: string;
  code: string;
  children: React.ReactNode;
}

export function SpecimenBlock({
  id,
  index,
  name,
  category,
  motionTag,
  description,
  code,
  children,
}: SpecimenBlockProps) {
  const [view, setView] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    void navigator.clipboard?.writeText(code);
    samaritanAudio.play("click");
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <section
      id={id}
      className="scroll-mt-20 rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] shadow-[var(--sam-shadow-sm)]"
    >
      {/* Institutional Header Strip */}
      <div className="rounded-t-[calc(var(--sam-radius-md)-1px)] px-4 sm:px-5 py-3 bg-[var(--sam-bg-header)] border-b border-[var(--sam-border)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="rounded-[var(--sam-radius-xs)] px-1.5 py-0.5 bg-[var(--sam-accent)] text-white sam-font-telemetry text-[10px] font-semibold tracking-[0.1em]">
            {index}
          </span>
          <div className="flex flex-wrap items-baseline gap-2.5 min-w-0">
            <h2 className="sam-font-display text-sm sm:text-[15px] font-semibold uppercase tracking-[0.12em] text-[var(--sam-text-primary)]">
              {name}
            </h2>
            <span className="sam-font-telemetry text-[10px] uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]">
              {category}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden md:inline rounded-[var(--sam-radius-xs)] px-2 py-0.5 border border-[var(--sam-border-strong)] bg-[var(--sam-bg-surface)] sam-font-telemetry text-[10px] tracking-[0.06em] text-[var(--sam-text-secondary)]">
            {motionTag}
          </span>

          <div className="flex items-center overflow-hidden rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-surface)]">
            <button
              type="button"
              onClick={() => {
                samaritanAudio.play("click");
                setView("preview");
              }}
              className={cn(
                "px-2.5 h-7 flex items-center gap-1.5 sam-font-telemetry text-[10px] uppercase tracking-[0.08em] transition-colors cursor-pointer",
                view === "preview"
                  ? "bg-[var(--sam-text-primary)] text-[var(--sam-text-inverse)]"
                  : "text-[var(--sam-text-secondary)] hover:text-[var(--sam-text-primary)]"
              )}
            >
              <Eye className="w-3 h-3" />
              <span>LIVE</span>
            </button>
            <button
              type="button"
              onClick={() => {
                samaritanAudio.play("click");
                setView("code");
              }}
              className={cn(
                "px-2.5 h-7 flex items-center gap-1.5 sam-font-telemetry text-[10px] uppercase tracking-[0.08em] transition-colors cursor-pointer",
                view === "code"
                  ? "bg-[var(--sam-text-primary)] text-[var(--sam-text-inverse)]"
                  : "text-[var(--sam-text-secondary)] hover:text-[var(--sam-text-primary)]"
              )}
            >
              <Code2 className="w-3 h-3" />
              <span>TSX</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            title="Copy TSX snippet"
            className="h-7 px-2 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-surface)] hover:border-[var(--sam-accent)] text-[var(--sam-text-secondary)] hover:text-[var(--sam-text-primary)] flex items-center gap-1 sam-font-telemetry text-[10px] transition-colors cursor-pointer"
          >
            {copied ? (
              <Check className="w-3 h-3 text-[var(--sam-success)]" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
          </button>
        </div>
      </div>

      {/* Description Subbar */}
      <div className="px-4 sm:px-5 py-2.5 border-b border-[var(--sam-border-subtle)] bg-[var(--sam-bg-subtle)]/55 text-xs text-[var(--sam-text-secondary)] leading-relaxed">
        {description}
      </div>

      {/* Interactive Preview or Code */}
      {view === "preview" ? (
        <div className="p-5 sm:p-6">{children}</div>
      ) : (
        <div className="rounded-b-[calc(var(--sam-radius-md)-1px)] p-4 sm:p-5 bg-[#0b0d11] text-[#e5e8ef] overflow-x-auto">
          <pre className="sam-font-telemetry text-xs leading-relaxed m-0">
            <code>{code.trim()}</code>
          </pre>
        </div>
      )}
    </section>
  );
}
