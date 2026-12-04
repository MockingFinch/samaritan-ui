"use client";

import React, { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, RefreshCw } from "lucide-react";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_TRANSITIONS } from "../../tokens/motion";

export type QRCodeStatus = "active" | "expired" | "loading" | "scanned";

export interface QRCodeProps {
  value: string;
  size?: number;
  status?: QRCodeStatus;
  onRefresh?: () => void;
  bordered?: boolean;
  showEmblem?: boolean;
  color?: string;
  bgColor?: string;
  className?: string;
}

const MATRIX_SIZE = 25;

/** Deterministic FNV-1a 32-bit hash for SSR-safe reproducible QR matrix generation */
function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function isFinderCell(r: number, c: number, originR: number, originC: number): boolean | null {
  const dr = r - originR;
  const dc = c - originC;
  if (dr < -1 || dr > 7 || dc < -1 || dc > 7) return null;
  if (dr === -1 || dr === 7 || dc === -1 || dc === 7) return false; // quiet separator
  if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true; // outer frame
  if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true; // inner 3x3 core
  return false;
}

function isAlignmentCell(r: number, c: number, centerR: number, centerC: number): boolean | null {
  const dr = Math.abs(r - centerR);
  const dc = Math.abs(c - centerC);
  if (dr > 2 || dc > 2) return null;
  if (dr === 2 || dc === 2) return true;
  if (dr === 0 && dc === 0) return true;
  return false;
}

function generateDeterministicMatrix(value: string, reserveCenter: boolean): boolean[][] {
  const grid: boolean[][] = Array.from({ length: MATRIX_SIZE }, () =>
    Array<boolean>(MATRIX_SIZE).fill(false)
  );

  // Deterministic xorshift32 PRNG seeded solely by value string
  let state = hashString(value || "SAMARITAN") || 0x9e3779b9;
  const nextBit = (): boolean => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return ((state >>> 0) & 1) === 1;
  };

  // Mix value bytes across multiple passes so slight input edits noticeably shift modules
  const seed2 = hashString(`${value}::samaritan-v2`);

  for (let r = 0; r < MATRIX_SIZE; r++) {
    for (let c = 0; c < MATRIX_SIZE; c++) {
      // Three 7x7 finder patterns
      const fTL = isFinderCell(r, c, 0, 0);
      if (fTL !== null) {
        grid[r][c] = fTL;
        continue;
      }
      const fTR = isFinderCell(r, c, 0, MATRIX_SIZE - 7);
      if (fTR !== null) {
        grid[r][c] = fTR;
        continue;
      }
      const fBL = isFinderCell(r, c, MATRIX_SIZE - 7, 0);
      if (fBL !== null) {
        grid[r][c] = fBL;
        continue;
      }

      // Alignment pattern at (18, 18)
      const align = isAlignmentCell(r, c, 18, 18);
      if (align !== null) {
        grid[r][c] = align;
        continue;
      }

      // Alternating timing strips
      if (r === 6) {
        grid[r][c] = c % 2 === 0;
        continue;
      }
      if (c === 6) {
        grid[r][c] = r % 2 === 0;
        continue;
      }

      // Clear center emblem zone (5x5 around center 12,12)
      if (reserveCenter && Math.abs(r - 12) <= 2 && Math.abs(c - 12) <= 2) {
        grid[r][c] = false;
        continue;
      }

      const bit = nextBit();
      const mask = (((r * 31 + c * 17) ^ seed2) & 3) === 0;
      grid[r][c] = bit !== mask;
    }
  }

  return grid;
}

export function QRCode({
  value,
  size = 160,
  status = "active",
  onRefresh,
  bordered = true,
  showEmblem = true,
  color = "#0b0d11",
  bgColor = "#ffffff",
  className,
}: QRCodeProps) {
  const matrix = useMemo(
    () => generateDeterministicMatrix(value, showEmblem),
    [value, showEmblem]
  );

  const quietZone = 2;
  const viewBoxSize = MATRIX_SIZE + quietZone * 2;
  const emblemBoxSize = Math.round(size * 0.22);

  return (
    <div
      className={cn(
        "relative inline-flex flex-col items-center justify-center rounded-[var(--sam-radius-md)] bg-[var(--sam-bg-surface)] p-3",
        bordered && "border border-[var(--sam-border)] shadow-[var(--sam-shadow-sm)]",
        className
      )}
    >
      <div
        role="img"
        aria-label={`QR Code for ${value}`}
        style={{ width: size, height: size, backgroundColor: bgColor }}
        className="relative overflow-hidden rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-subtle)]"
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
          shapeRendering="crispEdges"
          className="block h-full w-full"
        >
          <rect
            x="0"
            y="0"
            width={viewBoxSize}
            height={viewBoxSize}
            fill={bgColor}
          />
          {matrix.map((row, r) =>
            row.map((filled, c) =>
              filled ? (
                <rect
                  key={`${r}-${c}`}
                  x={c + quietZone}
                  y={r + quietZone}
                  width="1"
                  height="1"
                  fill={color}
                />
              ) : null
            )
          )}
        </svg>

        {showEmblem && (
          <div
            aria-hidden="true"
            style={{
              width: emblemBoxSize,
              height: emblemBoxSize,
              backgroundColor: bgColor,
            }}
            className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[var(--sam-radius-xs)] border border-[#d2d7e0] shadow-sm"
          >
            <svg
              width={Math.round(emblemBoxSize * 0.6)}
              height={Math.round(emblemBoxSize * 0.54)}
              viewBox="0 0 20 18"
              fill="none"
            >
              <polygon points="10,1 19,17 1,17" fill="var(--sam-accent)" />
            </svg>
          </div>
        )}

        {/* Status Overlay */}
        <AnimatePresence>
          {status !== "active" && (
            <motion.div
              key={status}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: SAMARITAN_TRANSITIONS.aperture }}
              exit={{ opacity: 0, transition: SAMARITAN_TRANSITIONS.exit }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[var(--sam-bg-surface)]/92 p-3 text-center backdrop-blur-[2px]"
            >
              {status === "loading" && (
                <>
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    className="text-[var(--sam-accent-text)]"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9.5"
                      stroke="currentColor"
                      strokeOpacity="0.22"
                      strokeWidth="2"
                    />
                    <path
                      d="M12 2.5A9.5 9.5 0 0 1 21.5 12"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="square"
                      className="origin-center animate-sam-spin"
                    />
                  </svg>
                  <span className="sam-font-telemetry text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--sam-text-secondary)]">
                    Syncing
                  </span>
                </>
              )}

              {status === "expired" && (
                <>
                  <span className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-primary)]">
                    Code Expired
                  </span>
                  {onRefresh && (
                    <button
                      type="button"
                      onClick={() => {
                        samaritanAudio.play("click");
                        onRefresh();
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] px-2.5 py-1 text-[11px] font-medium text-[var(--sam-text-primary)] transition-colors hover:border-[var(--sam-accent-text)] hover:text-[var(--sam-accent-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)]"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Refresh</span>
                    </button>
                  )}
                </>
              )}

              {status === "scanned" && (
                <>
                  <CheckCircle2
                    className="h-6 w-6 text-[var(--sam-success)]"
                    aria-hidden="true"
                  />
                  <span className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-success)]">
                    Verified
                  </span>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
