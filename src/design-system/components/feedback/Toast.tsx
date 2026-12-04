"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  X,
  XOctagon,
} from "lucide-react";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_EASING, SAMARITAN_SPRINGS } from "../../tokens/motion";

export type MessageType = "info" | "success" | "warning" | "error" | "loading";

export interface MessageConfig {
  id?: string;
  type?: MessageType;
  title?: React.ReactNode;
  content: React.ReactNode;
  duration?: number; // ms; 0 = persistent
}

interface ActiveMessage extends Required<Pick<MessageConfig, "id" | "type" | "content" | "duration">> {
  title?: React.ReactNode;
}

type StoreListener = (items: ActiveMessage[]) => void;

class SamaritanMessageStore {
  private items: ActiveMessage[] = [];
  private listeners = new Set<StoreListener>();
  private seq = 0;

  subscribe(listener: StoreListener): () => void {
    this.listeners.add(listener);
    listener(this.items);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    const snapshot = [...this.items];
    this.listeners.forEach((fn) => fn(snapshot));
  }

  open(config: MessageConfig): string {
    const id = config.id ?? `sam-msg-${++this.seq}`;
    const type = config.type ?? "info";
    const duration =
      config.duration !== undefined
        ? config.duration
        : type === "loading"
          ? 0
          : 3600;

    if (type === "error") samaritanAudio.play("alert");
    else if (type === "success") samaritanAudio.play("lock");
    else samaritanAudio.play("click");

    const next: ActiveMessage = {
      id,
      type,
      title: config.title,
      content: config.content,
      duration,
    };

    const existingIdx = this.items.findIndex((i) => i.id === id);
    if (existingIdx >= 0) {
      this.items[existingIdx] = next;
    } else {
      this.items = [...this.items.slice(-4), next];
    }
    this.emit();
    return id;
  }

  dismiss(id: string) {
    this.items = this.items.filter((i) => i.id !== id);
    this.emit();
  }

  clear() {
    this.items = [];
    this.emit();
  }
}

const messageStore = new SamaritanMessageStore();

function normalize(
  contentOrConfig: React.ReactNode | MessageConfig,
  type: MessageType,
  duration?: number
): MessageConfig {
  if (
    typeof contentOrConfig === "object" &&
    contentOrConfig !== null &&
    !React.isValidElement(contentOrConfig) &&
    "content" in contentOrConfig
  ) {
    return { ...contentOrConfig, type };
  }
  return { content: contentOrConfig as React.ReactNode, type, duration };
}

/** Imperative global Message / Toast API matching Ant Design ergonomics */
export const message = {
  open: (config: MessageConfig) => messageStore.open(config),
  info: (c: React.ReactNode | MessageConfig, duration?: number) =>
    messageStore.open(normalize(c, "info", duration)),
  success: (c: React.ReactNode | MessageConfig, duration?: number) =>
    messageStore.open(normalize(c, "success", duration)),
  warning: (c: React.ReactNode | MessageConfig, duration?: number) =>
    messageStore.open(normalize(c, "warning", duration)),
  error: (c: React.ReactNode | MessageConfig, duration?: number) =>
    messageStore.open(normalize(c, "error", duration)),
  loading: (c: React.ReactNode | MessageConfig, duration?: number) =>
    messageStore.open(normalize(c, "loading", duration)),
  dismiss: (id: string) => messageStore.dismiss(id),
  destroy: () => messageStore.clear(),
};

const TYPE_META: Record<
  MessageType,
  { accent: string; Icon: typeof Info; label: string }
> = {
  info: { accent: "var(--sam-text-primary)", Icon: Info, label: "NOTICE" },
  success: { accent: "var(--sam-success)", Icon: CheckCircle2, label: "VERIFIED" },
  warning: { accent: "var(--sam-warning)", Icon: AlertTriangle, label: "CAUTION" },
  error: { accent: "var(--sam-error)", Icon: XOctagon, label: "CRITICAL" },
  loading: { accent: "var(--sam-accent)", Icon: Loader2, label: "EXECUTING" },
};

function ToastItem({ item }: { item: ActiveMessage }) {
  const [paused, setPaused] = useState(false);
  const meta = TYPE_META[item.type];
  const Icon = meta.Icon;

  useEffect(() => {
    if (item.duration <= 0 || paused) return;
    const timer = window.setTimeout(() => {
      messageStore.dismiss(item.id);
    }, item.duration);
    return () => window.clearTimeout(timer);
  }, [item.id, item.duration, paused]);

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: -16, scale: 0.94 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
          layout: SAMARITAN_SPRINGS.surface,
          duration: 0.19,
          ease: SAMARITAN_EASING.fluid,
        },
      }}
      exit={{
        opacity: 0,
        y: -14,
        scale: 0.94,
        transition: { duration: 0.18, ease: SAMARITAN_EASING.exit },
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      role="status"
      className={cn(
        "pointer-events-auto relative w-full max-w-md overflow-hidden rounded-[var(--sam-radius-md)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] text-[var(--sam-text-primary)] shadow-[var(--sam-shadow-md)] will-change-transform"
      )}
    >
      {/* Left accent rail */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: meta.accent }}
        className="absolute left-0 top-0 bottom-0 w-[3px]"
      />

      <div className="flex items-start gap-3 pl-4 pr-3 py-3">
        <span
          style={{ color: meta.accent }}
          className="shrink-0 mt-0.5"
        >
          <Icon
            className={cn(
              "w-4 h-4",
              item.type === "loading" && "animate-sam-spin"
            )}
          />
        </span>

        <div className="flex-1 min-w-0">
          {item.title && (
            <div className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.11em] text-[var(--sam-text-primary)] mb-0.5">
              {item.title}
            </div>
          )}
          <div className="text-[13px] text-[var(--sam-text-primary)] leading-snug">
            {item.content}
          </div>
        </div>

        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={() => messageStore.dismiss(item.id)}
          className="shrink-0 rounded-[var(--sam-radius-xs)] p-1 text-[var(--sam-text-tertiary)] hover:text-[var(--sam-text-primary)] hover:bg-[var(--sam-bg-hover)] transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* GPU scaleX auto-draining timer bar */}
      {item.duration > 0 && !paused && (
        <motion.div
          aria-hidden="true"
          key={`${item.id}-bar`}
          initial={{ scaleX: 1 }}
          animate={{ scaleX: 0 }}
          transition={{ duration: item.duration / 1000, ease: "linear" }}
          style={{
            transformOrigin: "left",
            backgroundColor: meta.accent,
          }}
          className="h-[2px] w-full opacity-75 will-change-transform"
        />
      )}
    </motion.div>
  );
}

/** Portal host mounted automatically by ConfigProvider */
export function MessageViewport() {
  const [mounted, setMounted] = useState(false);
  const [items, setItems] = useState<ActiveMessage[]>([]);

  useEffect(() => {
    setMounted(true);
    return messageStore.subscribe(setItems);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-16 inset-x-0 z-[70] flex flex-col items-center gap-2 px-4"
    >
      <AnimatePresence mode="popLayout">
        {items.map((item) => (
          <ToastItem key={item.id} item={item} />
        ))}
      </AnimatePresence>
    </div>,
    document.body
  );
}
