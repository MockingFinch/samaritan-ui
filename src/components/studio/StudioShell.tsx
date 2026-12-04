"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Moon, Search, Sun, Volume2, VolumeX, X } from "lucide-react";
import { useSamaritanConfig } from "@/design-system/context/ConfigProvider";
import { cn } from "@/design-system/lib/cn";
import { samaritanAudio } from "@/design-system/lib/sound";
import { SAMARITAN_TRANSITIONS } from "@/design-system/tokens/motion";
import type { ComponentSize } from "@/design-system/types";
import {
  CATALOG_CATEGORIES,
  COMPONENT_CATALOG,
} from "./component-catalog";

interface StudioShellProps {
  children: React.ReactNode;
}

const NAV_LINKS = [
  { href: "/", label: "Overview" },
  { href: "/components", label: "Components" },
  { href: "/templates", label: "Templates" },
  { href: "/foundations", label: "Foundations" },
];

const SIZES: ComponentSize[] = ["sm", "md", "lg"];

export function StudioShell({ children }: StudioShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    theme,
    toggleTheme,
    size,
    setSize,
    soundEnabled,
    toggleSound,
  } = useSamaritanConfig();

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        samaritanAudio.play("click");
        setPaletteOpen((o) => !o);
      } else if (e.key === "Escape" && paletteOpen) {
        setPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [paletteOpen]);

  useEffect(() => {
    if (paletteOpen) {
      setQuery("");
      setActiveIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [paletteOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMPONENT_CATALOG.slice(0, 12);
    return COMPONENT_CATALOG.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q)
    ).slice(0, 14);
  }, [query]);

  const jumpToComponent = (id: string, category: string) => {
    samaritanAudio.play("click");
    setPaletteOpen(false);
    router.push(`/components?category=${category}#${id}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--sam-bg-canvas)] text-[var(--sam-text-primary)] transition-colors duration-150">
      {/* Global Sticky Navigation Header */}
      <header className="sticky top-0 z-40 h-13 border-b border-[var(--sam-border)] bg-[var(--sam-bg-surface)]/95 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* Left Brand + Primary Routes */}
          <div className="flex items-center gap-5 min-w-0">
            <Link
              href="/"
              onClick={() => samaritanAudio.play("click")}
              className="flex items-center gap-2.5 shrink-0"
            >
              <svg
                width="14"
                height="12"
                viewBox="0 0 20 18"
                className="animate-sam-triangle-idle shrink-0"
                aria-hidden="true"
              >
                <polygon points="10,1 19,17 1,17" fill="var(--sam-accent)" />
              </svg>
              <span className="sam-font-display font-semibold tracking-[0.16em] text-sm text-[var(--sam-text-primary)]">
                SAMARITAN UI
              </span>
              <span className="hidden xl:inline rounded-[var(--sam-radius-xs)] px-1.5 py-0.5 border border-[var(--sam-accent-border)] bg-[var(--sam-accent-soft)] text-[var(--sam-accent-text)] sam-font-telemetry text-[10px] font-medium">
                {COMPONENT_CATALOG.length} MODULES
              </span>
            </Link>

            <nav
              aria-label="Primary documentation navigation"
              className="flex items-center gap-1 overflow-x-auto no-scrollbar"
            >
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => samaritanAudio.play("click")}
                    className={cn(
                      "relative px-2.5 py-1.5 rounded-[var(--sam-radius-sm)] sam-font-display text-xs font-semibold uppercase tracking-[0.09em] transition-colors whitespace-nowrap",
                      active
                        ? "text-[var(--sam-text-primary)] bg-[var(--sam-bg-control)]"
                        : "text-[var(--sam-text-secondary)] hover:text-[var(--sam-text-primary)] hover:bg-[var(--sam-bg-hover)]"
                    )}
                  >
                    {item.label}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-2 -bottom-[9px] h-[2px] bg-[var(--sam-accent)]"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Global Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Command Search Button */}
            <button
              type="button"
              onClick={() => {
                samaritanAudio.play("click");
                setPaletteOpen(true);
              }}
              className="h-7 px-2.5 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-input)] hover:border-[var(--sam-border-control-hover)] text-[var(--sam-text-secondary)] hover:text-[var(--sam-text-primary)] flex items-center gap-2 text-xs transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden md:inline text-[11px]">Search components...</span>
              <kbd className="hidden sm:inline rounded-[3px] border border-[var(--sam-border)] bg-[var(--sam-bg-control)] px-1 py-0.2 sam-font-telemetry text-[9px] text-[var(--sam-text-secondary)]">
                ⌘K
              </kbd>
            </button>

            {/* Global Density */}
            <div
              className="hidden lg:flex items-center overflow-hidden rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)]"
              role="group"
              aria-label="Global component density"
            >
              <span className="px-2 sam-font-telemetry text-[9px] tracking-[0.12em] uppercase text-[var(--sam-text-secondary)] border-r border-[var(--sam-border)]">
                SIZE
              </span>
              {SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    samaritanAudio.play("click");
                    setSize(s);
                  }}
                  className={cn(
                    "px-2 h-7 sam-font-telemetry text-[10px] uppercase tracking-[0.08em] transition-colors cursor-pointer",
                    size === s
                      ? "bg-[var(--sam-text-primary)] text-[var(--sam-text-inverse)] font-semibold"
                      : "text-[var(--sam-text-secondary)] hover:text-[var(--sam-text-primary)] hover:bg-[var(--sam-bg-hover)]"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Dual Polarity Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Clinical Light and Obsidian Dark theme"
              className="h-7 px-2.5 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] hover:border-[var(--sam-border-control-hover)] text-[var(--sam-text-primary)] flex items-center gap-1.5 sam-font-telemetry text-[10px] tracking-[0.12em] uppercase transition-colors cursor-pointer"
            >
              {theme === "clinical" ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[var(--sam-accent-text)]" />
                  <span className="hidden sm:inline">CLINICAL</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[var(--sam-accent-text)]" />
                  <span className="hidden sm:inline">OBSIDIAN</span>
                </>
              )}
            </button>

            {/* Acoustic Feedback Toggle */}
            <button
              type="button"
              onClick={toggleSound}
              aria-label="Toggle subtle UI click audio"
              title="Toggle optional Web Audio UI clicks"
              className={cn(
                "h-7 px-2 rounded-[var(--sam-radius-sm)] border flex items-center gap-1.5 sam-font-telemetry text-[10px] tracking-[0.1em] uppercase transition-colors cursor-pointer",
                soundEnabled
                  ? "border-[var(--sam-accent)] bg-[var(--sam-accent)] text-white"
                  : "border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-secondary)] hover:border-[var(--sam-border-control-hover)] hover:text-[var(--sam-text-primary)]"
              )}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>

      {/* Command Palette (Cmd+K) */}
      <AnimatePresence>
        {paletteOpen && (
          <div
            key="sam-cmd-palette"
            className="fixed inset-0 z-[80] flex items-start justify-center pt-16 sm:pt-24 px-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: SAMARITAN_TRANSITIONS.surface }}
              exit={{ opacity: 0, transition: SAMARITAN_TRANSITIONS.exitSurface }}
              onClick={() => setPaletteOpen(false)}
              className="fixed inset-0 bg-[var(--sam-bg-overlay)] backdrop-blur-[2px]"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Quick component search"
              initial={{ opacity: 0, scale: 0.96, y: -8 }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
                transition: SAMARITAN_TRANSITIONS.surface,
              }}
              exit={{
                opacity: 0,
                scale: 0.95,
                y: -8,
                transition: SAMARITAN_TRANSITIONS.exitSurface,
              }}
              className="relative z-10 w-full max-w-xl overflow-hidden rounded-[var(--sam-radius-lg)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] shadow-[var(--sam-shadow-lg)] will-change-transform"
            >
              <div className="h-[2px] w-full bg-[var(--sam-accent)]" />
              <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--sam-border)]">
                <Search className="w-4 h-4 text-[var(--sam-accent-text)] shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIdx(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setActiveIdx((i) => Math.min(results.length - 1, i + 1));
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setActiveIdx((i) => Math.max(0, i - 1));
                    } else if (e.key === "Enter" && results[activeIdx]) {
                      e.preventDefault();
                      jumpToComponent(
                        results[activeIdx].id,
                        results[activeIdx].category
                      );
                    }
                  }}
                  placeholder="Jump to any component (e.g. Table, DatePicker, Modal, Form)..."
                  className="flex-1 bg-transparent text-sm text-[var(--sam-text-primary)] placeholder:text-[var(--sam-text-tertiary)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setPaletteOpen(false)}
                  aria-label="Close search"
                  className="rounded-[var(--sam-radius-xs)] p-1 text-[var(--sam-text-tertiary)] hover:text-[var(--sam-text-primary)] hover:bg-[var(--sam-bg-hover)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto p-1.5 space-y-0.5">
                {results.length === 0 ? (
                  <div className="py-10 text-center text-xs text-[var(--sam-text-tertiary)] sam-font-telemetry uppercase">
                    No matching components for &ldquo;{query}&rdquo;
                  </div>
                ) : (
                  results.map((item, idx) => {
                    const cat = CATALOG_CATEGORIES.find(
                      (c) => c.id === item.category
                    );
                    const active = idx === activeIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => jumpToComponent(item.id, item.category)}
                        className={cn(
                          "w-full text-left flex items-center justify-between gap-3 px-3 py-2 rounded-[var(--sam-radius-xs)] transition-colors cursor-pointer",
                          active
                            ? "bg-[var(--sam-bg-hover)] text-[var(--sam-text-primary)]"
                            : "text-[var(--sam-text-secondary)]"
                        )}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="sam-font-display text-xs font-semibold uppercase tracking-[0.08em] text-[var(--sam-text-primary)]">
                              {item.name}
                            </span>
                            <span className="rounded-[var(--sam-radius-xs)] px-1.5 py-0.5 bg-[var(--sam-bg-control)] border border-[var(--sam-border)] sam-font-telemetry text-[9px] uppercase text-[var(--sam-text-tertiary)]">
                              {cat?.label}
                            </span>
                          </div>
                          <div className="text-[11px] text-[var(--sam-text-tertiary)] truncate mt-0.5">
                            {item.summary}
                          </div>
                        </div>
                        <ArrowRight
                          className={cn(
                            "w-3.5 h-3.5 shrink-0 transition-opacity",
                            active
                              ? "opacity-100 text-[var(--sam-accent-text)]"
                              : "opacity-0"
                          )}
                        />
                      </button>
                    );
                  })
                )}
              </div>

              <div className="px-4 py-2 border-t border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] flex items-center justify-between sam-font-telemetry text-[10px] text-[var(--sam-text-tertiary)]">
                <span>↑↓ NAVIGATE · ↵ OPEN · ESC CLOSE</span>
                <span>{COMPONENT_CATALOG.length} COMPONENTS INDEXED</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
