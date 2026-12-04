"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, X, XOctagon } from "lucide-react";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_EASING, SAMARITAN_SPRINGS } from "../../tokens/motion";
import type { SemanticStatus } from "../../types";

export type NotificationPlacement =
  | "topRight"
  | "topLeft"
  | "bottomRight"
  | "bottomLeft";

export interface NotificationConfig {
  id?: string;
  type?: SemanticStatus;
  title: React.ReactNode;
  description?: React.ReactNode;
  code?: string;
  action?: React.ReactNode;
  placement?: NotificationPlacement;
  duration?: number; // ms; 0 = persistent
}

interface ActiveNotification extends NotificationConfig {
  id: string;
  type: SemanticStatus;
  placement: NotificationPlacement;
  duration: number;
}

type Listener = (items: ActiveNotification[]) => void;

class SamaritanNotificationStore {
  private items: ActiveNotification[] = [];
  private listeners = new Set<Listener>();
  private seq = 0;

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    fn(this.items);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    const snap = [...this.items];
    this.listeners.forEach((fn) => fn(snap));
  }

  open(cfg: NotificationConfig): string {
    const id = cfg.id ?? `sam-notif-${++this.seq}`;
    const type = cfg.type ?? "info";
    const placement = cfg.placement ?? "topRight";
    const duration = cfg.duration ?? 4500;

    if (type === "error") samaritanAudio.play("alert");
    else if (type === "success") samaritanAudio.play("lock");
    else samaritanAudio.play("aperture");

    const entry: ActiveNotification = {
      ...cfg,
      id,
      type,
      placement,
      duration,
    };

    const idx = this.items.findIndex((x) => x.id === id);
    if (idx >= 0) {
      this.items[idx] = entry;
    } else {
      this.items = [...this.items.slice(-4), entry];
    }
    this.emit();
    return id;
  }

  dismiss(id: string) {
    this.items = this.items.filter((x) => x.id !== id);
    this.emit();
  }

  clear() {
    this.items = [];
    this.emit();
  }
}

const notificationStore = new SamaritanNotificationStore();

export const notification = {
  open: (cfg: NotificationConfig) => notificationStore.open(cfg),
  info: (cfg: Omit<NotificationConfig, "type">) =>
    notificationStore.open({ ...cfg, type: "info" }),
  success: (cfg: Omit<NotificationConfig, "type">) =>
    notificationStore.open({ ...cfg, type: "success" }),
  warning: (cfg: Omit<NotificationConfig, "type">) =>
    notificationStore.open({ ...cfg, type: "warning" }),
  error: (cfg: Omit<NotificationConfig, "type">) =>
    notificationStore.open({ ...cfg, type: "error" }),
  dismiss: (id: string) => notificationStore.dismiss(id),
  destroy: () => notificationStore.clear(),
};

const TYPE_META: Record<SemanticStatus, { accent: string; Icon: typeof Info }> = {
  info: { accent: "var(--sam-info)", Icon: Info },
  success: { accent: "var(--sam-success)", Icon: CheckCircle2 },
  warning: { accent: "var(--sam-warning)", Icon: AlertTriangle },
  error: { accent: "var(--sam-error)", Icon: XOctagon },
};

const PLACEMENT_CLASS: Record<NotificationPlacement, string> = {
  topRight: "top-16 right-4 items-end flex-col",
  topLeft: "top-16 left-4 items-start flex-col",
  bottomRight: "bottom-5 right-4 items-end flex-col-reverse",
  bottomLeft: "bottom-5 left-4 items-start flex-col-reverse",
};

function NotificationCard({ item }: { item: ActiveNotification }) {
  const [paused, setPaused] = useState(false);
  const { accent, Icon } = TYPE_META[item.type];
  const fromLeft = item.placement.includes("Left");
  const fromTop = item.placement.includes("top");

  useEffect(() => {
    if (item.duration <= 0 || paused) return;
    const t = window.setTimeout(() => {
      notificationStore.dismiss(item.id);
    }, item.duration);
    return () => window.clearTimeout(t);
  }, [item.id, item.duration, paused]);

  return (
    <motion.div
      layout="position"
      role="status"
      initial={{
        opacity: 0,
        x: fromLeft ? -48 : 48,
        y: fromTop ? -6 : 6,
        scale: 0.94,
      }}
      animate={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        transition: {
          layout: SAMARITAN_SPRINGS.surface,
          duration: 0.22,
          ease: SAMARITAN_EASING.fluid,
        },
      }}
      exit={{
        opacity: 0,
        x: fromLeft ? -44 : 44,
        y: fromTop ? -4 : 4,
        scale: 0.94,
        transition: {
          duration: 0.2,
          ease: SAMARITAN_EASING.exit,
        },
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="pointer-events-auto relative w-[min(380px,calc(100vw-2rem))] overflow-hidden rounded-[var(--sam-radius-md)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] text-[var(--sam-text-primary)] shadow-[var(--sam-shadow-lg)] will-change-transform"
    >
      {/* Top Precision Accent Beam */}
      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        animate={{
          scaleX: 1,
          transition: { duration: 0.24, ease: SAMARITAN_EASING.fluid },
        }}
        exit={{
          scaleX: 0,
          transition: { duration: 0.16, ease: SAMARITAN_EASING.exit },
        }}
        style={{ transformOrigin: fromLeft ? "left" : "right", backgroundColor: accent }}
        className="h-[2px] w-full will-change-transform"
      />
      {/* Top Alloy Strip */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2 bg-[var(--sam-bg-header)] border-b border-[var(--sam-border)]">
        <div className="flex items-center gap-2 min-w-0">
          <span style={{ color: accent }} className="shrink-0">
            <Icon className="w-3.5 h-3.5" />
          </span>
          <span className="sam-font-display text-xs font-semibold uppercase tracking-[0.09em] truncate">
            {item.title}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {item.code && (
            <span className="rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-surface)] px-1.5 py-0.5 sam-font-telemetry text-[9px] uppercase text-[var(--sam-text-secondary)]">
              {item.code}
            </span>
          )}
          <button
            type="button"
            aria-label="Close notification"
            onClick={() => notificationStore.dismiss(item.id)}
            className="rounded-[var(--sam-radius-xs)] p-0.5 text-[var(--sam-text-tertiary)] hover:text-[var(--sam-text-primary)] hover:bg-[var(--sam-bg-hover)] transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Body */}
      {(item.description || item.action) && (
        <div className="px-3.5 py-3 space-y-2.5">
          {item.description && (
            <div className="text-xs text-[var(--sam-text-secondary)] leading-relaxed">
              {item.description}
            </div>
          )}
          {item.action && <div className="flex justify-end">{item.action}</div>}
        </div>
      )}

      {/* GPU scaleX drain line */}
      {item.duration > 0 && !paused && (
        <motion.div
          aria-hidden="true"
          key={`${item.id}-drain`}
          initial={{ scaleX: 1 }}
          animate={{ scaleX: 0 }}
          transition={{ duration: item.duration / 1000, ease: "linear" }}
          style={{ transformOrigin: "left", backgroundColor: accent }}
          className="h-[2px] w-full opacity-80 will-change-transform"
        />
      )}
    </motion.div>
  );
}

export function NotificationViewport() {
  const [mounted, setMounted] = useState(false);
  const [items, setItems] = useState<ActiveNotification[]>([]);

  useEffect(() => {
    setMounted(true);
    return notificationStore.subscribe(setItems);
  }, []);

  if (!mounted) return null;

  const placements: NotificationPlacement[] = [
    "topRight",
    "topLeft",
    "bottomRight",
    "bottomLeft",
  ];

  return createPortal(
    <>
      {placements.map((pos) => {
        const group = items.filter((i) => i.placement === pos);
        return (
          <div
            key={pos}
            aria-live="polite"
            className={cn(
              "pointer-events-none fixed z-[75] flex gap-2.5",
              PLACEMENT_CLASS[pos]
            )}
          >
            <AnimatePresence mode="popLayout">
              {group.map((item) => (
                <NotificationCard key={item.id} item={item} />
              ))}
            </AnimatePresence>
          </div>
        );
      })}
    </>,
    document.body
  );
}
