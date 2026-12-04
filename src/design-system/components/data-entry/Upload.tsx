"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_SPRINGS, SAMARITAN_TRANSITIONS } from "../../tokens/motion";
import type { ComponentSize, FieldStatus } from "../../types";
import { CONTROL_SIZE, useControllableState } from "./_shared";

export type UploadFileStatus = "uploading" | "done" | "error";

export interface UploadFile {
  uid: string;
  name: string;
  size?: number;
  type?: string;
  status: UploadFileStatus;
  percent?: number;
  error?: string;
  originFileObj?: File;
}

export interface UploadCustomRequestOptions {
  file: File;
  uid: string;
  onProgress: (percent: number) => void;
  onSuccess: () => void;
  onError: (message: string) => void;
}

export interface UploadProps {
  multiple?: boolean;
  accept?: string;
  dragger?: boolean;
  fileList?: UploadFile[];
  defaultFileList?: UploadFile[];
  onChange?: (fileList: UploadFile[]) => void;
  onRemove?: (file: UploadFile) => boolean | void;
  customRequest?: (options: UploadCustomRequestOptions) => void;
  maxCount?: number;
  disabled?: boolean;
  showUploadList?: boolean;
  size?: ComponentSize;
  status?: FieldStatus;
  hint?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  id?: string;
}

function formatFileSize(bytes?: number): string {
  if (bytes === undefined || !Number.isFinite(bytes)) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function Upload({
  multiple = false,
  accept,
  dragger = false,
  fileList: controlledFileList,
  defaultFileList = [],
  onChange,
  onRemove,
  customRequest,
  maxCount,
  disabled = false,
  showUploadList = true,
  size: sizeProp,
  status,
  hint = "DROP TELEMETRY ARCHIVES OR CLICK TO BROWSE",
  children,
  className,
  id,
}: UploadProps) {
  const { size: configSize } = useSamaritanConfig();
  const size = sizeProp ?? configSize;
  const sz = CONTROL_SIZE[size];

  const [files, setFiles] = useControllableState<UploadFile[]>(
    controlledFileList,
    defaultFileList,
    onChange
  );

  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const uidCounterRef = useRef(0);
  const simulatedUidsRef = useRef<Set<string>>(new Set());
  const simTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const activeSimulated = simulatedUidsRef.current;
    return () => {
      if (simTimerRef.current) {
        clearInterval(simTimerRef.current);
        simTimerRef.current = null;
      }
      activeSimulated.clear();
    };
  }, []);

  const updateFileByUid = useCallback(
    (uid: string, patch: Partial<UploadFile>) => {
      setFiles((prev) =>
        prev.map((item) => (item.uid === uid ? { ...item, ...patch } : item))
      );
    },
    [setFiles]
  );

  const ensureSimulationLoop = useCallback(() => {
    if (simTimerRef.current) return;
    simTimerRef.current = setInterval(() => {
      if (simulatedUidsRef.current.size === 0) {
        if (simTimerRef.current) {
          clearInterval(simTimerRef.current);
          simTimerRef.current = null;
        }
        return;
      }

      let finishedAny = false;
      setFiles((prev) => {
        let changed = false;
        const next = prev.map((item) => {
          if (
            item.status !== "uploading" ||
            !simulatedUidsRef.current.has(item.uid)
          ) {
            return item;
          }
          changed = true;
          const nextPct = Math.min(100, (item.percent ?? 10) + 22);
          if (nextPct >= 100) {
            simulatedUidsRef.current.delete(item.uid);
            finishedAny = true;
            return { ...item, percent: 100, status: "done" as const };
          }
          return { ...item, percent: nextPct, status: "uploading" as const };
        });

        if (simulatedUidsRef.current.size === 0 && simTimerRef.current) {
          clearInterval(simTimerRef.current);
          simTimerRef.current = null;
        }
        return changed ? next : prev;
      });

      if (finishedAny) {
        samaritanAudio.play("lock");
      }
    }, 150);
  }, [setFiles]);

  const ingestFiles = useCallback(
    (incoming: FileList | File[]) => {
      if (disabled) return;
      const rawList = Array.from(incoming);
      if (rawList.length === 0) return;

      const selected = multiple ? rawList : rawList.slice(0, 1);
      samaritanAudio.play("click");

      const created: UploadFile[] = selected.map((file) => {
        uidCounterRef.current += 1;
        return {
          uid: `sam-upload-${uidCounterRef.current}`,
          name: file.name,
          size: file.size,
          type: file.type,
          status: "uploading",
          percent: 12,
          originFileObj: file,
        };
      });

      setFiles((prev) => {
        const merged = multiple ? [...prev, ...created] : created;
        if (maxCount !== undefined && maxCount > 0) {
          return merged.slice(-maxCount);
        }
        return merged;
      });

      let needsSimulation = false;
      for (const entry of created) {
        const rawFile = entry.originFileObj;
        if (customRequest && rawFile) {
          customRequest({
            file: rawFile,
            uid: entry.uid,
            onProgress: (percent) =>
              updateFileByUid(entry.uid, {
                percent: Math.min(100, Math.max(0, Math.round(percent))),
                status: "uploading",
              }),
            onSuccess: () => {
              samaritanAudio.play("lock");
              updateFileByUid(entry.uid, { percent: 100, status: "done" });
            },
            onError: (message) => {
              samaritanAudio.play("alert");
              updateFileByUid(entry.uid, { status: "error", error: message });
            },
          });
        } else {
          simulatedUidsRef.current.add(entry.uid);
          needsSimulation = true;
        }
      }

      if (needsSimulation) {
        ensureSimulationLoop();
      }
    },
    [
      disabled,
      multiple,
      maxCount,
      setFiles,
      customRequest,
      updateFileByUid,
      ensureSimulationLoop,
    ]
  );

  const handleRemove = (file: UploadFile) => {
    if (disabled) return;
    if (onRemove) {
      const verdict = onRemove(file);
      if (verdict === false) return;
    }
    simulatedUidsRef.current.delete(file.uid);
    samaritanAudio.play("click");
    setFiles((prev) => prev.filter((item) => item.uid !== file.uid));
  };

  const triggerPicker = () => {
    if (disabled) return;
    inputRef.current?.click();
  };

  const borderStatusClass =
    status === "error"
      ? "border-[var(--sam-error)]"
      : status === "warning"
        ? "border-[var(--sam-warning)]"
        : isDragging
          ? "border-[var(--sam-accent)]"
          : "border-[var(--sam-border-control)] hover:border-[var(--sam-border-control-hover)]";

  return (
    <div id={id} className={cn("w-full space-y-2.5", className)}>
      <input
        ref={inputRef}
        type="file"
        multiple={multiple}
        accept={accept}
        disabled={disabled}
        onChange={(e) => {
          if (e.target.files) {
            ingestFiles(e.target.files);
            e.target.value = "";
          }
        }}
        className="sr-only"
      />

      {dragger ? (
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled}
          onClick={triggerPicker}
          onKeyDown={(e) => {
            if (!disabled && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              triggerPicker();
            }
          }}
          onDragEnter={(e) => {
            e.preventDefault();
            if (!disabled) setIsDragging(true);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled && !isDragging) setIsDragging(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
            setIsDragging(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (!disabled && e.dataTransfer.files) {
              ingestFiles(e.dataTransfer.files);
            }
          }}
          className={cn(
            "sam-hatch group relative flex flex-col items-center justify-center gap-2 rounded-[var(--sam-radius-md)] border border-dashed px-6 py-7 text-center transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sam-accent)]",
            borderStatusClass,
            isDragging && "bg-[var(--sam-accent-soft)]",
            disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer"
          )}
        >
          {children ?? (
            <>
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-[var(--sam-radius-sm)] border transition-colors duration-150",
                  isDragging
                    ? "border-[var(--sam-accent)] bg-[var(--sam-accent)] text-white"
                    : "border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-accent-text)] group-hover:border-[var(--sam-accent-border)]"
                )}
              >
                <UploadCloud className="h-5 w-5" />
              </div>

              <div className="space-y-1">
                <p className="sam-font-display text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--sam-text-primary)]">
                  {isDragging ? "RELEASE TO INGEST PAYLOAD" : "UPLOAD PAYLOAD"}
                </p>
                <p className="sam-font-mono text-[11px] text-[var(--sam-text-secondary)]">
                  {hint}
                </p>
                {accept && (
                  <p className="sam-font-telemetry text-[10px] uppercase tracking-[0.06em] text-[var(--sam-text-tertiary)]">
                    ACCEPTED: {accept}
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      ) : children ? (
        <div
          onClick={triggerPicker}
          className={cn(
            "inline-block",
            disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer"
          )}
        >
          {children}
        </div>
      ) : (
        <motion.button
          type="button"
          disabled={disabled}
          whileTap={disabled ? undefined : { scale: 0.98 }}
          transition={SAMARITAN_SPRINGS.tactile}
          onClick={triggerPicker}
          className={cn(
            "inline-flex items-center justify-center gap-2 rounded-[var(--sam-radius-sm)] border bg-[var(--sam-bg-control)] font-medium text-[var(--sam-text-primary)] shadow-[var(--sam-shadow-sm)] transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sam-accent)]",
            sz.height,
            sz.px,
            sz.text,
            borderStatusClass,
            disabled
              ? "cursor-not-allowed opacity-55"
              : "cursor-pointer hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-accent-text)]"
          )}
        >
          <UploadCloud className={cn(sz.icon, "text-[var(--sam-accent-text)]")} />
          <span className="sam-font-sans">Select File{multiple ? "s" : ""}</span>
        </motion.button>
      )}

      {/* Animated File List — keep AnimatePresence permanently mounted so removing the last item still animates out */}
      {showUploadList && (
        <div className={cn("space-y-1.5", files.length === 0 && "empty:hidden")}>
          <AnimatePresence initial={false}>
            {files.map((file) => {
              const isUploading = file.status === "uploading";
              const isDone = file.status === "done";
              const isError = file.status === "error";
              const pct = file.percent ?? (isDone ? 100 : 0);

              return (
                <motion.div
                  key={file.uid}
                  layout
                  initial={{ opacity: 0, y: -6 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: SAMARITAN_SPRINGS.surface,
                  }}
                  exit={{
                    opacity: 0,
                    x: 12,
                    height: 0,
                    marginTop: 0,
                    paddingTop: 0,
                    paddingBottom: 0,
                    transition: SAMARITAN_TRANSITIONS.exitSurface,
                  }}
                  className={cn(
                    "overflow-hidden rounded-[var(--sam-radius-sm)] border bg-[var(--sam-bg-surface)] px-3 py-2",
                    isError
                      ? "border-[var(--sam-error-border)] bg-[var(--sam-error-soft)]"
                      : "border-[var(--sam-border-control)]"
                  )}
                >
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      {isUploading ? (
                        <Loader2 className="h-4 w-4 shrink-0 animate-sam-spin text-[var(--sam-accent-text)]" />
                      ) : isDone ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--sam-success)]" />
                      ) : isError ? (
                        <AlertCircle className="h-4 w-4 shrink-0 text-[var(--sam-error)]" />
                      ) : (
                        <FileText className="h-4 w-4 shrink-0 text-[var(--sam-text-tertiary)]" />
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="sam-font-sans truncate text-[13px] font-medium text-[var(--sam-text-primary)]">
                          {file.name}
                        </div>
                        <div className="flex items-center gap-2">
                          {file.size !== undefined && (
                            <span className="sam-font-telemetry text-[11px] text-[var(--sam-text-tertiary)]">
                              {formatFileSize(file.size)}
                            </span>
                          )}
                          {isUploading && (
                            <span className="sam-font-telemetry text-[11px] text-[var(--sam-accent-text)]">
                              {pct}%
                            </span>
                          )}
                          {isError && file.error && (
                            <span className="sam-font-sans truncate text-[11px] text-[var(--sam-error)]">
                              {file.error}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {!disabled && (
                      <button
                        type="button"
                        aria-label={`Remove ${file.name}`}
                        onClick={() => handleRemove(file)}
                        className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[var(--sam-radius-xs)] text-[var(--sam-text-tertiary)] transition-colors hover:bg-[var(--sam-bg-hover)] hover:text-[var(--sam-error)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Crimson Upload Progress Track */}
                  <AnimatePresence>
                    {isUploading && (
                      <motion.div
                        key={`progress-${file.uid}`}
                        initial={{ opacity: 0, scaleY: 0 }}
                        animate={{
                          opacity: 1,
                          scaleY: 1,
                          transition: SAMARITAN_TRANSITIONS.aperture,
                        }}
                        exit={{
                          opacity: 0,
                          scaleY: 0,
                          transition: SAMARITAN_TRANSITIONS.exit,
                        }}
                        className="mt-2 h-1.5 w-full overflow-hidden rounded-[var(--sam-radius-xs)] bg-[var(--sam-bg-control)]"
                      >
                        <motion.div
                          className="sam-shimmer-bar h-full rounded-[var(--sam-radius-xs)] bg-[var(--sam-accent)]"
                          initial={{ width: "8%" }}
                          animate={{ width: `${pct}%` }}
                          transition={SAMARITAN_TRANSITIONS.aperture}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
