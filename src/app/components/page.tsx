"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { StudioShell } from "@/components/studio/StudioShell";
import {
  CATALOG_CATEGORIES,
  COMPONENT_CATALOG,
  type CatalogCategoryId,
} from "@/components/studio/component-catalog";
import {
  GeneralDemos,
  LayoutDemos,
  NavigationDemos,
} from "@/components/studio/demos/GeneralLayoutNavDemos";
import { DataEntryDemos } from "@/components/studio/demos/DataEntryDemos";
import { DataDisplayDemos } from "@/components/studio/demos/DataDisplayDemos";
import {
  FeedbackDemos,
  MotionDemos,
} from "@/components/studio/demos/FeedbackDemos";
import { Button, Empty, Input, Skeleton, Tag } from "@/design-system";
import { cn } from "@/design-system/lib/cn";
import { samaritanAudio } from "@/design-system/lib/sound";

type FilterCategory = "all" | CatalogCategoryId;

function isValidCategory(value: string | null): value is CatalogCategoryId {
  return CATALOG_CATEGORIES.some((c) => c.id === value);
}

function ComponentsCatalogView() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const paramCat = searchParams.get("category");
  const initialCategory: FilterCategory = isValidCategory(paramCat)
    ? paramCat
    : "all";

  const [category, setCategory] = useState<FilterCategory>(initialCategory);
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (isValidCategory(paramCat)) {
      setCategory(paramCat);
    } else if (paramCat === null) {
      setCategory("all");
    }
  }, [paramCat]);

  // Support hash navigation from Cmd+K Command Palette or external deep links
  useEffect(() => {
    const scrollToHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;
      setActiveId(hash);
      window.setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 60);
    };

    scrollToHash();
    window.addEventListener("hashchange", scrollToHash);
    return () => window.removeEventListener("hashchange", scrollToHash);
  }, [category]);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMPONENT_CATALOG.filter((entry) => {
      const matchCat = category === "all" || entry.category === category;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.id.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const visibleIds = useMemo(
    () => new Set(filteredEntries.map((e) => e.id)),
    [filteredEntries]
  );

  const countByCategory = useMemo(() => {
    const map: Record<CatalogCategoryId, number> = {
      general: 0,
      layout: 0,
      navigation: 0,
      "data-entry": 0,
      "data-display": 0,
      feedback: 0,
      motion: 0,
    };
    for (const item of COMPONENT_CATALOG) {
      map[item.category] += 1;
    }
    return map;
  }, []);

  const handleCategoryChange = (next: FilterCategory) => {
    samaritanAudio.play("click");
    setCategory(next);
    if (next === "all") {
      router.replace("/components", { scroll: false });
    } else {
      router.replace(`/components?category=${next}`, { scroll: false });
    }
  };

  const jumpToSpecimen = (id: string, entryCategory: CatalogCategoryId) => {
    samaritanAudio.play("click");
    setActiveId(id);
    if (category !== "all" && category !== entryCategory) {
      setCategory("all");
      router.replace(`/components#${id}`, { scroll: false });
    }
    if (query) {
      setQuery("");
    }
    window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 40);
  };

  const renderCategoryDemos = (catId: CatalogCategoryId) => {
    switch (catId) {
      case "general":
        return <GeneralDemos visibleIds={visibleIds} />;
      case "layout":
        return <LayoutDemos visibleIds={visibleIds} />;
      case "navigation":
        return <NavigationDemos visibleIds={visibleIds} />;
      case "data-entry":
        return <DataEntryDemos visibleIds={visibleIds} />;
      case "data-display":
        return <DataDisplayDemos visibleIds={visibleIds} />;
      case "feedback":
        return <FeedbackDemos visibleIds={visibleIds} />;
      case "motion":
        return <MotionDemos visibleIds={visibleIds} />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <section className="rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] p-5 sm:p-6 shadow-[var(--sam-shadow-sm)] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="rounded-[var(--sam-radius-xs)] px-1.5 py-0.5 bg-[var(--sam-accent)] text-white sam-font-telemetry text-[10px] font-semibold tracking-[0.12em]">
                COMPONENT CATALOG
              </span>
              <span className="sam-font-telemetry text-[11px] uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]">
                {COMPONENT_CATALOG.length} MODULES · 7 CATEGORIES · LIVE TSX
              </span>
            </div>
            <h1 className="sam-font-display text-2xl sm:text-3xl font-semibold uppercase tracking-[0.06em] text-[var(--sam-text-primary)]">
              Interactive Component Library
            </h1>
            <p className="text-sm text-[var(--sam-text-secondary)] max-w-2xl">
              Every module is live, interactive, keyboard accessible, and verified across Clinical Light and Obsidian Dark polarities with locked 6px concentric corners and 0.5× GPU motion.
            </p>
          </div>

          <div className="w-full sm:w-72">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter components (e.g. Table, Form)..."
              prefix={<Search className="w-3.5 h-3.5" />}
              allowClear
              onClear={() => setQuery("")}
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--sam-border-subtle)]">
          <span className="inline-flex items-center gap-1 mr-1 sam-font-telemetry text-[10px] uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]">
            <SlidersHorizontal className="w-3 h-3" />
            FILTER:
          </span>
          <button
            type="button"
            onClick={() => handleCategoryChange("all")}
            className={cn(
              "px-2.5 h-7 rounded-[var(--sam-radius-sm)] border sam-font-telemetry text-[11px] uppercase tracking-[0.06em] transition-colors cursor-pointer",
              category === "all"
                ? "border-[var(--sam-accent)] bg-[var(--sam-accent)] text-white font-semibold"
                : "border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-secondary)] hover:text-[var(--sam-text-primary)] hover:border-[var(--sam-border-control-hover)]"
            )}
          >
            All ({COMPONENT_CATALOG.length})
          </button>

          {CATALOG_CATEGORIES.map((cat) => {
            const selected = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={cn(
                  "px-2.5 h-7 rounded-[var(--sam-radius-sm)] border sam-font-telemetry text-[11px] uppercase tracking-[0.06em] transition-colors cursor-pointer",
                  selected
                    ? "border-[var(--sam-text-primary)] bg-[var(--sam-text-primary)] text-[var(--sam-text-inverse)] font-semibold"
                    : "border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-secondary)] hover:text-[var(--sam-text-primary)] hover:border-[var(--sam-border-control-hover)]"
                )}
              >
                {cat.label} ({countByCategory[cat.id]})
              </button>
            );
          })}

          {(category !== "all" || query) && (
            <Button
              size="sm"
              variant="ghost"
              icon={<X className="w-3 h-3" />}
              onClick={() => {
                setQuery("");
                handleCategoryChange("all");
              }}
            >
              Reset
            </Button>
          )}
        </div>
      </section>

      {/* Main Split Grid: Sticky Left Index + Specimens */}
      <div className="grid grid-cols-1 lg:grid-cols-[236px_minmax(0,1fr)] gap-6 items-start">
        <aside
          aria-label="Component index"
          className="hidden lg:block sticky top-18 max-h-[calc(100vh-5.5rem)] overflow-y-auto rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] shadow-[var(--sam-shadow-sm)]"
        >
          <div className="px-3.5 py-2.5 bg-[var(--sam-bg-header)] border-b border-[var(--sam-border)] flex items-center justify-between">
            <span className="sam-font-telemetry text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--sam-text-secondary)]">
              INDEX // {filteredEntries.length} SHOWN
            </span>
          </div>

          <div className="p-2 space-y-3">
            {CATALOG_CATEGORIES.map((cat) => {
              const items = COMPONENT_CATALOG.filter((e) => e.category === cat.id);
              return (
                <div key={cat.id} className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleCategoryChange(category === cat.id ? "all" : cat.id)
                    }
                    className="w-full px-2 py-1 flex items-center justify-between text-left sam-font-telemetry text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)] hover:text-[var(--sam-text-primary)] cursor-pointer"
                  >
                    <span>
                      {cat.code} · {cat.label}
                    </span>
                    <span>{items.length}</span>
                  </button>

                  {items.map((item) => {
                    const isVisible = visibleIds.has(item.id);
                    const isActive = activeId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => jumpToSpecimen(item.id, item.category)}
                        className={cn(
                          "w-full text-left px-2.5 py-1.5 rounded-[var(--sam-radius-xs)] text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer",
                          isActive
                            ? "bg-[var(--sam-accent-soft)] text-[var(--sam-accent-text)] font-medium"
                            : isVisible
                              ? "text-[var(--sam-text-secondary)] hover:text-[var(--sam-text-primary)] hover:bg-[var(--sam-bg-hover)]"
                              : "text-[var(--sam-text-tertiary)]/55 hover:text-[var(--sam-text-secondary)]"
                        )}
                      >
                        <span className="truncate">{item.name}</span>
                        {isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--sam-accent)] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Specimen Stream */}
        <div className="min-w-0 space-y-10">
          {filteredEntries.length === 0 ? (
            <Empty
              bordered
              description={`No components match "${query}"`}
            >
              <Button
                variant="primary"
                onClick={() => {
                  setQuery("");
                  handleCategoryChange("all");
                }}
              >
                Show All {COMPONENT_CATALOG.length} Components
              </Button>
            </Empty>
          ) : (
            CATALOG_CATEGORIES.map((cat) => {
              const catEntries = filteredEntries.filter(
                (e) => e.category === cat.id
              );
              if (catEntries.length === 0) return null;

              return (
                <div key={cat.id} className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[var(--sam-border-strong)]">
                    <div className="flex items-baseline gap-3">
                      <span className="sam-font-telemetry text-xs font-semibold text-[var(--sam-accent-text)]">
                        {cat.code} //
                      </span>
                      <h2 className="sam-font-display text-lg font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-primary)]">
                        {cat.label}
                      </h2>
                      <span className="hidden sm:inline text-xs text-[var(--sam-text-secondary)]">
                        — {cat.description}
                      </span>
                    </div>
                    <Tag color="alloy">
                      {catEntries.length}{" "}
                      {catEntries.length === 1 ? "MODULE" : "MODULES"}
                    </Tag>
                  </div>

                  {renderCategoryDemos(cat.id)}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default function ComponentsPage() {
  return (
    <StudioShell>
      <Suspense
        fallback={
          <div className="space-y-6">
            <Skeleton active rows={3} />
            <Skeleton active rows={6} />
          </div>
        }
      >
        <ComponentsCatalogView />
      </Suspense>
    </StudioShell>
  );
}
