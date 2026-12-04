"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { StudioShell } from "@/components/studio/StudioShell";
import {
  SAMARITAN_DURATIONS,
  SAMARITAN_TYPOGRAPHY,
  SEMANTIC_TOKEN_CATALOG,
} from "@/design-system/tokens";
import { useSamaritanConfig } from "@/design-system/context/ConfigProvider";
import { samaritanAudio } from "@/design-system/lib/sound";
import { cn } from "@/design-system/lib/cn";

const RADIUS_TIERS = [
  {
    token: "--sam-radius-xs",
    px: "4px",
    role: "Micro Controls & Inset Items",
    components: "Checkbox, Switch thumb, Select tag chips, Dropdown option pills, Badges",
  },
  {
    token: "--sam-radius-sm",
    px: "6px",
    role: "Standard Interactive Controls (Canonical Base)",
    components: "Button, Input, Password, Search, TextArea, OTP, Select trigger, Switch track",
  },
  {
    token: "--sam-radius-md",
    px: "8px",
    role: "Cards, Menus & Floating Surfaces",
    components: "Card, Table shell, Select menu, Dropdown menu, Popover, Alert, Message, Notification",
  },
  {
    token: "--sam-radius-lg",
    px: "10px",
    role: "Dialogs & Leading Panel Edges",
    components: "Modal, Drawer (inner viewport edge), Image preview lightbox, Tour card",
  },
];

const MOTION_TIERS = [
  {
    name: "Micro & Exit",
    duration: `${Math.round(SAMARITAN_DURATIONS.micro * 1000)}ms`,
    physics: "cubic-bezier(0.16, 1, 0.3, 1)",
    props: "opacity, scale",
    usage: "Tooltip entrances, hover transitions, micro-indicators",
  },
  {
    name: "Aperture Surface",
    duration: `${Math.round(SAMARITAN_DURATIONS.aperture * 1000)}ms`,
    physics: "cubic-bezier(0.22, 1, 0.36, 1)",
    props: "transform (translateY, scale), opacity",
    usage: "Select, Dropdown, Popover, Popconfirm, Cascader, DatePicker, Focus underline",
  },
  {
    name: "Modal Dialog",
    duration: `${Math.round(SAMARITAN_DURATIONS.surface * 1000)}ms`,
    physics: "cubic-bezier(0.22, 1, 0.36, 1)",
    props: "transform (scale, translateY), opacity",
    usage: "Modal aperture unfold, Notification slide-in, Command Palette, Lightbox",
  },
  {
    name: "Hardware Drawer",
    duration: `${Math.round(SAMARITAN_DURATIONS.drawer * 1000)}ms`,
    physics: "cubic-bezier(0.22, 1, 0.36, 1)",
    props: "transform: translate3d",
    usage: "Drawer slide from any viewport edge, Sider collapse",
  },
  {
    name: "Smooth Asymmetric Exit",
    duration: `${Math.round(SAMARITAN_DURATIONS.exit * 1000)}–${Math.round(SAMARITAN_DURATIONS.exitDrawer * 1000)}ms`,
    physics: "cubic-bezier(0.4, 0, 0.2, 1)",
    props: "transform, opacity, height (accordions)",
    usage: "All closing overlays, staggered FloatButtonGroup fold, Modal beam retract, Drawer glide-out, Alert & Tag dismiss",
  },
  {
    name: "Shared-Layout Spring",
    duration: "Interruptible",
    physics: "spring(680, 46, 0.65)",
    props: "layoutId GPU projection",
    usage: "Tabs baseline + ▲, Segmented shuttle, Menu & Anchor rails, Pagination active tile",
  },
  {
    name: "Tactile Shuttle Spring",
    duration: "Interruptible",
    physics: "spring(740, 44, 0.55)",
    props: "transform, SVG pathLength",
    usage: "Switch thumb, Checkbox checkmark draw, Radio reticle, Button tap",
  },
];

export default function FoundationsPage() {
  const { theme } = useSamaritanConfig();
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = (val: string) => {
    void navigator.clipboard?.writeText(val);
    samaritanAudio.play("click");
    setCopied(val);
    window.setTimeout(() => setCopied(null), 1200);
  };

  return (
    <StudioShell>
      {/* Header */}
      <section className="mb-10 pb-6 border-b border-[var(--sam-border)]">
        <div className="flex flex-wrap items-center gap-2 mb-2.5">
          <span className="rounded-[var(--sam-radius-xs)] px-2 py-0.5 bg-[var(--sam-accent)] text-white sam-font-telemetry text-[10px] font-semibold tracking-[0.14em] uppercase">
            FOUNDATIONS
          </span>
          <span className="sam-font-telemetry text-[11px] tracking-[0.1em] uppercase text-[var(--sam-text-secondary)]">
            DUAL-POLARITY TOKENS · 6PX CONCENTRIC GEOMETRY · 0.5× GPU MOTION
          </span>
        </div>
        <h1 className="sam-font-display text-3xl sm:text-4xl font-semibold tracking-[0.08em] uppercase text-[var(--sam-text-primary)]">
          DESIGN TOKENS &amp; SYSTEM SPECIFICATION
        </h1>
        <p className="mt-2.5 max-w-3xl text-sm text-[var(--sam-text-secondary)] leading-relaxed">
          Every component in Samaritan UI derives its visual polarity, contrast boundaries, concentric corner radii, typography, and motion physics from a single canonical CSS variable layer. Switch{" "}
          <strong className="text-[var(--sam-text-primary)] font-medium">CLINICAL / OBSIDIAN</strong> in the top bar to inspect live polarity updates.
        </p>
      </section>

      {/* 1. Semantic Color Contrast Matrix */}
      <section className="mb-12">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h2 className="sam-font-display text-base font-semibold tracking-[0.12em] uppercase text-[var(--sam-text-primary)] flex items-center gap-2">
            <span className="w-2 h-2 rounded-[2px] bg-[var(--sam-accent)] inline-block" />
            01 // DUAL-POLARITY SEMANTIC TOKENS ({theme.toUpperCase()} ACTIVE)
          </h2>
          <span className="sam-font-telemetry text-[11px] text-[var(--sam-text-tertiary)]">
            CLICK ANY SWATCH TO COPY CSS VARIABLE
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {SEMANTIC_TOKEN_CATALOG.map((tok) => {
            const activeHex = theme === "obsidian" ? tok.obsidian : tok.clinical;
            const isCopied = copied === tok.cssVar;
            return (
              <button
                key={tok.cssVar}
                type="button"
                onClick={() => handleCopy(tok.cssVar)}
                className="group text-left overflow-hidden rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] hover:border-[var(--sam-border-control-hover)] transition-colors cursor-pointer flex flex-col"
              >
                <div
                  className="h-18 w-full relative border-b border-[var(--sam-border)] flex items-end justify-between p-2"
                  style={{ backgroundColor: `var(${tok.cssVar})` }}
                >
                  <span className="rounded-[var(--sam-radius-xs)] px-1.5 py-0.5 bg-black/75 text-white sam-font-telemetry text-[10px]">
                    {activeHex}
                  </span>
                  <span className="rounded-[var(--sam-radius-xs)] p-1 bg-black/75 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    {isCopied ? (
                      <Check className="w-3 h-3 text-[#34d399]" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </span>
                </div>
                <div className="p-3 flex-1 flex flex-col justify-between gap-1.5">
                  <div>
                    <div className="sam-font-display text-xs font-semibold tracking-[0.08em] uppercase text-[var(--sam-text-primary)]">
                      {tok.name}
                    </div>
                    <div className="sam-font-telemetry text-[10px] text-[var(--sam-accent-text)] mt-0.5">
                      {tok.cssVar}
                    </div>
                  </div>
                  <p className="text-[11px] text-[var(--sam-text-secondary)] leading-snug">
                    {tok.usage}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Concentric 6px Corner Geometry */}
      <section className="mb-12">
        <h2 className="sam-font-display text-base font-semibold tracking-[0.12em] uppercase text-[var(--sam-text-primary)] flex items-center gap-2 mb-4">
          <span className="w-2 h-2 rounded-[2px] bg-[var(--sam-accent)] inline-block" />
          02 // CANONICAL CONCENTRIC CORNER SCALE (4PX · 6PX · 8PX · 10PX)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {RADIUS_TIERS.map((tier) => (
            <div
              key={tier.token}
              className="rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="sam-font-telemetry text-xs font-semibold text-[var(--sam-accent-text)]">
                  {tier.px}
                </span>
                <span className="sam-font-telemetry text-[10px] text-[var(--sam-text-tertiary)]">
                  {tier.token}
                </span>
              </div>
              <div className="h-20 flex items-center justify-center rounded-[var(--sam-radius-sm)] bg-[var(--sam-bg-subtle)] border border-[var(--sam-border-subtle)]">
                <div
                  className="w-24 h-12 border-2 border-[var(--sam-border-control-hover)] bg-[var(--sam-bg-control)] flex items-center justify-center sam-font-telemetry text-[11px] text-[var(--sam-text-primary)]"
                  style={{ borderRadius: `var(${tier.token})` }}
                >
                  R = {tier.px}
                </div>
              </div>
              <div>
                <div className="sam-font-display text-xs font-semibold uppercase tracking-[0.06em] text-[var(--sam-text-primary)]">
                  {tier.role}
                </div>
                <p className="mt-1 text-[11px] text-[var(--sam-text-secondary)] leading-relaxed">
                  {tier.components}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Typography Architecture */}
      <section className="mb-12">
        <h2 className="sam-font-display text-base font-semibold tracking-[0.12em] uppercase text-[var(--sam-text-primary)] flex items-center gap-2 mb-4">
          <span className="w-2 h-2 rounded-[2px] bg-[var(--sam-accent)] inline-block" />
          03 // ENTERPRISE TYPOGRAPHY HIERARCHY
        </h2>

        <div className="overflow-hidden rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] divide-y divide-[var(--sam-border-subtle)]">
          {SAMARITAN_TYPOGRAPHY.scale.map((item) => {
            const cls =
              item.font === "display"
                ? "sam-font-display uppercase"
                : item.font === "sans"
                  ? "sam-font-sans"
                  : "sam-font-telemetry";
            return (
              <div
                key={item.token}
                className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
              >
                <div className="lg:col-span-3 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-[var(--sam-radius-xs)] px-1.5 py-0.5 bg-[var(--sam-bg-control)] border border-[var(--sam-border-control)] sam-font-telemetry text-[10px] text-[var(--sam-accent-text)]">
                      {item.token}
                    </span>
                    <span className="text-xs font-medium text-[var(--sam-text-primary)]">
                      {item.label}
                    </span>
                  </div>
                  <div className="sam-font-telemetry text-[10px] text-[var(--sam-text-tertiary)]">
                    {item.font.toUpperCase()} · {item.size} · TRACK {item.tracking}
                  </div>
                </div>
                <div className="lg:col-span-6 overflow-hidden">
                  <div
                    className={cn(cls, "text-[var(--sam-text-primary)] truncate")}
                    style={{
                      fontSize: item.size,
                      fontWeight: item.weight,
                      letterSpacing: item.tracking,
                      lineHeight: item.lineHeight,
                    }}
                  >
                    {item.sample}
                  </div>
                </div>
                <div className="lg:col-span-3 text-xs text-[var(--sam-text-secondary)]">
                  {item.usage}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Crisp 0.5x Motion Physics */}
      <section>
        <h2 className="sam-font-display text-base font-semibold tracking-[0.12em] uppercase text-[var(--sam-text-primary)] flex items-center gap-2 mb-4">
          <span className="w-2 h-2 rounded-[2px] bg-[var(--sam-accent)] inline-block" />
          04 // LOCKED 0.5× GPU MOTION SPECIFICATION
        </h2>

        <div className="overflow-x-auto rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)]">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--sam-border)] bg-[var(--sam-bg-header)] sam-font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--sam-text-secondary)]">
                <th className="py-2.5 px-4">LAYER</th>
                <th className="py-2.5 px-4">DURATION</th>
                <th className="py-2.5 px-4">PHYSICS</th>
                <th className="py-2.5 px-4">GPU PROPERTIES</th>
                <th className="py-2.5 px-4">APPLIED COMPONENTS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--sam-border-subtle)]">
              {MOTION_TIERS.map((m) => (
                <tr key={m.name}>
                  <td className="py-3 px-4 sam-font-display font-semibold uppercase tracking-[0.08em] text-[var(--sam-text-primary)] whitespace-nowrap">
                    {m.name}
                  </td>
                  <td className="py-3 px-4 sam-font-telemetry text-[var(--sam-accent-text)] whitespace-nowrap">
                    {m.duration}
                  </td>
                  <td className="py-3 px-4 sam-font-telemetry text-[var(--sam-text-primary)] whitespace-nowrap">
                    {m.physics}
                  </td>
                  <td className="py-3 px-4 sam-font-telemetry text-[var(--sam-text-secondary)] whitespace-nowrap">
                    {m.props}
                  </td>
                  <td className="py-3 px-4 text-[var(--sam-text-secondary)]">
                    {m.usage}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </StudioShell>
  );
}
