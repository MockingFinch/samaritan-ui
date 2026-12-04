"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { User } from "lucide-react";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import type { ComponentSize } from "../../types";

export type AvatarStatus = "online" | "busy" | "away" | "offline";

interface AvatarGroupContextValue {
  size?: ComponentSize | number;
  grouped: boolean;
}

const AvatarGroupContext = createContext<AvatarGroupContextValue>({
  grouped: false,
});

export interface AvatarProps {
  src?: string;
  alt?: string;
  icon?: ReactNode;
  children?: ReactNode;
  size?: ComponentSize | number;
  status?: AvatarStatus;
  className?: string;
  style?: CSSProperties;
}

const PRESET_PX: Record<ComponentSize, number> = {
  sm: 28,
  md: 36,
  lg: 44,
};

const TEXT_SIZE_CLASS: Record<ComponentSize, string> = {
  sm: "text-[11px]",
  md: "text-xs",
  lg: "text-sm",
};

const ICON_SIZE_CLASS: Record<ComponentSize, string> = {
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-5 w-5",
};

const STATUS_DOT_COLOR: Record<AvatarStatus, string> = {
  online: "bg-[var(--sam-success)]",
  busy: "bg-[var(--sam-accent)]",
  away: "bg-[var(--sam-warning)]",
  offline: "bg-[var(--sam-text-disabled)]",
};

const STATUS_LABEL: Record<AvatarStatus, string> = {
  online: "Online",
  busy: "Busy",
  away: "Away",
  offline: "Offline",
};

function resolvePixelSize(
  propSize: ComponentSize | number | undefined,
  groupSize: ComponentSize | number | undefined,
  configSize: ComponentSize
): number {
  const effective = propSize ?? groupSize ?? configSize;
  return typeof effective === "number" ? effective : PRESET_PX[effective];
}

function getInitials(children: ReactNode): ReactNode {
  if (typeof children !== "string") return children;
  const trimmed = children.trim();
  if (trimmed.length <= 2) return trimmed.toUpperCase();
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return trimmed.slice(0, 2).toUpperCase();
}

export function Avatar({
  src,
  alt,
  icon,
  children,
  size: propSize,
  status,
  className,
  style,
}: AvatarProps) {
  const { size: configSize } = useSamaritanConfig();
  const group = useContext(AvatarGroupContext);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const effectivePreset =
    typeof (propSize ?? group.size) === "string"
      ? ((propSize ?? group.size) as ComponentSize)
      : configSize;
  const px = resolvePixelSize(propSize, group.size, configSize);
  const dotPx = Math.max(7, Math.min(12, Math.round(px * 0.25)));
  const showImage = Boolean(src) && !imgFailed;

  const customFontSize =
    typeof (propSize ?? group.size) === "number"
      ? Math.max(10, Math.round(px * 0.36))
      : undefined;

  return (
    <span
      role="img"
      aria-label={alt ?? (typeof children === "string" ? children : "Avatar")}
      style={{
        width: px,
        height: px,
        ...style,
      }}
      className={cn(
        "relative inline-flex shrink-0 select-none items-center justify-center rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-header)] text-[var(--sam-text-primary)]",
        group.grouped &&
          "ring-2 ring-[var(--sam-bg-surface)] transition-transform duration-150 ease-[var(--sam-ease-fluid)] hover:z-10 hover:-translate-y-[1px]",
        className
      )}
    >
      <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-[calc(var(--sam-radius-sm)-1px)]">
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt ?? ""}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : icon ? (
          <span className="inline-flex items-center justify-center text-[var(--sam-text-secondary)]">
            {icon}
          </span>
        ) : children !== undefined && children !== null ? (
          <span
            style={customFontSize ? { fontSize: customFontSize } : undefined}
            className={cn(
              "sam-font-display font-semibold uppercase leading-none tracking-[0.06em] text-[var(--sam-text-primary)]",
              !customFontSize && TEXT_SIZE_CLASS[effectivePreset]
            )}
          >
            {getInitials(children)}
          </span>
        ) : (
          <User
            aria-hidden="true"
            className={cn(
              "text-[var(--sam-text-tertiary)]",
              ICON_SIZE_CLASS[effectivePreset]
            )}
          />
        )}
      </span>

      {status && (
        <span
          title={STATUS_LABEL[status]}
          aria-label={`Status: ${STATUS_LABEL[status]}`}
          style={{ width: dotPx, height: dotPx }}
          className={cn(
            "absolute -bottom-0.5 -right-0.5 block rounded-[2px] ring-2 ring-[var(--sam-bg-surface)]",
            STATUS_DOT_COLOR[status]
          )}
        />
      )}
    </span>
  );
}

export interface AvatarGroupProps {
  maxCount?: number;
  size?: ComponentSize | number;
  children?: ReactNode;
  className?: string;
}

export function AvatarGroup({
  maxCount,
  size,
  children,
  className,
}: AvatarGroupProps) {
  const { size: configSize } = useSamaritanConfig();
  const childArray = React.Children.toArray(children).filter(Boolean);
  const hasOverflow =
    maxCount !== undefined && maxCount >= 0 && childArray.length > maxCount;
  const visibleChildren = hasOverflow
    ? childArray.slice(0, maxCount)
    : childArray;
  const overflowCount = hasOverflow ? childArray.length - maxCount : 0;

  const px = resolvePixelSize(size, undefined, configSize);
  const overflowFontSize = Math.max(10, Math.round(px * 0.32));

  return (
    <AvatarGroupContext.Provider value={{ size, grouped: true }}>
      <div
        role="group"
        aria-label="Avatar group"
        className={cn("inline-flex items-center gap-1", className)}
      >
        {visibleChildren}
        {hasOverflow && (
          <span
            aria-label={`${overflowCount} more`}
            style={{ width: px, height: px, fontSize: overflowFontSize }}
            className="relative inline-flex shrink-0 select-none items-center justify-center rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-control)] sam-font-telemetry font-semibold text-[var(--sam-text-secondary)] ring-2 ring-[var(--sam-bg-surface)]"
          >
            +{overflowCount}
          </span>
        )}
      </div>
    </AvatarGroupContext.Provider>
  );
}
