"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import type { SamaritanPolarity } from "../../types";

export interface GlitchLayerProps {
  intensity?: number;
  active?: boolean;
  polarity?: SamaritanPolarity;
  className?: string;
  children?: ReactNode;
}

interface TearBar {
  id: number;
  topPct: number;
  leftPct: number;
  widthPct: number;
  heightPx: number;
  tone: "void" | "silver" | "slate" | "crimson";
  opacity: number;
}

interface GlitchFrame {
  burst: boolean;
  jitterX: number;
  jitterY: number;
  chromaSplit: boolean;
  scanlineOpacity: number;
  syncBand: {
    topPct: number;
    heightPct: number;
    shiftPx: number;
  } | null;
  bars: TearBar[];
}

const CALM_FRAME: GlitchFrame = {
  burst: false,
  jitterX: 0,
  jitterY: 0,
  chromaSplit: false,
  scanlineOpacity: 0,
  syncBand: null,
  bars: [],
};

function generateGlitchFrame(intensity: number): GlitchFrame {
  const burstChance = 0.24 + intensity * 0.56;
  const isBurst = Math.random() < burstChance;

  if (!isBurst) {
    const residualCount =
      intensity > 0.45 ? Math.floor(Math.random() * 2 + 1) : 0;
    const residualBars: TearBar[] = [];
    for (let i = 0; i < residualCount; i++) {
      residualBars.push({
        id: i,
        topPct: Math.random() * 94 + 2,
        leftPct: Math.random() * 55,
        widthPct: 22 + Math.random() * 48,
        heightPx: Math.random() > 0.5 ? 2 : 3,
        tone: Math.random() > 0.45 ? "silver" : "void",
        opacity: 0.14 + intensity * 0.22,
      });
    }

    return {
      burst: false,
      jitterX: 0,
      jitterY: 0,
      chromaSplit: false,
      scanlineOpacity: 0.18 + intensity * 0.25,
      syncBand: null,
      bars: residualBars,
    };
  }

  const barCount = Math.max(2, Math.round(2 + intensity * 9 + Math.random() * 3));
  const bars: TearBar[] = [];

  for (let i = 0; i < barCount; i++) {
    const fullWidth = Math.random() < 0.35 + intensity * 0.25;
    const leftPct = fullWidth ? 0 : Math.random() * 64;
    const widthPct = fullWidth
      ? 100
      : Math.min(100 - leftPct, 16 + Math.random() * 68);
    const heightPx = 2 + Math.floor(Math.random() * 5); // 2px to 6px
    const roll = Math.random();
    const tone: TearBar["tone"] =
      intensity > 0.62 && roll < 0.1
        ? "crimson"
        : roll < 0.56
          ? "void"
          : roll < 0.82
            ? "silver"
            : "slate";

    bars.push({
      id: i,
      topPct: Math.random() * 96,
      leftPct,
      widthPct,
      heightPx,
      tone,
      opacity: Math.min(0.94, 0.35 + intensity * 0.45 + Math.random() * 0.2),
    });
  }

  const maxShiftX = 1.5 + intensity * 5;
  const jitterX =
    Math.random() < 0.72
      ? Math.round((Math.random() * 2 - 1) * maxShiftX * 10) / 10
      : 0;
  const jitterY =
    Math.random() < 0.38
      ? Math.round((Math.random() * 2 - 1) * (0.8 + intensity * 2) * 10) / 10
      : 0;

  const hasSyncBand = Math.random() < 0.28 + intensity * 0.35;

  return {
    burst: true,
    jitterX,
    jitterY,
    chromaSplit: Math.random() < 0.42 + intensity * 0.42,
    scanlineOpacity: Math.min(0.85, 0.32 + intensity * 0.48),
    syncBand: hasSyncBand
      ? {
          topPct: Math.random() * 82 + 6,
          heightPct: 4 + Math.random() * (6 + intensity * 10),
          shiftPx: Math.round((Math.random() * 2 - 1) * (4 + intensity * 12)),
        }
      : null,
    bars,
  };
}

function getBarColor(tone: TearBar["tone"], polarity: SamaritanPolarity): string {
  if (tone === "crimson") return "#E5161B";
  if (polarity === "clinical") {
    if (tone === "void") return "#0B0C0E";
    if (tone === "silver") return "#A2A6AC";
    return "#5C616B";
  }
  if (tone === "void") return "#030406";
  if (tone === "silver") return "#D8DCE2";
  return "#5C616B";
}

export function GlitchLayer({
  intensity = 0,
  active = true,
  polarity = "clinical",
  className,
  children,
}: GlitchLayerProps) {
  const effectiveIntensity = active
    ? Math.max(0, Math.min(1, intensity))
    : 0;
  const isEnabled = effectiveIntensity > 0;

  const [frame, setFrame] = useState<GlitchFrame>(CALM_FRAME);

  useEffect(() => {
    if (!isEnabled) {
      setFrame(CALM_FRAME);
      return;
    }

    const tickMs = Math.round(135 - effectiveIntensity * 75);
    const timer = window.setInterval(() => {
      setFrame(generateGlitchFrame(effectiveIntensity));
    }, Math.max(45, tickMs));

    return () => {
      window.clearInterval(timer);
    };
  }, [isEnabled, effectiveIntensity]);

  return (
    <div
      className={cn(
        "relative",
        isEnabled && "overflow-hidden",
        className
      )}
    >
      {/* Content container with stable tree depth; applies shift & RGB split only when active */}
      <div
        className={cn(
          "relative z-0 h-full w-full",
          isEnabled && frame.chromaSplit && "sam-chromatic"
        )}
        style={
          isEnabled
            ? {
                transform:
                  frame.jitterX !== 0 || frame.jitterY !== 0
                    ? `translate3d(${frame.jitterX}px, ${frame.jitterY}px, 0)`
                    : undefined,
                filter: frame.chromaSplit
                  ? `drop-shadow(${-1.4 * effectiveIntensity - 0.6}px 0 0 rgba(245,25,31,0.52)) drop-shadow(${1.4 * effectiveIntensity + 0.6}px 0 0 rgba(35,195,255,0.45))`
                  : undefined,
              }
            : undefined
        }
      >
        {children}
      </div>

      {isEnabled && (
        <>
          {/* Subtle optical scanline flicker */}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 z-10 select-none",
              polarity === "clinical" ? "sam-scanlines" : "sam-scanlines-dark"
            )}
            style={{ opacity: frame.scanlineOpacity }}
          />

          {/* Horizontal sync displacement band */}
          {frame.syncBand && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 z-20 select-none"
              style={{
                top: `${frame.syncBand.topPct}%`,
                height: `${frame.syncBand.heightPct}%`,
                transform: `translateX(${frame.syncBand.shiftPx}px)`,
                background:
                  polarity === "clinical"
                    ? "linear-gradient(to bottom, rgba(11,12,14,0.14), rgba(162,166,172,0.08), rgba(11,12,14,0.12))"
                    : "linear-gradient(to bottom, rgba(216,220,226,0.12), rgba(4,5,7,0.22), rgba(216,220,226,0.08))",
                borderTop:
                  polarity === "clinical"
                    ? "1px solid rgba(11,12,14,0.35)"
                    : "1px solid rgba(216,220,226,0.35)",
              }}
            />
          )}

          {/* Stochastic Ice-9 horizontal data-tear bars */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 select-none"
          >
            {frame.bars.map((bar) => (
              <div
                key={bar.id}
                style={{
                  position: "absolute",
                  top: `${bar.topPct}%`,
                  left: `${bar.leftPct}%`,
                  width: `${bar.widthPct}%`,
                  height: `${bar.heightPx}px`,
                  backgroundColor: getBarColor(bar.tone, polarity),
                  opacity: bar.opacity,
                }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
