"use client";

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Eye, EyeOff, Loader2, Search as SearchIcon, X } from "lucide-react";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import type { ComponentSize, FieldStatus } from "../../types";
import { CONTROL_SIZE, getStatusBorderClass, useControllableState } from "./_shared";

/* ==========================================================================
   INPUT
   ========================================================================== */

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "prefix"> {
  size?: ComponentSize;
  status?: FieldStatus;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  addonBefore?: React.ReactNode;
  addonAfter?: React.ReactNode;
  allowClear?: boolean;
  showCount?: boolean;
  onClear?: () => void;
  wrapperClassName?: string;
}

const InputBase = forwardRef<HTMLInputElement, InputProps>(function InputBase(
  {
    value: controlledValue,
    defaultValue = "",
    onChange,
    onClear,
    onFocus,
    onBlur,
    size: sizeProp,
    status,
    prefix,
    suffix,
    addonBefore,
    addonAfter,
    allowClear = false,
    showCount = false,
    maxLength,
    disabled = false,
    readOnly = false,
    className,
    wrapperClassName,
    type = "text",
    ...rest
  },
  forwardedRef
) {
  const { size: configSize } = useSamaritanConfig();
  const size = sizeProp ?? configSize;
  const sz = CONTROL_SIZE[size];

  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(forwardedRef, () => inputRef.current as HTMLInputElement);

  const [internalValue, setInternalValue] = useState<string>(() =>
    defaultValue != null ? String(defaultValue) : ""
  );
  const isControlled = controlledValue !== undefined;
  const valueStr = isControlled
    ? controlledValue != null
      ? String(controlledValue)
      : ""
    : internalValue;

  const [focused, setFocused] = useState(false);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) {
        setInternalValue(e.target.value);
      }
      onChange?.(e);
    },
    [isControlled, onChange]
  );

  const handleClear = useCallback(() => {
    if (disabled || readOnly) return;
    samaritanAudio.play("click");
    if (!isControlled) {
      setInternalValue("");
    }
    onClear?.();
    if (inputRef.current && onChange) {
      const nativeSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        "value"
      )?.set;
      nativeSetter?.call(inputRef.current, "");
      const syntheticEvent = new Event("input", { bubbles: true });
      inputRef.current.dispatchEvent(syntheticEvent);
      onChange({
        target: inputRef.current,
        currentTarget: inputRef.current,
      } as React.ChangeEvent<HTMLInputElement>);
    }
    inputRef.current?.focus();
  }, [disabled, readOnly, isControlled, onClear, onChange]);

  const showClearBtn = allowClear && !disabled && !readOnly && valueStr.length > 0;
  const atLimit = maxLength !== undefined && valueStr.length >= maxLength;

  const inputBox = (
    <div
      data-focused={focused ? "true" : undefined}
      className={cn(
        "sam-focus-underline relative flex w-full items-center gap-2 border bg-[var(--sam-bg-input)] shadow-[var(--sam-shadow-input)] transition-colors duration-150",
        !addonBefore && "rounded-l-[var(--sam-radius-sm)]",
        !addonAfter && "rounded-r-[var(--sam-radius-sm)]",
        sz.height,
        sz.px,
        getStatusBorderClass(status),
        disabled &&
          "cursor-not-allowed bg-[var(--sam-bg-subtle)] text-[var(--sam-text-disabled)] opacity-75 shadow-none hover:border-[var(--sam-border-control)]",
        addonBefore && "border-l-0",
        addonAfter && "border-r-0",
        !addonBefore && !addonAfter && wrapperClassName
      )}
    >
      {prefix && (
        <span className="flex shrink-0 items-center text-[var(--sam-text-tertiary)]">
          {prefix}
        </span>
      )}

      <input
        ref={inputRef}
        type={type}
        value={valueStr}
        onChange={handleChange}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        maxLength={maxLength}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={status === "error" || undefined}
        className={cn(
          "sam-font-sans h-full w-full min-w-0 bg-transparent text-[var(--sam-text-primary)] placeholder:text-[var(--sam-text-tertiary)] focus:outline-none disabled:cursor-not-allowed disabled:text-[var(--sam-text-disabled)]",
          sz.text,
          className
        )}
        {...rest}
      />

      {showClearBtn && (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Clear input"
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleClear}
          className="flex shrink-0 items-center justify-center p-0.5 text-[var(--sam-text-tertiary)] transition-colors hover:text-[var(--sam-text-primary)]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}

      {showCount && (
        <span
          className={cn(
            "sam-font-telemetry shrink-0 text-[11px] leading-none",
            atLimit ? "text-[var(--sam-accent)]" : "text-[var(--sam-text-tertiary)]"
          )}
        >
          {valueStr.length}
          {maxLength !== undefined ? `/${maxLength}` : ""}
        </span>
      )}

      {suffix && (
        <span className="flex shrink-0 items-center text-[var(--sam-text-tertiary)]">
          {suffix}
        </span>
      )}
    </div>
  );

  if (!addonBefore && !addonAfter) {
    return inputBox;
  }

  return (
    <div className={cn("flex w-full items-stretch", wrapperClassName)}>
      {addonBefore && (
        <span
          className={cn(
            "sam-font-mono flex shrink-0 items-center rounded-l-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-header)] px-2.5 text-[11px] uppercase tracking-[0.06em] text-[var(--sam-text-secondary)]",
            sz.height
          )}
        >
          {addonBefore}
        </span>
      )}
      <div className="min-w-0 flex-1">{inputBox}</div>
      {addonAfter && (
        <span
          className={cn(
            "sam-font-mono flex shrink-0 items-center rounded-r-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-header)] px-2.5 text-[11px] uppercase tracking-[0.06em] text-[var(--sam-text-secondary)]",
            sz.height
          )}
        >
          {addonAfter}
        </span>
      )}
    </div>
  );
});

/* ==========================================================================
   TEXTAREA
   ========================================================================== */

export interface TextAreaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "size"> {
  size?: ComponentSize;
  status?: FieldStatus;
  autoSize?: boolean | { minRows?: number; maxRows?: number };
  showCount?: boolean;
  allowClear?: boolean;
  onClear?: () => void;
  wrapperClassName?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  function TextArea(
    {
      value: controlledValue,
      defaultValue = "",
      onChange,
      onClear,
      onFocus,
      onBlur,
      size: sizeProp,
      status,
      autoSize = false,
      showCount = false,
      allowClear = false,
      maxLength,
      rows = 3,
      disabled = false,
      readOnly = false,
      className,
      wrapperClassName,
      ...rest
    },
    forwardedRef
  ) {
    const { size: configSize } = useSamaritanConfig();
    const size = sizeProp ?? configSize;
    const sz = CONTROL_SIZE[size];

    const textareaRef = useRef<HTMLTextAreaElement>(null);
    useImperativeHandle(
      forwardedRef,
      () => textareaRef.current as HTMLTextAreaElement
    );

    const [internalValue, setInternalValue] = useState<string>(() =>
      defaultValue != null ? String(defaultValue) : ""
    );
    const isControlled = controlledValue !== undefined;
    const valueStr = isControlled
      ? controlledValue != null
        ? String(controlledValue)
        : ""
      : internalValue;

    const [focused, setFocused] = useState(false);

    const resize = useCallback(() => {
      const el = textareaRef.current;
      if (!el || !autoSize) return;
      const lineHeight = size === "sm" ? 18 : size === "lg" ? 22 : 20;
      const paddingY = 16;
      const minRows =
        typeof autoSize === "object" && autoSize.minRows ? autoSize.minRows : rows;
      const maxRows =
        typeof autoSize === "object" && autoSize.maxRows ? autoSize.maxRows : undefined;

      el.style.height = "auto";
      const minHeight = minRows * lineHeight + paddingY;
      const maxHeight = maxRows ? maxRows * lineHeight + paddingY : Infinity;
      const nextHeight = Math.min(Math.max(el.scrollHeight, minHeight), maxHeight);
      el.style.height = `${nextHeight}px`;
      el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden";
    }, [autoSize, rows, size]);

    useEffect(() => {
      resize();
    }, [valueStr, resize]);

    const handleChange = useCallback(
      (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        if (!isControlled) {
          setInternalValue(e.target.value);
        }
        onChange?.(e);
      },
      [isControlled, onChange]
    );

    const handleClear = useCallback(() => {
      if (disabled || readOnly) return;
      samaritanAudio.play("click");
      if (!isControlled) {
        setInternalValue("");
      }
      onClear?.();
      if (textareaRef.current && onChange) {
        const nativeSetter = Object.getOwnPropertyDescriptor(
          window.HTMLTextAreaElement.prototype,
          "value"
        )?.set;
        nativeSetter?.call(textareaRef.current, "");
        onChange({
          target: textareaRef.current,
          currentTarget: textareaRef.current,
        } as React.ChangeEvent<HTMLTextAreaElement>);
      }
      textareaRef.current?.focus();
    }, [disabled, readOnly, isControlled, onClear, onChange]);

    const atLimit = maxLength !== undefined && valueStr.length >= maxLength;
    const showClearBtn = allowClear && !disabled && !readOnly && valueStr.length > 0;

    return (
      <div
        data-focused={focused ? "true" : undefined}
        className={cn(
          "sam-focus-underline relative w-full rounded-[var(--sam-radius-sm)] border bg-[var(--sam-bg-input)] shadow-[var(--sam-shadow-input)] transition-colors duration-150",
          getStatusBorderClass(status),
          disabled &&
            "cursor-not-allowed bg-[var(--sam-bg-subtle)] opacity-75 shadow-none hover:border-[var(--sam-border-control)]",
          wrapperClassName
        )}
      >
        <textarea
          ref={textareaRef}
          value={valueStr}
          rows={typeof autoSize === "object" && autoSize.minRows ? autoSize.minRows : rows}
          maxLength={maxLength}
          disabled={disabled}
          readOnly={readOnly}
          onChange={handleChange}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          aria-invalid={status === "error" || undefined}
          className={cn(
            "sam-font-sans block w-full resize-y bg-transparent px-3 py-2 text-[var(--sam-text-primary)] placeholder:text-[var(--sam-text-tertiary)] focus:outline-none disabled:cursor-not-allowed disabled:text-[var(--sam-text-disabled)]",
            sz.text,
            autoSize && "resize-none",
            showClearBtn && "pr-8",
            showCount && "pb-6",
            className
          )}
          {...rest}
        />

        {showClearBtn && (
          <button
            type="button"
            tabIndex={-1}
            aria-label="Clear text"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleClear}
            className="absolute right-2 top-2 p-0.5 text-[var(--sam-text-tertiary)] transition-colors hover:text-[var(--sam-text-primary)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        {showCount && (
          <div
            className={cn(
              "sam-font-telemetry pointer-events-none absolute bottom-1.5 right-2.5 text-[11px] leading-none",
              atLimit ? "text-[var(--sam-accent)]" : "text-[var(--sam-text-tertiary)]"
            )}
          >
            {valueStr.length}
            {maxLength !== undefined ? ` / ${maxLength}` : ""}
          </div>
        )}
      </div>
    );
  }
);

/* ==========================================================================
   PASSWORD
   ========================================================================== */

export interface PasswordProps extends Omit<InputProps, "type"> {
  visibilityToggle?: boolean;
  defaultVisible?: boolean;
  visible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
}

export const Password = forwardRef<HTMLInputElement, PasswordProps>(
  function Password(
    {
      visibilityToggle = true,
      defaultVisible = false,
      visible: controlledVisible,
      onVisibleChange,
      suffix,
      disabled,
      ...rest
    },
    ref
  ) {
    const [visible, setVisible] = useControllableState<boolean>(
      controlledVisible,
      defaultVisible,
      onVisibleChange
    );

    const toggleButton = visibilityToggle ? (
      <button
        type="button"
        tabIndex={-1}
        disabled={disabled}
        aria-label={visible ? "Hide password" : "Show password"}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          samaritanAudio.play("click");
          setVisible((v) => !v);
        }}
        className="flex items-center justify-center p-0.5 text-[var(--sam-text-tertiary)] transition-colors hover:text-[var(--sam-text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    ) : null;

    return (
      <InputBase
        ref={ref}
        type={visible ? "text" : "password"}
        disabled={disabled}
        suffix={
          suffix || toggleButton ? (
            <span className="flex items-center gap-1.5">
              {suffix}
              {toggleButton}
            </span>
          ) : undefined
        }
        {...rest}
      />
    );
  }
);

/* ==========================================================================
   SEARCH
   ========================================================================== */

export interface SearchProps extends InputProps {
  onSearch?: (value: string) => void;
  loading?: boolean;
  enterButton?: boolean | React.ReactNode;
}

export const Search = forwardRef<HTMLInputElement, SearchProps>(function Search(
  {
    value: controlledValue,
    defaultValue = "",
    onChange,
    onSearch,
    onKeyDown,
    loading = false,
    enterButton = true,
    size: sizeProp,
    disabled = false,
    wrapperClassName,
    ...rest
  },
  ref
) {
  const { size: configSize } = useSamaritanConfig();
  const size = sizeProp ?? configSize;
  const sz = CONTROL_SIZE[size];

  const [internalVal, setInternalVal] = useState<string>(() =>
    defaultValue != null ? String(defaultValue) : ""
  );
  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled
    ? controlledValue != null
      ? String(controlledValue)
      : ""
    : internalVal;

  const triggerSearch = useCallback(() => {
    if (disabled || loading) return;
    samaritanAudio.play("lock");
    onSearch?.(currentValue);
  }, [disabled, loading, onSearch, currentValue]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) setInternalVal(e.target.value);
      onChange?.(e);
    },
    [isControlled, onChange]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        triggerSearch();
      }
      onKeyDown?.(e);
    },
    [triggerSearch, onKeyDown]
  );

  return (
    <div className={cn("flex w-full items-stretch", wrapperClassName)}>
      <div className="min-w-0 flex-1">
        <InputBase
          ref={ref}
          value={currentValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          size={size}
          disabled={disabled}
          prefix={
            !enterButton ? <SearchIcon className={sz.icon} /> : rest.prefix
          }
          wrapperClassName={enterButton ? "rounded-r-none" : undefined}
          {...rest}
        />
      </div>

      {enterButton && (
        <button
          type="button"
          disabled={disabled || loading}
          onClick={triggerSearch}
          aria-label="Search"
          className={cn(
            "sam-font-mono flex shrink-0 items-center justify-center gap-1.5 rounded-r-[var(--sam-radius-sm)] border border-l-0 border-[var(--sam-border-control)] bg-[var(--sam-bg-inverse)] px-3.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--sam-text-inverse)] transition-colors duration-150 hover:border-[var(--sam-accent)] hover:bg-[var(--sam-accent)] hover:text-white active:bg-[var(--sam-accent-active)] disabled:cursor-not-allowed disabled:opacity-50",
            sz.height
          )}
        >
          {loading ? (
            <Loader2 className={cn(sz.icon, "animate-sam-spin")} />
          ) : typeof enterButton === "boolean" ? (
            <SearchIcon className={sz.icon} />
          ) : (
            enterButton
          )}
        </button>
      )}
    </div>
  );
});

/* ==========================================================================
   OTP (SEGMENTED SINGLE-CHAR CODE INPUT)
   ========================================================================== */

export interface OTPProps {
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  size?: ComponentSize;
  status?: FieldStatus;
  disabled?: boolean;
  mask?: boolean | string;
  inputMode?: "text" | "numeric";
  separator?: React.ReactNode | ((index: number) => React.ReactNode);
  className?: string;
  id?: string;
  onBlur?: () => void;
}

export function OTP({
  length = 6,
  value: controlledValue,
  defaultValue = "",
  onChange,
  onComplete,
  size: sizeProp,
  status,
  disabled = false,
  mask = false,
  inputMode = "text",
  separator,
  className,
  id,
  onBlur,
}: OTPProps) {
  const { size: configSize } = useSamaritanConfig();
  const size = sizeProp ?? configSize;
  const clampedLength = Math.max(1, Math.min(12, length));

  const [value, setValue] = useControllableState<string>(
    controlledValue,
    defaultValue.slice(0, clampedLength),
    onChange
  );

  const [focusedIdx, setFocusedIdx] = useState<number | null>(null);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const chars = Array.from({ length: clampedLength }, (_, i) => value[i] ?? "");

  const boxSizeClass =
    size === "sm"
      ? "h-8 w-8 text-[13px]"
      : size === "lg"
      ? "h-12 w-11 text-[18px]"
      : "h-10 w-9 text-[15px]";

  const commitChars = useCallback(
    (nextChars: string[]) => {
      const next = nextChars.join("").slice(0, clampedLength);
      setValue(next);
      if (next.length === clampedLength && !nextChars.includes("")) {
        samaritanAudio.play("lock");
        onComplete?.(next);
      }
    },
    [clampedLength, setValue, onComplete]
  );

  const filterChar = useCallback(
    (raw: string) => {
      if (inputMode === "numeric") {
        return raw.replace(/\D/g, "");
      }
      return raw.replace(/\s/g, "");
    },
    [inputMode]
  );

  const handleInputChange = (index: number, raw: string) => {
    if (disabled) return;
    const cleaned = filterChar(raw);
    if (!cleaned) return;

    samaritanAudio.play("keystroke");
    const nextChars = [...chars];
    const spread = cleaned.split("");
    let cursor = index;
    for (const ch of spread) {
      if (cursor >= clampedLength) break;
      nextChars[cursor] = ch;
      cursor += 1;
    }
    commitChars(nextChars);
    const nextFocus = Math.min(cursor, clampedLength - 1);
    inputRefs.current[nextFocus]?.focus();
    inputRefs.current[nextFocus]?.select();
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (disabled) return;
    if (e.key === "Backspace") {
      e.preventDefault();
      samaritanAudio.play("keystroke");
      const nextChars = [...chars];
      if (nextChars[index]) {
        nextChars[index] = "";
        commitChars(nextChars);
      } else if (index > 0) {
        nextChars[index - 1] = "";
        commitChars(nextChars);
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < clampedLength - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    } else if (e.key === "Delete") {
      e.preventDefault();
      const nextChars = [...chars];
      nextChars[index] = "";
      commitChars(nextChars);
    }
  };

  const handlePaste = (
    index: number,
    e: React.ClipboardEvent<HTMLInputElement>
  ) => {
    e.preventDefault();
    if (disabled) return;
    const text = filterChar(e.clipboardData.getData("text"));
    if (!text) return;
    samaritanAudio.play("keystroke");
    const nextChars = [...chars];
    let cursor = index;
    for (const ch of text.split("")) {
      if (cursor >= clampedLength) break;
      nextChars[cursor] = ch;
      cursor += 1;
    }
    commitChars(nextChars);
    const nextFocus = Math.min(cursor, clampedLength - 1);
    inputRefs.current[nextFocus]?.focus();
  };

  const maskChar = typeof mask === "string" ? mask : "•";

  return (
    <div
      id={id}
      role="group"
      aria-label="One-time verification code"
      className={cn("inline-flex items-center gap-1.5", className)}
    >
      {chars.map((ch, idx) => {
        const displayVal = mask && ch ? maskChar : ch;
        const sep =
          idx < clampedLength - 1 && separator
            ? typeof separator === "function"
              ? separator(idx)
              : separator
            : null;

        return (
          <React.Fragment key={idx}>
            <div
              data-focused={focusedIdx === idx ? "true" : undefined}
              className={cn(
                "sam-focus-underline relative rounded-[var(--sam-radius-sm)] border bg-[var(--sam-bg-input)] shadow-[var(--sam-shadow-input)] transition-colors duration-150",
                getStatusBorderClass(status),
                ch && !status && "border-[var(--sam-border-control-hover)]",
                disabled &&
                  "cursor-not-allowed bg-[var(--sam-bg-subtle)] opacity-60 shadow-none"
              )}
            >
              <input
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                type="text"
                inputMode={inputMode === "numeric" ? "numeric" : "text"}
                autoComplete={idx === 0 ? "one-time-code" : "off"}
                aria-label={`Code character ${idx + 1} of ${clampedLength}`}
                value={displayVal}
                disabled={disabled}
                onChange={(e) => handleInputChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                onPaste={(e) => handlePaste(idx, e)}
                onFocus={(e) => {
                  setFocusedIdx(idx);
                  e.currentTarget.select();
                }}
                onBlur={() => {
                  setFocusedIdx(null);
                  onBlur?.();
                }}
                className={cn(
                  "sam-font-telemetry block bg-transparent text-center font-semibold uppercase text-[var(--sam-text-primary)] caret-[var(--sam-accent)] focus:outline-none disabled:cursor-not-allowed disabled:text-[var(--sam-text-disabled)]",
                  boxSizeClass
                )}
              />
            </div>
            {sep && (
              <span className="sam-font-mono select-none px-0.5 text-[var(--sam-text-tertiary)]">
                {sep}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/* ==========================================================================
   COMPOUND EXPORT
   ========================================================================== */

export const Input = Object.assign(InputBase, {
  TextArea,
  Password,
  Search,
  OTP,
});
