"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, ChevronDown, Copy, Pipette } from "lucide-react";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_SPRINGS } from "../../tokens/motion";
import type { ComponentSize, FieldStatus } from "../../types";
import { FloatingPortal } from "./_portal";
import {
  APERTURE_POPOVER_MOTION,
  CONTROL_SIZE,
  getStatusBorderClass,
  useControllableState,
  useDismiss,
} from "./_shared";

export interface ColorPresetGroup {
  label: string;
  colors: string[];
}

export interface ColorPickerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (color: string) => void;
  presets?: ColorPresetGroup[];
  showText?: boolean;
  disabled?: boolean;
  size?: ComponentSize;
  status?: FieldStatus;
  className?: string;
  dropdownClassName?: string;
  id?: string;
  onBlur?: () => void;
}

const DEFAULT_PRESETS: ColorPresetGroup[] = [
  {
    label: "SAMARITAN INSTITUTIONAL",
    colors: [
      "#E5161B",
      "#FF5459",
      "#0B0D11",
      "#1A2130",
      "#52617D",
      "#9AA3B2",
      "#F2F4F7",
      "#FFFFFF",
    ],
  },
  {
    label: "ENTERPRISE SPECTRUM",
    colors: [
      "#DC2626",
      "#EA580C",
      "#D97706",
      "#15803D",
      "#0D9488",
      "#0284C7",
      "#2563EB",
      "#7C3AED",
    ],
  },
];

function normalizeHex(raw: string): string | null {
  const cleaned = raw.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split("")
      .map((c) => c + c)
      .join("");
    return `#${expanded.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return null;
}

export function ColorPicker({
  value: controlledValue,
  defaultValue = "#E5161B",
  onChange,
  presets = DEFAULT_PRESETS,
  showText = true,
  disabled = false,
  size: sizeProp,
  status,
  className,
  dropdownClassName,
  id,
  onBlur,
}: ColorPickerProps) {
  const { size: configSize } = useSamaritanConfig();
  const size = sizeProp ?? configSize;
  const sz = CONTROL_SIZE[size];
  const dialogId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const [color, setColor] = useControllableState<string>(
    controlledValue,
    defaultValue,
    onChange
  );

  const normalizedColor = normalizeHex(color) ?? "#E5161B";
  const [open, setOpen] = useState(false);
  const [hexDraft, setHexDraft] = useState(normalizedColor);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setHexDraft(normalizedColor);
  }, [normalizedColor]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    onBlur?.();
  }, [onBlur]);

  useDismiss(open, containerRef, close, panelRef);

  const applyColor = useCallback(
    (next: string) => {
      const valid = normalizeHex(next);
      if (!valid) return;
      setColor(valid);
      setHexDraft(valid);
    },
    [setColor]
  );

  const handleCopy = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(normalizedColor);
      samaritanAudio.play("lock");
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1400);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const swatchBoxSize =
    size === "sm" ? "h-4 w-4" : size === "lg" ? "h-6 w-6" : "h-5 w-5";

  return (
    <div
      ref={containerRef}
      className={cn("relative inline-block", className)}
    >
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-controls={dialogId}
        aria-label={`Color picker ${normalizedColor}`}
        aria-invalid={status === "error" || undefined}
        data-focused={open ? "true" : undefined}
        onClick={() => {
          if (disabled) return;
          if (open) {
            close();
          } else {
            samaritanAudio.play("aperture");
            setOpen(true);
          }
        }}
        className={cn(
          "sam-focus-underline relative inline-flex items-center gap-2 rounded-[var(--sam-radius-sm)] border bg-[var(--sam-bg-input)] shadow-[var(--sam-shadow-input)] transition-colors duration-150 focus:outline-none",
          sz.height,
          showText ? "px-2.5" : "px-2",
          getStatusBorderClass(status),
          disabled
            ? "cursor-not-allowed bg-[var(--sam-bg-subtle)] opacity-70 shadow-none hover:border-[var(--sam-border-control)]"
            : "cursor-pointer"
        )}
      >
        <span
          className={cn(
            "shrink-0 rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-strong)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)]",
            swatchBoxSize
          )}
          style={{ backgroundColor: normalizedColor }}
        />

        {showText && (
          <span
            className={cn(
              "sam-font-telemetry font-medium tracking-[0.04em] text-[var(--sam-text-primary)]",
              sz.text
            )}
          >
            {normalizedColor}
          </span>
        )}

        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-[var(--sam-text-tertiary)] transition-transform duration-150",
            open && "rotate-180 text-[var(--sam-accent-text)]"
          )}
        />
      </button>

      <FloatingPortal open={open} anchorRef={containerRef} panelRef={panelRef}>
        <motion.div
          id={dialogId}
          role="dialog"
          aria-label="Color selection panel"
          {...APERTURE_POPOVER_MOTION}
          style={{ transformOrigin: "top left" }}
          className={cn(
            "w-[264px] rounded-[var(--sam-radius-md)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] p-3 shadow-[var(--sam-shadow-md)]",
            dropdownClassName
          )}
        >
            {/* Preview Banner + Native Fine-Tuner */}
            <div className="mb-3 flex items-center gap-2">
              <label
                title="Open native color fine-tuner"
                className="group relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-strong)] shadow-[var(--sam-shadow-sm)]"
                style={{ backgroundColor: normalizedColor }}
              >
                <input
                  type="color"
                  aria-label="Fine-tune custom color"
                  value={normalizedColor.toLowerCase()}
                  onChange={(e) => applyColor(e.target.value)}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
                <span className="flex h-6 w-6 items-center justify-center rounded-[var(--sam-radius-xs)] bg-black/45 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                  <Pipette className="h-3.5 w-3.5" />
                </span>
              </label>

              {/* Hex Input Well */}
              <div className="sam-focus-underline flex h-10 min-w-0 flex-1 items-center rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-input)] px-2.5 shadow-[var(--sam-shadow-input)] hover:border-[var(--sam-border-control-hover)]">
                <input
                  type="text"
                  aria-label="Hex color code"
                  value={hexDraft}
                  maxLength={7}
                  onChange={(e) => {
                    const next = e.target.value.toUpperCase();
                    setHexDraft(next);
                    const valid = normalizeHex(next);
                    if (valid) {
                      setColor(valid);
                    }
                  }}
                  onBlur={() => {
                    const valid = normalizeHex(hexDraft);
                    if (valid) {
                      setColor(valid);
                      setHexDraft(valid);
                    } else {
                      setHexDraft(normalizedColor);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const valid = normalizeHex(hexDraft);
                      if (valid) {
                        samaritanAudio.play("lock");
                        setColor(valid);
                        setHexDraft(valid);
                      }
                    }
                  }}
                  className="sam-font-telemetry w-full min-w-0 bg-transparent text-[13px] font-medium tracking-[0.04em] text-[var(--sam-text-primary)] focus:outline-none"
                />
              </div>

              {/* Copy Hex Button */}
              <motion.button
                type="button"
                aria-label="Copy hex color"
                whileTap={{ scale: 0.92 }}
                transition={SAMARITAN_SPRINGS.tactile}
                onClick={handleCopy}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-secondary)] transition-colors hover:border-[var(--sam-border-control-hover)] hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-text-primary)]"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-[var(--sam-success)]" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </motion.button>
            </div>

            {/* Preset Swatch Groups */}
            <div className="space-y-3">
              {presets.map((group) => (
                <div key={group.label}>
                  <div className="sam-font-mono mb-1.5 text-[10px] uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]">
                    {group.label}
                  </div>
                  <div className="grid grid-cols-8 gap-1.5">
                    {group.colors.map((swatch) => {
                      const norm = normalizeHex(swatch) ?? swatch.toUpperCase();
                      const isSelected = norm === normalizedColor;
                      return (
                        <motion.button
                          key={`${group.label}-${norm}`}
                          type="button"
                          title={norm}
                          aria-label={`Select color ${norm}`}
                          aria-pressed={isSelected}
                          whileHover={{ scale: 1.12 }}
                          whileTap={{ scale: 0.92 }}
                          transition={SAMARITAN_SPRINGS.tactile}
                          onClick={() => {
                            samaritanAudio.play("click");
                            applyColor(norm);
                          }}
                          className={cn(
                            "relative h-6 w-full cursor-pointer rounded-[var(--sam-radius-xs)] border transition-shadow",
                            isSelected
                              ? "border-[var(--sam-accent)] ring-2 ring-[var(--sam-accent)] ring-offset-1 ring-offset-[var(--sam-bg-elevated)]"
                              : "border-[var(--sam-border-control)] hover:border-[var(--sam-border-control-hover)]"
                          )}
                          style={{ backgroundColor: norm }}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
        </motion.div>
      </FloatingPortal>
    </div>
  );
}
