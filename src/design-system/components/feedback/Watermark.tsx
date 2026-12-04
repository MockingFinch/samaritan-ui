"use client";

import React, { useEffect, useState } from "react";
import { cn } from "../../lib/cn";
import { useSamaritanConfig } from "../../context/ConfigProvider";

export interface WatermarkProps {
  content: string | string[];
  width?: number;
  height?: number;
  rotate?: number;
  gap?: [number, number];
  fontSize?: number;
  opacity?: number;
  zIndex?: number;
  children?: React.ReactNode;
  className?: string;
}

export function Watermark({
  content,
  width = 160,
  height = 68,
  rotate = -22,
  gap = [80, 64],
  fontSize = 12,
  opacity,
  zIndex = 10,
  children,
  className,
}: WatermarkProps) {
  const { theme } = useSamaritanConfig();
  const [dataUrl, setDataUrl] = useState<string>("");

  const lines = Array.isArray(content) ? content : [content];
  const linesKey = lines.join("|");
  const gapX = gap[0];
  const gapY = gap[1];

  useEffect(() => {
    if (typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const tileW = width + gapX;
    const tileH = height + gapY;
    canvas.width = tileW * dpr;
    canvas.height = tileH * dpr;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.scale(dpr, dpr);
    ctx.translate(tileW / 2, tileH / 2);
    ctx.rotate((rotate * Math.PI) / 180);

    const resolvedOpacity = opacity ?? (theme === "obsidian" ? 0.12 : 0.085);
    ctx.fillStyle =
      theme === "obsidian"
        ? `rgba(243, 245, 248, ${resolvedOpacity})`
        : `rgba(11, 13, 17, ${resolvedOpacity})`;
    ctx.font = `600 ${fontSize}px "IBM Plex Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const lineHeight = fontSize + 6;
    const startY = -((lines.length - 1) * lineHeight) / 2;
    lines.forEach((line, idx) => {
      ctx.fillText(line.toUpperCase(), 0, startY + idx * lineHeight);
    });

    setDataUrl(canvas.toDataURL());
  }, [linesKey, width, height, rotate, gapX, gapY, fontSize, opacity, theme]);

  return (
    <div className={cn("relative overflow-hidden rounded-[var(--sam-radius-md)]", className)}>
      {children}
      {dataUrl && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            zIndex,
            backgroundImage: `url(${dataUrl})`,
            backgroundRepeat: "repeat",
            backgroundSize: `${width + gapX}px ${height + gapY}px`,
          }}
        />
      )}
    </div>
  );
}
