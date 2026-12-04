"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import type { SamaritanPolarity } from "../../types";

export interface OpticalBezelProps {
  cameraId?: string;
  timestamp?: string;
  liveClock?: boolean;
  ctlCode?: string;
  sysCode?: string;
  showGrid?: boolean;
  polarity?: SamaritanPolarity;
  topLeftLogs?: string[];
  className?: string;
  children?: ReactNode;
}

const DEFAULT_LOGS = [
  "TK_089.572.1",
  "OPT.CALIB // 04.18",
  "NET.MESH 99.4%",
];

const TICK_PATTERN = [
  "minor",
  "minor",
  "major",
  "minor",
  "circle",
  "minor",
  "minor",
  "major",
  "square",
  "minor",
  "minor",
  "major",
  "minor",
  "circle",
  "minor",
] as const;

function formatUtcLikeClock(date: Date): string {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

function EdgeCaliperRail({
  side,
  polarity,
}: {
  side: "left" | "right";
  polarity: SamaritanPolarity;
}) {
  const isLeft = side === "left";
  const isObsidian = polarity === "obsidian";
  const strokeColor = isObsidian
    ? "rgba(216, 220, 226, 0.32)"
    : "rgba(18, 20, 23, 0.28)";
  const accentColor = isObsidian
    ? "rgba(216, 220, 226, 0.52)"
    : "rgba(18, 20, 23, 0.48)";
  const edgeShade = isObsidian
    ? "rgba(3, 4, 6, 0.55)"
    : "rgba(170, 176, 184, 0.35)";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-y-0 z-20 w-9 select-none sm:w-12",
        isLeft ? "left-0" : "right-0"
      )}
    >
      {/* Curved optical bezel arc */}
      <svg
        viewBox="0 0 48 600"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        fill="none"
      >
        {isLeft ? (
          <>
            <path
              d="M0 0 L28 0 Q10 300 28 600 L0 600 Z"
              fill={edgeShade}
            />
            <path
              d="M28 0 Q10 300 28 600"
              stroke={strokeColor}
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M34 36 Q20 300 34 564"
              stroke={strokeColor}
              strokeWidth="0.75"
              strokeDasharray="3 5"
              vectorEffect="non-scaling-stroke"
            />
          </>
        ) : (
          <>
            <path
              d="M48 0 L20 0 Q38 300 20 600 L48 600 Z"
              fill={edgeShade}
            />
            <path
              d="M20 0 Q38 300 20 600"
              stroke={strokeColor}
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M14 36 Q28 300 14 564"
              stroke={strokeColor}
              strokeWidth="0.75"
              strokeDasharray="3 5"
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
      </svg>

      {/* Non-distorting vertical caliper tick marks, hollow circles & squares */}
      <div
        className={cn(
          "relative flex h-full flex-col justify-between py-10",
          isLeft ? "items-start pl-2.5 sm:pl-3.5" : "items-end pr-2.5 sm:pr-3.5"
        )}
      >
        {TICK_PATTERN.map((kind, idx) => {
          if (kind === "circle") {
            return (
              <span
                key={idx}
                className="block h-1.5 w-1.5 rounded-full border"
                style={{ borderColor: accentColor }}
              />
            );
          }
          if (kind === "square") {
            return (
              <span
                key={idx}
                className="block h-1.5 w-1.5 border"
                style={{ borderColor: accentColor }}
              />
            );
          }
          return (
            <span
              key={idx}
              className={cn("block h-px", kind === "major" ? "w-3" : "w-1.5")}
              style={{
                backgroundColor: kind === "major" ? accentColor : strokeColor,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

export function OpticalBezel({
  cameraId = "ROOFTOP CAM 5",
  timestamp = "06:31:14",
  liveClock = false,
  ctlCode = "278",
  sysCode = "SYS.ONLINE +0092.32-A",
  showGrid = true,
  polarity = "obsidian",
  topLeftLogs = DEFAULT_LOGS,
  className,
  children,
}: OpticalBezelProps) {
  const [clockText, setClockText] = useState<string>(timestamp);

  useEffect(() => {
    if (!liveClock) {
      setClockText(timestamp);
      return;
    }

    setClockText(formatUtcLikeClock(new Date()));
    const timer = window.setInterval(() => {
      setClockText(formatUtcLikeClock(new Date()));
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [liveClock, timestamp]);

  const isObsidian = polarity === "obsidian";
  const hasTransparentBg = Boolean(
    className && /\b(?:!)?bg-(?:transparent|none)\b/.test(className)
  );
  const surfaceClass = hasTransparentBg
    ? undefined
    : isObsidian
      ? "sam-surface-obsidian"
      : "sam-surface-clinical";
  const inkPrimary = isObsidian ? "text-[#F4F5F7]" : "text-[#0B0C0E]";
  const inkMuted = isObsidian ? "text-[#9BA0A8]/80" : "text-[#4A4E54]/85";
  const inkFaint = isObsidian ? "text-[#9BA0A8]/48" : "text-[#4A4E54]/58";
  const reticleColor = isObsidian
    ? "text-[#D8DCE2]/28"
    : "text-[#121417]/25";

  return (
    <div
      className={cn(
        "relative overflow-hidden",
        surfaceClass,
        className
      )}
    >
      {/* Optional coordinate surveillance grid + intersection reticles */}
      {showGrid && (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 z-0 select-none",
            isObsidian ? "sam-grid-dark" : "sam-grid-light"
          )}
        >
          <span
            className={cn(
              "sam-font-telemetry absolute top-[24%] left-[24%] -translate-x-1/2 -translate-y-1/2 text-[11px] leading-none",
              reticleColor
            )}
          >
            +
          </span>
          <span
            className={cn(
              "sam-font-telemetry absolute top-[24%] right-[24%] translate-x-1/2 -translate-y-1/2 text-[11px] leading-none",
              reticleColor
            )}
          >
            +
          </span>
          <span
            className={cn(
              "sam-font-telemetry absolute bottom-[24%] left-[24%] -translate-x-1/2 translate-y-1/2 text-[11px] leading-none",
              reticleColor
            )}
          >
            +
          </span>
          <span
            className={cn(
              "sam-font-telemetry absolute right-[24%] bottom-[24%] translate-x-1/2 translate-y-1/2 text-[11px] leading-none",
              reticleColor
            )}
          >
            +
          </span>
        </div>
      )}

      {/* Left & Right Curved Optical Viewport Calipers */}
      <EdgeCaliperRail side="left" polarity={polarity} />
      <EdgeCaliperRail side="right" polarity={polarity} />

      {/* Top-Left Faint Mono Tracking Logs */}
      {topLeftLogs.length > 0 && (
        <div
          aria-hidden="true"
          className={cn(
            "sam-font-telemetry pointer-events-none absolute top-3.5 left-10 z-20 flex flex-col gap-0.5 text-[10px] leading-[1.35] tracking-[0.1em] uppercase select-none sm:left-14",
            inkFaint
          )}
        >
          {topLeftLogs.map((line, index) => (
            <div key={`${index}-${line}`} className="flex items-center gap-1.5">
              <span className="inline-block h-1 w-1 border border-current opacity-70" />
              <span>{line}</span>
            </div>
          ))}
        </div>
      )}

      {/* Top-Right CCTV Camera ID & Synchronized Clock */}
      {(cameraId || clockText) && (
        <div className="pointer-events-none absolute top-3.5 right-10 z-20 flex flex-col items-end text-right select-none sm:right-14">
          {cameraId && (
            <div
              className={cn(
                "sam-font-mono flex items-center gap-2 text-xs tracking-[0.16em] uppercase sm:text-sm",
                inkPrimary
              )}
            >
              {liveClock && (
                <span className="inline-block h-1.5 w-1.5 bg-[#E5161B] shadow-[0_0_6px_rgba(245,25,31,0.75)]" />
              )}
              <span>{cameraId}</span>
            </div>
          )}
          {clockText && (
            <div
              className={cn(
                "sam-font-telemetry mt-0.5 text-[11px] tracking-[0.16em]",
                inkMuted
              )}
            >
              {clockText}
            </div>
          )}
        </div>
      )}

      {/* Bottom-Left Caliper Reference Marker */}
      <div
        aria-hidden="true"
        className={cn(
          "sam-font-telemetry pointer-events-none absolute bottom-3 left-10 z-20 hidden items-center gap-2 text-[9px] tracking-[0.12em] uppercase select-none sm:left-14 sm:flex",
          inkFaint
        )}
      >
        <span className="inline-block h-2 w-2 border-b border-l border-current" />
        <span>FOV 118.4° // LOCK</span>
      </div>

      {/* Bottom-Right Institutional Telemetry Chrome */}
      {(ctlCode || sysCode) && (
        <div
          aria-hidden="true"
          className={cn(
            "sam-font-telemetry pointer-events-none absolute right-10 bottom-3 z-20 flex flex-wrap items-center justify-end gap-2 text-[10px] tracking-[0.1em] uppercase select-none sm:right-14",
            inkMuted
          )}
        >
          {ctlCode && <span>CTL.CODE [{ctlCode}]</span>}
          <span
            className={cn(
              "border px-1.5 py-0.5 text-[9px] leading-none tracking-[0.14em]",
              isObsidian
                ? "border-[#D8DCE2]/30 text-[#F4F5F7]/85"
                : "border-[#121417]/30 text-[#0B0C0E]/85"
            )}
          >
            [LINK]
          </span>
          {sysCode && <span className="hidden sm:inline">{sysCode}</span>}
        </div>
      )}

      {/* Main Viewport Content */}
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}
