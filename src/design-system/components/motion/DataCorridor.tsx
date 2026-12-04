"use client";

import { useMemo, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import type { SamaritanPolarity } from "../../types";

export interface DataCorridorProps {
  speed?: number;
  density?: "low" | "medium" | "high";
  polarity?: SamaritanPolarity;
  paused?: boolean;
  className?: string;
  children?: ReactNode;
}

type CorridorBlockKind =
  | "redacted"
  | "barcode"
  | "feed"
  | "telemetry"
  | "matrix"
  | "crimson";

interface CorridorBlock {
  id: string;
  kind: CorridorBlockKind;
  widths: number[];
  code: string;
  subcode: string;
  timestamp: string;
  heightPx: number;
  cells: boolean[];
}

interface CorridorColumnSpec {
  index: number;
  direction: "up" | "down";
  baseDurationSec: number;
  delaySec: number;
  opacity: number;
  blocks: CorridorBlock[];
}

const TELEMETRY_PREFIXES = [
  "NODE",
  "FEED",
  "ASSIM",
  "PKT",
  "CELL",
  "FIN",
  "SAT",
  "TRK",
  "NSA",
  "SYS",
];

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function buildColumns(density: "low" | "medium" | "high"): CorridorColumnSpec[] {
  const columnCount = density === "low" ? 8 : density === "medium" ? 9 : 10;
  const blocksPerColumn = density === "low" ? 7 : density === "medium" ? 10 : 13;
  const rng = createSeededRng(
    density === "low" ? 97801 : density === "medium" ? 97806 : 97851
  );

  const columns: CorridorColumnSpec[] = [];

  for (let col = 0; col < columnCount; col++) {
    const direction: "up" | "down" = col % 2 === 0 ? "up" : "down";
    const baseDurationSec = Math.round((20 + rng() * 18) * 10) / 10;
    const delaySec = Math.round(rng() * baseDurationSec * 10) / 10;
    const centerDist = Math.abs(col - (columnCount - 1) / 2) / (columnCount / 2);
    const opacity = Math.round((0.88 - centerDist * 0.24) * 100) / 100;

    const blocks: CorridorBlock[] = [];
    for (let b = 0; b < blocksPerColumn; b++) {
      const roll = rng();
      let kind: CorridorBlockKind;
      if (roll < 0.055) {
        kind = "crimson";
      } else if (roll < 0.34) {
        kind = "redacted";
      } else if (roll < 0.54) {
        kind = "telemetry";
      } else if (roll < 0.72) {
        kind = "barcode";
      } else if (roll < 0.88) {
        kind = "feed";
      } else {
        kind = "matrix";
      }

      const prefix =
        TELEMETRY_PREFIXES[Math.floor(rng() * TELEMETRY_PREFIXES.length)];
      const numA = Math.floor(100 + rng() * 899);
      const numB = Math.floor(10 + rng() * 89);
      const hh = pad2(Math.floor(rng() * 24));
      const mm = pad2(Math.floor(rng() * 60));
      const ss = pad2(Math.floor(rng() * 60));

      const widths = [
        Math.round(48 + rng() * 48),
        Math.round(32 + rng() * 62),
        Math.round(28 + rng() * 58),
      ];

      const cells: boolean[] = [];
      for (let c = 0; c < 12; c++) {
        cells.push(rng() > 0.42);
      }

      blocks.push({
        id: `${col}-${b}`,
        kind,
        widths,
        code: `${prefix}.${numA}`,
        subcode: `${numA}.${numB}//L${col + 1}`,
        timestamp: `${hh}:${mm}:${ss}`,
        heightPx: Math.round(38 + rng() * 28),
        cells,
      });
    }

    columns.push({
      index: col,
      direction,
      baseDurationSec,
      delaySec,
      opacity,
      blocks,
    });
  }

  return columns;
}

function CorridorBlockCard({
  block,
  polarity,
}: {
  block: CorridorBlock;
  polarity: SamaritanPolarity;
}) {
  const isClinical = polarity === "clinical";
  const barPrimary = isClinical ? "bg-[#0B0C0E]/20" : "bg-[#D8DCE2]/22";
  const barSecondary = isClinical ? "bg-[#0B0C0E]/11" : "bg-[#D8DCE2]/12";
  const borderHairline = isClinical
    ? "border-[#0B0C0E]/14"
    : "border-[#D8DCE2]/14";
  const textMuted = isClinical ? "text-[#4A4E54]/75" : "text-[#9BA0A8]/65";

  switch (block.kind) {
    case "redacted":
      return (
        <div
          className={cn(
            "flex flex-col gap-1.5 border p-2",
            borderHairline,
            isClinical ? "bg-white/40" : "bg-white/[0.02]"
          )}
        >
          <div
            className={cn("h-2.5", barPrimary)}
            style={{ width: `${block.widths[0]}%` }}
          />
          <div
            className={cn("h-1.5", barSecondary)}
            style={{ width: `${block.widths[1]}%` }}
          />
          <div
            className={cn("h-1.5", barSecondary)}
            style={{ width: `${block.widths[2]}%` }}
          />
        </div>
      );

    case "barcode":
      return (
        <div
          className={cn(
            "flex flex-col gap-1 border px-2 py-1.5",
            borderHairline,
            isClinical ? "bg-white/35" : "bg-white/[0.02]"
          )}
        >
          <div
            className="h-5 w-full opacity-45"
            style={{
              backgroundImage: isClinical
                ? "repeating-linear-gradient(to right, #0B0C0E 0px, #0B0C0E 1px, transparent 1px, transparent 3px, #0B0C0E 3px, #0B0C0E 5px, transparent 5px, transparent 7px, #0B0C0E 7px, #0B0C0E 8px, transparent 8px, transparent 12px)"
                : "repeating-linear-gradient(to right, #D8DCE2 0px, #D8DCE2 1px, transparent 1px, transparent 3px, #D8DCE2 3px, #D8DCE2 5px, transparent 5px, transparent 7px, #D8DCE2 7px, #D8DCE2 8px, transparent 8px, transparent 12px)",
            }}
          />
          <div
            className={cn(
              "sam-font-telemetry flex items-center justify-between text-[8px] tracking-[0.08em]",
              textMuted
            )}
          >
            <span>{block.code}</span>
            <span>{block.timestamp}</span>
          </div>
        </div>
      );

    case "feed":
      return (
        <div
          className={cn(
            "relative overflow-hidden border",
            borderHairline,
            isClinical ? "bg-[#D5D9DF]/65" : "bg-[#111419]/85"
          )}
          style={{ height: `${block.heightPx}px` }}
        >
          <div
            className={cn(
              "absolute inset-0 opacity-45",
              isClinical ? "sam-grid-light" : "sam-grid-dark"
            )}
          />
          {/* Subtle monochrome surveillance silhouette band */}
          <div
            className={cn(
              "absolute inset-x-0 bottom-0 h-1/2",
              isClinical
                ? "bg-gradient-to-t from-[#0B0C0E]/16 to-transparent"
                : "bg-gradient-to-t from-white/10 to-transparent"
            )}
          />
          <div
            className={cn(
              "sam-font-telemetry absolute top-1 left-1.5 text-[7px] tracking-[0.09em]",
              textMuted
            )}
          >
            {block.code}
          </div>
          <div
            className={cn(
              "sam-font-telemetry absolute right-1.5 bottom-1 text-[7px] tracking-[0.08em]",
              textMuted
            )}
          >
            {block.timestamp}
          </div>
          {/* Tiny reticle corner ticks */}
          <span
            className={cn(
              "absolute top-1 right-1 h-1.5 w-1.5 border-t border-r",
              isClinical ? "border-[#0B0C0E]/35" : "border-[#D8DCE2]/35"
            )}
          />
          <span
            className={cn(
              "absolute bottom-1 left-1 h-1.5 w-1.5 border-b border-l",
              isClinical ? "border-[#0B0C0E]/35" : "border-[#D8DCE2]/35"
            )}
          />
        </div>
      );

    case "telemetry":
      return (
        <div
          className={cn(
            "sam-font-telemetry flex flex-col gap-0.5 border-l-2 pl-2 text-[8px] leading-[1.35] tracking-[0.08em]",
            isClinical
              ? "border-[#0B0C0E]/22 text-[#4A4E54]/80"
              : "border-[#D8DCE2]/22 text-[#9BA0A8]/70"
          )}
        >
          <div className="truncate font-medium">{block.code} // OK</div>
          <div className="truncate opacity-75">{block.subcode}</div>
          <div className="truncate opacity-60">{block.timestamp}</div>
        </div>
      );

    case "matrix":
      return (
        <div
          className={cn(
            "grid grid-cols-6 gap-1 border p-1.5",
            borderHairline,
            isClinical ? "bg-white/30" : "bg-white/[0.02]"
          )}
        >
          {block.cells.map((filled, idx) => (
            <span
              key={idx}
              className={cn(
                "h-2 w-full",
                filled ? barPrimary : barSecondary
              )}
            />
          ))}
        </div>
      );

    case "crimson":
      return (
        <div className="border border-[#E5161B]/65 bg-[#E5161B]/12 px-2 py-1.5">
          <div className="flex items-center justify-between gap-1">
            <span className="h-1.5 w-8 bg-[#E5161B]" />
            <span className="sam-font-telemetry text-[7px] font-semibold tracking-[0.1em] text-[#E5161B]">
              {block.code}
            </span>
          </div>
          <div className="mt-1.5 h-1 w-2/3 bg-[#E5161B]/35" />
        </div>
      );
  }
}

export function DataCorridor({
  speed = 1,
  density = "medium",
  polarity = "clinical",
  paused = false,
  className,
  children,
}: DataCorridorProps) {
  const columns = useMemo(() => buildColumns(density), [density]);
  const clampedSpeed = Math.max(0.2, Math.min(4, speed));
  const isClinical = polarity === "clinical";

  return (
    <div
      className={cn(
        "relative overflow-hidden",
        isClinical ? "sam-surface-clinical" : "sam-surface-obsidian",
        className
      )}
    >
      {/* Multi-column infinite parallax data assimilation stream */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 z-0 flex w-full min-w-[780px] -translate-x-1/2 select-none"
      >
        {columns.map((column) => {
          const durationSec =
            Math.round((column.baseDurationSec / clampedSpeed) * 100) / 100;
          const delaySec =
            Math.round((column.delaySec / clampedSpeed) * 100) / 100;

          return (
            <div
              key={column.index}
              className={cn(
                "relative h-full flex-1 overflow-hidden border-r last:border-r-0",
                isClinical ? "border-[#C2C6CC]/65" : "border-[#D8DCE2]/12"
              )}
              style={{ opacity: column.opacity }}
            >
              <div
                className={cn(
                  "flex flex-col will-change-transform",
                  column.direction === "up"
                    ? "animate-sam-corridor-up"
                    : "animate-sam-corridor-down"
                )}
                style={{
                  animationDuration: `${durationSec}s`,
                  animationDelay: `-${delaySec}s`,
                  animationPlayState: paused ? "paused" : "running",
                }}
              >
                {[0, 1].map((pass) => (
                  <div
                    key={pass}
                    className="flex flex-col gap-2.5 px-1.5 py-2 sm:px-2"
                  >
                    {column.blocks.map((block) => (
                      <CorridorBlockCard
                        key={`${pass}-${block.id}`}
                        block={block}
                        polarity={polarity}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Subtle radial optical vignette + center clarity veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background: isClinical
            ? "radial-gradient(ellipse 68% 66% at 50% 50%, rgba(245,246,248,0.62) 0%, rgba(235,237,240,0.22) 56%, rgba(196,202,211,0.72) 100%)"
            : "radial-gradient(ellipse 68% 66% at 50% 50%, rgba(9,11,14,0.52) 0%, rgba(8,10,13,0.26) 56%, rgba(3,4,6,0.88) 100%)",
        }}
      />

      {/* Foreground content centered above corridor */}
      {children !== undefined && (
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
}
