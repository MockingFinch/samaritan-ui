"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "../../lib/cn";

export interface ScrambleTextProps {
  text: string;
  active?: boolean;
  speedMs?: number;
  cursor?: "none" | "underscore" | "block";
  uppercase?: boolean;
  className?: string;
  onComplete?: () => void;
}

const GLYPH_POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/._-[]";

function buildScrambledFrame(
  target: string,
  frame: number,
  totalFrames: number
): string {
  const lockCount = Math.floor((frame / totalFrames) * target.length);
  let output = "";

  for (let i = 0; i < target.length; i++) {
    const ch = target[i];
    if (ch === " " || ch === "\n" || ch === "\t" || i < lockCount) {
      output += ch;
    } else {
      const seed = (frame * 7 + i * 13 + target.charCodeAt(i) * 3) >>> 0;
      output += GLYPH_POOL[seed % GLYPH_POOL.length];
    }
  }

  return output;
}

export function ScrambleText({
  text,
  active = true,
  speedMs = 24,
  cursor = "none",
  uppercase = false,
  className,
  onComplete,
}: ScrambleTextProps) {
  const targetText = uppercase ? text.toUpperCase() : text;
  const [displayText, setDisplayText] = useState<string>(targetText);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!active || targetText.length === 0) {
      setDisplayText(targetText);
      return;
    }

    const stepMs = Math.max(12, speedMs);
    const totalFrames = Math.max(
      7,
      Math.min(18, Math.ceil(targetText.length * 0.85) + 3)
    );
    let frame = 0;

    setDisplayText(buildScrambledFrame(targetText, 0, totalFrames));

    const timer = window.setInterval(() => {
      frame += 1;
      if (frame >= totalFrames) {
        window.clearInterval(timer);
        setDisplayText(targetText);
        onCompleteRef.current?.();
        return;
      }
      setDisplayText(buildScrambledFrame(targetText, frame, totalFrames));
    }, stepMs);

    return () => {
      window.clearInterval(timer);
    };
  }, [targetText, active, speedMs]);

  return (
    <span className={cn("inline", className)}>
      <span>{displayText}</span>
      {cursor === "underscore" && (
        <span
          aria-hidden="true"
          className="animate-sam-cursor ml-[0.06em] inline-block select-none"
        >
          _
        </span>
      )}
      {cursor === "block" && (
        <span
          aria-hidden="true"
          className="animate-sam-cursor ml-[0.12em] inline-block select-none"
        >
          █
        </span>
      )}
    </span>
  );
}
