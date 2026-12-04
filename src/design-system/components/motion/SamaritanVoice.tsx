"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { motion } from "framer-motion";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import {
  getWordHoldMs,
  SAMARITAN_DURATIONS,
  SAMARITAN_EASING,
} from "../../tokens/motion";
import type { SamaritanPolarity } from "../../types";
import { GlitchLayer } from "./GlitchLayer";
import { PulseTriangle } from "./PulseTriangle";

export interface SamaritanVoiceProps {
  script: string | string[];
  autoPlay?: boolean;
  loop?: boolean;
  speed?: number; // 0.25 to 2.5, default 1
  polarity?: SamaritanPolarity; // default "clinical"
  glitchIntensity?: number; // 0 to 1
  sound?: boolean; // default true (respects global samaritanAudio mute)
  size?: "sm" | "md" | "lg" | "hero";
  showTranscript?: boolean;
  idleLabel?: string; // optional small sub-status when idle
  onWordChange?: (word: string, index: number, total: number) => void;
  onComplete?: () => void;
  className?: string;
}

type VoiceSize = NonNullable<SamaritanVoiceProps["size"]>;

interface SizeSpec {
  wordClass: string;
  slotHeightClass: string;
  ruleMarginClass: string;
  triangleMarginClass: string;
  triangleSize: number;
  rulePaddingPx: number;
}

const SIZE_SPECS: Record<VoiceSize, SizeSpec> = {
  sm: {
    wordClass: "text-xl sm:text-2xl",
    slotHeightClass: "min-h-[2rem]",
    ruleMarginClass: "mt-2",
    triangleMarginClass: "mt-2",
    triangleSize: 12,
    rulePaddingPx: 20,
  },
  md: {
    wordClass: "text-3xl sm:text-4xl",
    slotHeightClass: "min-h-[2.75rem]",
    ruleMarginClass: "mt-2",
    triangleMarginClass: "mt-2.5",
    triangleSize: 15,
    rulePaddingPx: 20,
  },
  lg: {
    wordClass: "text-4xl sm:text-5xl",
    slotHeightClass: "min-h-[3.5rem]",
    ruleMarginClass: "mt-2.5",
    triangleMarginClass: "mt-2.5",
    triangleSize: 18,
    rulePaddingPx: 20,
  },
  hero: {
    wordClass: "text-[clamp(2.25rem,5.4vw,4.5rem)]",
    slotHeightClass: "min-h-[4.5rem] sm:min-h-[5.25rem]",
    ruleMarginClass: "mt-3",
    triangleMarginClass: "mt-2.5",
    triangleSize: 20,
    rulePaddingPx: 20,
  },
};

const IDLE_RULE_WIDTH = 36;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function tokenizeScript(script: string | string[]): string[] {
  if (Array.isArray(script)) {
    return script.map((item) => item.trim()).filter((item) => item.length > 0);
  }
  return script
    .trim()
    .split(/\s+/)
    .filter((token) => token.length > 0);
}

export function SamaritanVoice({
  script,
  autoPlay = true,
  loop = false,
  speed = 1,
  polarity = "clinical",
  glitchIntensity = 0,
  sound = true,
  size = "lg",
  showTranscript = false,
  idleLabel,
  onWordChange,
  onComplete,
  className,
}: SamaritanVoiceProps) {
  const scriptKey = useMemo(
    () => tokenizeScript(script).join("\u001F"),
    [script]
  );
  const tokens = useMemo(
    () => (scriptKey.length > 0 ? scriptKey.split("\u001F") : []),
    [scriptKey]
  );
  const spec = SIZE_SPECS[size];

  // -1 represents idle state (collapsed 36px hairline above pulsing crimson triangle)
  const [wordIndex, setWordIndex] = useState<number>(-1);
  const [measuredWidth, setMeasuredWidth] = useState<number>(0);

  const measureRef = useRef<HTMLSpanElement | null>(null);
  const speedRef = useRef<number>(speed);
  const loopRef = useRef<boolean>(loop);
  const soundRef = useRef<boolean>(sound);
  const onWordChangeRef = useRef(onWordChange);
  const onCompleteRef = useRef(onComplete);

  speedRef.current = Math.max(0.25, Math.min(2.5, speed));
  loopRef.current = loop;
  soundRef.current = sound;
  onWordChangeRef.current = onWordChange;
  onCompleteRef.current = onComplete;

  const isSpeaking = wordIndex >= 0 && wordIndex < tokens.length;
  const currentWord = isSpeaking ? tokens[wordIndex] : "";
  const formattedWord = currentWord.toUpperCase();

  // RSVP deterministic playback state machine — resets cleanly whenever script or autoPlay changes
  useEffect(() => {
    if (!autoPlay || tokens.length === 0) {
      setWordIndex(-1);
      return;
    }

    let cancelled = false;
    let timerId: number | undefined;

    const step = (nextIdx: number) => {
      if (cancelled) return;

      const token = tokens[nextIdx];
      setWordIndex(nextIdx);
      onWordChangeRef.current?.(token, nextIdx, tokens.length);

      if (soundRef.current) {
        const isTerminal = /[.?!:]$/.test(token);
        samaritanAudio.play(isTerminal ? "wordEnd" : "word");
      }

      const holdMs = getWordHoldMs(token, speedRef.current);
      timerId = window.setTimeout(() => {
        if (cancelled) return;

        if (nextIdx + 1 < tokens.length) {
          step(nextIdx + 1);
        } else {
          setWordIndex(-1);
          onCompleteRef.current?.();

          if (loopRef.current) {
            const idlePauseMs = Math.round(
              980 / Math.max(0.5, speedRef.current)
            );
            timerId = window.setTimeout(() => {
              if (!cancelled) step(0);
            }, idlePauseMs);
          }
        }
      }, holdMs);
    };

    // Brief 60ms onset so the hairline visibly snaps outward on mount/script change
    timerId = window.setTimeout(() => {
      step(0);
    }, 60);

    return () => {
      cancelled = true;
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, [scriptKey, autoPlay, tokens]);

  // Measure rendered word pixel width via hidden measurement span + ResizeObserver + font readiness
  useIsomorphicLayoutEffect(() => {
    const el = measureRef.current;
    if (!el || !isSpeaking) {
      setMeasuredWidth(0);
      return;
    }

    const updateWidth = () => {
      const rect = el.getBoundingClientRect();
      setMeasuredWidth(Math.ceil(rect.width));
    };

    updateWidth();

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateWidth);
      observer.observe(el);
    }

    let fontsCancelled = false;
    if (typeof document !== "undefined" && "fonts" in document) {
      void document.fonts.ready.then(() => {
        if (!fontsCancelled) updateWidth();
      });
    }

    return () => {
      fontsCancelled = true;
      observer?.disconnect();
    };
  }, [formattedWord, isSpeaking, size]);

  const targetRuleWidth =
    isSpeaking && measuredWidth > 0
      ? Math.max(IDLE_RULE_WIDTH, measuredWidth + spec.rulePaddingPx)
      : IDLE_RULE_WIDTH;

  const isClinical = polarity === "clinical";
  const wordColorClass = isClinical ? "text-[#0B0C0E]" : "text-[#F4F5F7]";
  const ruleBgClass = isClinical ? "bg-[#121417]" : "bg-[#F4F5F7]";
  const mutedTextClass = isClinical ? "text-[#4A4E54]" : "text-[#9BA0A8]";

  const typographyClasses = cn(
    "sam-font-display font-semibold uppercase leading-none tracking-[0.14em] pl-[0.14em] whitespace-nowrap select-none",
    spec.wordClass
  );

  const stage = (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-6 py-8">
      {/* Invisible measurement span aligned 1:1 with visible RSVP word typography */}
      <span
        ref={measureRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none invisible absolute -top-[9999px] left-0",
          typographyClasses
        )}
      >
        {formattedWord}
      </span>

      {/* Centered single-word RSVP display */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className={cn(
          "flex items-end justify-center",
          spec.slotHeightClass
        )}
      >
        <span className={cn(typographyClasses, wordColorClass)}>
          {formattedWord}
        </span>
      </div>

      {/* Dynamic 2px razor rule hugging measured word width (+20px) or idle 36px hairline */}
      <motion.div
        aria-hidden="true"
        className={cn("h-[2px] shrink-0", spec.ruleMarginClass, ruleBgClass)}
        initial={{ width: IDLE_RULE_WIDTH }}
        animate={{ width: targetRuleWidth }}
        transition={{
          duration: SAMARITAN_DURATIONS.ruleSnap,
          ease: SAMARITAN_EASING.snap,
        }}
      />

      {/* Samaritan's iconic pulsing crimson equilateral triangle */}
      <div className={cn("flex items-center justify-center", spec.triangleMarginClass)}>
        <PulseTriangle
          mode={isSpeaking ? "speaking" : "idle"}
          size={spec.triangleSize}
        />
      </div>

      {/* Optional subtle sub-status when idle */}
      {idleLabel && (
        <div
          className={cn(
            "sam-font-telemetry mt-3 min-h-[1rem] text-[10px] tracking-[0.2em] uppercase transition-opacity duration-150",
            mutedTextClass,
            isSpeaking ? "opacity-0" : "opacity-75"
          )}
        >
          {idleLabel}
        </div>
      )}

      {/* Optional live transcript strip */}
      {showTranscript && tokens.length > 0 && (
        <div
          className={cn(
            "sam-font-telemetry mt-6 flex max-w-2xl flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] tracking-[0.12em] uppercase",
            mutedTextClass
          )}
        >
          {tokens.map((token, idx) => {
            const isCurrent = idx === wordIndex;
            const isSpoken = wordIndex >= 0 && idx < wordIndex;
            return (
              <span
                key={`${idx}-${token}`}
                className={cn(
                  "transition-colors duration-75",
                  isCurrent
                    ? cn(
                        wordColorClass,
                        "border-b border-[#E5161B] font-semibold"
                      )
                    : isSpoken
                      ? "opacity-75"
                      : "opacity-35"
                )}
              >
                {token}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );

  const hasTransparentBg = Boolean(
    className && /\b(?:!)?bg-(?:transparent|none)\b/.test(className)
  );
  const surfaceClass = hasTransparentBg
    ? undefined
    : isClinical
      ? "sam-surface-clinical"
      : "sam-surface-obsidian";

  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center overflow-hidden",
        surfaceClass,
        className
      )}
    >
      <GlitchLayer
        intensity={glitchIntensity}
        active={glitchIntensity > 0}
        polarity={polarity}
        className="flex h-full w-full flex-col items-center justify-center"
      >
        {stage}
      </GlitchLayer>
    </div>
  );
}
