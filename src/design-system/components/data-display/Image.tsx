"use client";

import React, {
  useCallback,
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ImageOff,
  RefreshCw,
  RotateCcw,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import {
  SAMARITAN_EASING,
  SAMARITAN_SPRINGS,
  SAMARITAN_TRANSITIONS,
} from "../../tokens/motion";

export interface ImageProps {
  src?: string;
  alt?: string;
  width?: number | string;
  height?: number | string;
  preview?: boolean;
  fallback?: string;
  placeholder?: ReactNode;
  objectFit?: "cover" | "contain" | "fill" | "none";
  className?: string;
  imgClassName?: string;
  style?: CSSProperties;
}

const MIN_SCALE = 0.5;
const MAX_SCALE = 3;
const SCALE_STEP = 0.25;

export function Image({
  src,
  alt = "",
  width,
  height,
  preview = true,
  fallback,
  placeholder,
  objectFit = "cover",
  className,
  imgClassName,
  style,
}: ImageProps) {
  const [mounted, setMounted] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [fallbackFailed, setFallbackFailed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setLoadFailed(false);
    setFallbackFailed(false);
  }, [src, fallback]);

  const effectiveSrc = loadFailed ? fallback : src;
  const isBroken = !effectiveSrc || (loadFailed && (!fallback || fallbackFailed));
  const canPreview = preview && !isBroken;

  const resetTransform = useCallback(() => {
    setScale(1);
    setRotation(0);
  }, []);

  const openLightbox = () => {
    if (!canPreview) return;
    samaritanAudio.play("aperture");
    resetTransform();
    setLightboxOpen(true);
  };

  const closeLightbox = useCallback(() => {
    samaritanAudio.play("click");
    setLightboxOpen(false);
  }, []);

  const zoomIn = useCallback(() => {
    samaritanAudio.play("click");
    setScale((prev) => Math.min(MAX_SCALE, Math.round((prev + SCALE_STEP) * 100) / 100));
  }, []);

  const zoomOut = useCallback(() => {
    samaritanAudio.play("click");
    setScale((prev) => Math.max(MIN_SCALE, Math.round((prev - SCALE_STEP) * 100) / 100));
  }, []);

  const rotateCw = useCallback(() => {
    samaritanAudio.play("click");
    setRotation((prev) => prev + 90);
  }, []);

  const rotateCcw = useCallback(() => {
    samaritanAudio.play("click");
    setRotation((prev) => prev - 90);
  }, []);

  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        zoomIn();
      } else if (e.key === "-") {
        e.preventDefault();
        zoomOut();
      } else if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        rotateCw();
      } else if (e.key === "0") {
        e.preventDefault();
        resetTransform();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxOpen, closeLightbox, zoomIn, zoomOut, rotateCw, resetTransform]);

  const objectFitClass =
    objectFit === "contain"
      ? "object-contain"
      : objectFit === "fill"
        ? "object-fill"
        : objectFit === "none"
          ? "object-none"
          : "object-cover";

  return (
    <>
      <div
        style={{ width, height, ...style }}
        className={cn(
          "group relative inline-flex overflow-hidden rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)]",
          canPreview && "cursor-pointer",
          className
        )}
      >
        {isBroken ? (
          placeholder ?? (
            <div
              role="img"
              aria-label={alt || "Image unavailable"}
              className="flex h-full w-full min-h-[88px] min-w-[88px] flex-col items-center justify-center gap-1.5 p-3 text-[var(--sam-text-tertiary)] sam-hatch"
            >
              <ImageOff className="h-5 w-5" aria-hidden="true" />
              <span className="sam-font-telemetry text-[10px] uppercase tracking-[0.08em]">
                No Signal
              </span>
            </div>
          )
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={effectiveSrc}
            alt={alt}
            onError={() => {
              if (!loadFailed) {
                setLoadFailed(true);
              } else {
                setFallbackFailed(true);
              }
            }}
            className={cn("block h-full w-full", objectFitClass, imgClassName)}
          />
        )}

        {canPreview && (
          <button
            type="button"
            aria-label={alt ? `Preview image: ${alt}` : "Preview image"}
            onClick={openLightbox}
            className="absolute inset-0 flex cursor-pointer items-center justify-center gap-1.5 bg-[var(--sam-bg-overlay)] text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--sam-border-focus)]"
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
            <span className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.11em]">
              Inspect
            </span>
          </button>
        )}
      </div>

      {/* Portal Full-Screen Lightbox */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {lightboxOpen && effectiveSrc && (
              <div
                key="sam-image-lightbox"
                role="dialog"
                aria-modal="true"
                aria-label={alt || "Image preview"}
                className="fixed inset-0 z-50 flex flex-col items-center justify-between p-4 sm:p-6"
              >
                {/* Scrim */}
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: SAMARITAN_TRANSITIONS.surface }}
                  exit={{ opacity: 0, transition: SAMARITAN_TRANSITIONS.exitSurface }}
                  onClick={closeLightbox}
                  className="fixed inset-0 bg-[var(--sam-bg-overlay)] backdrop-blur-sm"
                />

                {/* Top Header Bar */}
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0, transition: SAMARITAN_TRANSITIONS.surface }}
                  exit={{ opacity: 0, y: -10, transition: SAMARITAN_TRANSITIONS.exitSurface }}
                  className="relative z-10 flex w-full max-w-4xl items-center justify-between gap-4 rounded-[var(--sam-radius-lg)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] px-4 py-2.5 text-[var(--sam-text-primary)] shadow-[var(--sam-shadow-lg)]"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <svg
                      width="8"
                      height="7"
                      viewBox="0 0 10 9"
                      aria-hidden="true"
                      className="shrink-0"
                    >
                      <polygon points="5,0 10,9 0,9" fill="var(--sam-accent)" />
                    </svg>
                    <span className="truncate sam-font-display text-xs font-semibold uppercase tracking-[0.1em]">
                      {alt || "Optical Asset Preview"}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label="Close preview"
                    onClick={closeLightbox}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-secondary)] transition-colors hover:border-[var(--sam-accent-text)] hover:text-[var(--sam-accent-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </motion.div>

                {/* Central Image Stage */}
                <div
                  onClick={closeLightbox}
                  className="relative z-10 flex flex-1 w-full items-center justify-center overflow-hidden py-6"
                >
                  <motion.div
                    onClick={(e) => e.stopPropagation()}
                    initial={{ opacity: 0, scale: 0.93 }}
                    animate={{ opacity: 1, scale: 1, transition: SAMARITAN_TRANSITIONS.surface }}
                    exit={{ opacity: 0, scale: 0.93, transition: SAMARITAN_TRANSITIONS.exitSurface }}
                    className="flex items-center justify-center"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <motion.img
                      src={effectiveSrc}
                      alt={alt}
                      animate={{ scale, rotate: rotation }}
                      transition={SAMARITAN_SPRINGS.surface}
                      className="max-h-[72vh] max-w-[88vw] select-none rounded-[var(--sam-radius-lg)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-surface)] object-contain shadow-[var(--sam-shadow-lg)] will-change-transform"
                    />
                  </motion.div>
                </div>

                {/* Bottom Precision Control Dock */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0, transition: SAMARITAN_TRANSITIONS.surface }}
                  exit={{ opacity: 0, y: 12, transition: SAMARITAN_TRANSITIONS.exitSurface }}
                  className="relative z-10 flex items-center gap-1 rounded-[var(--sam-radius-lg)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-elevated)] p-1.5 text-[var(--sam-text-primary)] shadow-[var(--sam-shadow-lg)]"
                >
                  <button
                    type="button"
                    aria-label="Zoom out"
                    disabled={scale <= MIN_SCALE}
                    onClick={zoomOut}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--sam-radius-sm)] border border-transparent text-[var(--sam-text-secondary)] transition-colors hover:border-[var(--sam-border-control)] hover:bg-[var(--sam-bg-control)] hover:text-[var(--sam-text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>

                  <span className="min-w-[48px] text-center sam-font-telemetry text-[11px] font-medium text-[var(--sam-text-primary)]">
                    {Math.round(scale * 100)}%
                  </span>

                  <button
                    type="button"
                    aria-label="Zoom in"
                    disabled={scale >= MAX_SCALE}
                    onClick={zoomIn}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--sam-radius-sm)] border border-transparent text-[var(--sam-text-secondary)] transition-colors hover:border-[var(--sam-border-control)] hover:bg-[var(--sam-bg-control)] hover:text-[var(--sam-text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>

                  <span
                    aria-hidden="true"
                    className="mx-1 h-4 w-px bg-[var(--sam-border)]"
                  />

                  <button
                    type="button"
                    aria-label="Rotate counter-clockwise 90 degrees"
                    onClick={rotateCcw}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--sam-radius-sm)] border border-transparent text-[var(--sam-text-secondary)] transition-colors hover:border-[var(--sam-border-control)] hover:bg-[var(--sam-bg-control)] hover:text-[var(--sam-text-primary)]"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    aria-label="Rotate clockwise 90 degrees"
                    onClick={rotateCw}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--sam-radius-sm)] border border-transparent text-[var(--sam-text-secondary)] transition-colors hover:border-[var(--sam-border-control)] hover:bg-[var(--sam-bg-control)] hover:text-[var(--sam-text-primary)]"
                  >
                    <RotateCw className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    aria-label="Reset zoom and rotation"
                    onClick={() => {
                      samaritanAudio.play("click");
                      resetTransform();
                    }}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] px-2.5 text-[11px] font-medium text-[var(--sam-text-primary)] transition-colors hover:border-[var(--sam-accent-text)] hover:text-[var(--sam-accent-text)]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
