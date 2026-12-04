"use client";

import React, {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useId,
  useMemo,
} from "react";
import { motion } from "framer-motion";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_SPRINGS } from "../../tokens/motion";
import type { ComponentSize, FieldStatus } from "../../types";
import { CONTROL_SIZE, useControllableState } from "./_shared";

export type RadioValue = string | number;

/* ==========================================================================
   RADIO GROUP CONTEXT
   ========================================================================== */

interface RadioGroupContextValue {
  value: RadioValue | undefined;
  disabled?: boolean;
  name: string;
  optionType: "default" | "button";
  buttonStyle: "outline" | "solid";
  size: ComponentSize;
  layoutId: string;
  selectValue: (val: RadioValue) => void;
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

/* ==========================================================================
   RADIO
   ========================================================================== */

export interface RadioProps {
  checked?: boolean;
  defaultChecked?: boolean;
  value?: RadioValue;
  disabled?: boolean;
  name?: string;
  id?: string;
  onChange?: (
    checked: boolean,
    event: React.ChangeEvent<HTMLInputElement>
  ) => void;
  children?: React.ReactNode;
  className?: string;
}

const RadioBase = forwardRef<HTMLInputElement, RadioProps>(function RadioBase(
  {
    checked: controlledChecked,
    defaultChecked = false,
    value,
    disabled: disabledProp = false,
    name: nameProp,
    id,
    onChange,
    children,
    className,
  },
  ref
) {
  const group = useContext(RadioGroupContext);
  const inGroup = group !== null && value !== undefined;

  const [localChecked, setLocalChecked] = useControllableState<boolean>(
    controlledChecked,
    defaultChecked
  );

  const isChecked = inGroup ? group.value === value : localChecked;
  const disabled = disabledProp || Boolean(group?.disabled);
  const name = nameProp ?? group?.name;

  if (inGroup && group.optionType === "button") {
    return (
      <RadioButton
        ref={ref}
        value={value}
        disabled={disabledProp}
        id={id}
        className={className}
      >
        {children}
      </RadioButton>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    samaritanAudio.play("click");
    if (inGroup) {
      group.selectValue(value);
    } else {
      setLocalChecked(e.target.checked);
    }
    onChange?.(e.target.checked, e);
  };

  return (
    <label
      className={cn(
        "group inline-flex select-none items-center gap-2.5",
        disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer",
        className
      )}
    >
      <span className="relative inline-flex h-4 w-4 shrink-0 items-center justify-center">
        <input
          ref={ref}
          id={id}
          name={name}
          type="radio"
          checked={isChecked}
          disabled={disabled}
          onChange={handleChange}
          className="peer sr-only"
        />
        <span
          className={cn(
            "relative flex h-4 w-4 items-center justify-center rounded-full border transition-colors duration-150 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--sam-accent)]",
            isChecked
              ? "border-[var(--sam-accent)] bg-[var(--sam-accent-soft)]"
              : "border-[var(--sam-border-control)] bg-[var(--sam-bg-input)] shadow-[var(--sam-shadow-input)] group-hover:border-[var(--sam-accent-text)]"
          )}
        >
          <motion.span
            initial={false}
            animate={{
              scale: isChecked ? 1 : 0,
              opacity: isChecked ? 1 : 0,
            }}
            transition={SAMARITAN_SPRINGS.tactile}
            className="block h-2 w-2 rounded-full bg-[var(--sam-accent)] shadow-[0_0_6px_var(--sam-accent-glow)]"
          />
        </span>
      </span>

      {children !== undefined && (
        <span className="sam-font-sans text-[13px] leading-snug text-[var(--sam-text-primary)]">
          {children}
        </span>
      )}
    </label>
  );
});

/* ==========================================================================
   RADIO BUTTON
   ========================================================================== */

export interface RadioButtonProps {
  value: RadioValue;
  disabled?: boolean;
  id?: string;
  children?: React.ReactNode;
  className?: string;
}

export const RadioButton = forwardRef<HTMLInputElement, RadioButtonProps>(
  function RadioButton(
    { value, disabled: disabledProp = false, id, children, className },
    ref
  ) {
    const group = useContext(RadioGroupContext);
    const { size: configSize } = useSamaritanConfig();
    const size = group?.size ?? configSize;
    const sz = CONTROL_SIZE[size];
    const isChecked = group ? group.value === value : false;
    const disabled = disabledProp || Boolean(group?.disabled);
    const buttonStyle = group?.buttonStyle ?? "outline";
    const isSolid = buttonStyle === "solid";

    const innerHeight =
      size === "sm" ? "h-[22px] px-2.5 text-[11px]" : size === "lg" ? "h-[36px] px-4 text-[13px]" : "h-[30px] px-3 text-[12px]";

    return (
      <label
        className={cn(
          "relative inline-flex select-none items-center justify-center rounded-[var(--sam-radius-xs)] font-medium transition-colors duration-150",
          innerHeight,
          disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer",
          isChecked
            ? isSolid
              ? "text-white"
              : "text-[var(--sam-accent-text)]"
            : "text-[var(--sam-text-secondary)] hover:text-[var(--sam-text-primary)]",
          className
        )}
      >
        <input
          ref={ref}
          id={id}
          type="radio"
          name={group?.name}
          checked={isChecked}
          disabled={disabled}
          onChange={() => {
            if (disabled || !group) return;
            samaritanAudio.play("click");
            group.selectValue(value);
          }}
          className="peer sr-only"
        />

        {/* Shared-layout sliding highlight pill */}
        {isChecked && group && (
          <motion.span
            layoutId={group.layoutId}
            transition={SAMARITAN_SPRINGS.indicator}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 rounded-[var(--sam-radius-xs)]",
              isSolid
                ? "border border-[var(--sam-accent)] bg-[var(--sam-accent)] shadow-[var(--sam-shadow-sm)]"
                : "border border-[var(--sam-accent-border)] bg-[var(--sam-bg-control)] shadow-[var(--sam-shadow-sm)]"
            )}
          >
            {!isSolid && (
              <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[var(--sam-accent)]" />
            )}
          </motion.span>
        )}

        <span
          className={cn(
            "sam-font-sans relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap peer-focus-visible:underline",
            sz.text
          )}
        >
          {children}
        </span>
      </label>
    );
  }
);

/* ==========================================================================
   RADIO GROUP
   ========================================================================== */

export interface RadioOption {
  label: React.ReactNode;
  value: RadioValue;
  disabled?: boolean;
}

export interface RadioGroupProps {
  options?: Array<RadioValue | RadioOption>;
  value?: RadioValue;
  defaultValue?: RadioValue;
  onChange?: (value: RadioValue) => void;
  optionType?: "default" | "button";
  buttonStyle?: "outline" | "solid";
  size?: ComponentSize;
  direction?: "horizontal" | "vertical";
  disabled?: boolean;
  status?: FieldStatus;
  name?: string;
  children?: React.ReactNode;
  className?: string;
  id?: string;
}

export function RadioGroup({
  options,
  value: controlledValue,
  defaultValue,
  onChange,
  optionType = "default",
  buttonStyle = "outline",
  size: sizeProp,
  direction = "horizontal",
  disabled = false,
  status,
  name: nameProp,
  children,
  className,
  id,
}: RadioGroupProps) {
  const { size: configSize } = useSamaritanConfig();
  const size = sizeProp ?? configSize;
  const generatedId = useId();
  const groupName = nameProp ?? `sam-radio-${generatedId}`;
  const layoutId = `sam-radio-active-${generatedId}`;

  const [value, setValue] = useControllableState<RadioValue | undefined>(
    controlledValue,
    defaultValue,
    (next) => {
      if (next !== undefined) {
        onChange?.(next);
      }
    }
  );

  const selectValue = useCallback(
    (next: RadioValue) => {
      setValue(next);
    },
    [setValue]
  );

  const ctx = useMemo<RadioGroupContextValue>(
    () => ({
      value,
      disabled,
      name: groupName,
      optionType,
      buttonStyle,
      size,
      layoutId,
      selectValue,
    }),
    [value, disabled, groupName, optionType, buttonStyle, size, layoutId, selectValue]
  );

  const isButtonGroup = optionType === "button";

  return (
    <RadioGroupContext.Provider value={ctx}>
      <div
        id={id}
        role="radiogroup"
        aria-invalid={status === "error" || undefined}
        className={cn(
          isButtonGroup
            ? cn(
                "inline-flex flex-wrap items-center gap-0.5 rounded-[var(--sam-radius-sm)] border bg-[var(--sam-bg-input)] p-[3px] shadow-[var(--sam-shadow-input)]",
                status === "error"
                  ? "border-[var(--sam-error)]"
                  : status === "warning"
                    ? "border-[var(--sam-warning)]"
                    : "border-[var(--sam-border-control)]"
              )
            : cn(
                "flex",
                direction === "vertical"
                  ? "flex-col gap-2.5"
                  : "flex-row flex-wrap items-center gap-x-5 gap-y-2"
              ),
          className
        )}
      >
        {options
          ? options.map((opt) => {
              const normalized: RadioOption =
                typeof opt === "object" && opt !== null
                  ? opt
                  : { label: String(opt), value: opt };
              return isButtonGroup ? (
                <RadioButton
                  key={String(normalized.value)}
                  value={normalized.value}
                  disabled={normalized.disabled}
                >
                  {normalized.label}
                </RadioButton>
              ) : (
                <RadioBase
                  key={String(normalized.value)}
                  value={normalized.value}
                  disabled={normalized.disabled}
                >
                  {normalized.label}
                </RadioBase>
              );
            })
          : children}
      </div>
    </RadioGroupContext.Provider>
  );
}

export const Radio = Object.assign(RadioBase, {
  Group: RadioGroup,
  Button: RadioButton,
});
