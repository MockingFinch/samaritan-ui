"use client";

import React, {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useMemo,
} from "react";
import { motion } from "framer-motion";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_SPRINGS } from "../../tokens/motion";
import { useControllableState } from "./_shared";

/* ==========================================================================
   CHECKBOX GROUP CONTEXT
   ========================================================================== */

interface CheckboxGroupContextValue {
  values: Array<string | number>;
  disabled?: boolean;
  name?: string;
  toggleValue: (val: string | number) => void;
}

const CheckboxGroupContext = createContext<CheckboxGroupContextValue | null>(
  null
);

/* ==========================================================================
   CHECKBOX
   ========================================================================== */

export interface CheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  value?: string | number;
  name?: string;
  id?: string;
  onChange?: (
    checked: boolean,
    event: React.ChangeEvent<HTMLInputElement>
  ) => void;
  children?: React.ReactNode;
  className?: string;
}

const CheckboxBase = forwardRef<HTMLInputElement, CheckboxProps>(
  function CheckboxBase(
    {
      checked: controlledChecked,
      defaultChecked = false,
      indeterminate = false,
      disabled: disabledProp = false,
      value,
      name: nameProp,
      id,
      onChange,
      children,
      className,
    },
    ref
  ) {
    const group = useContext(CheckboxGroupContext);
    const inGroup = group !== null && value !== undefined;

    const [localChecked, setLocalChecked] = useControllableState<boolean>(
      controlledChecked,
      defaultChecked
    );

    const isChecked = inGroup ? group.values.includes(value) : localChecked;
    const disabled = disabledProp || Boolean(group?.disabled);
    const name = nameProp ?? group?.name;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (disabled) return;
      samaritanAudio.play("click");
      if (inGroup) {
        group.toggleValue(value);
      } else {
        setLocalChecked(e.target.checked);
      }
      onChange?.(e.target.checked, e);
    };

    const filled = isChecked || indeterminate;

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
            type="checkbox"
            checked={isChecked}
            disabled={disabled}
            aria-checked={indeterminate ? "mixed" : isChecked}
            onChange={handleChange}
            className="peer sr-only"
          />
          <span
            className={cn(
              "flex h-4 w-4 items-center justify-center rounded-[var(--sam-radius-xs)] border transition-colors duration-150 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--sam-accent)]",
              filled
                ? "border-[var(--sam-accent)] bg-[var(--sam-accent)]"
                : "border-[var(--sam-border-control)] bg-[var(--sam-bg-input)] shadow-[var(--sam-shadow-input)] group-hover:border-[var(--sam-accent-text)]"
            )}
          >
            <svg
              viewBox="0 0 14 14"
              fill="none"
              className="h-3 w-3 overflow-visible"
              aria-hidden="true"
            >
              {indeterminate ? (
                <motion.line
                  key="indeterminate"
                  x1="3"
                  y1="7"
                  x2="11"
                  y2="7"
                  stroke="#FFFFFF"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  initial={{ scaleX: 0, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={SAMARITAN_SPRINGS.tactile}
                  style={{ transformOrigin: "7px 7px" }}
                />
              ) : (
                <motion.path
                  key="check"
                  d="M2.6 7.3L5.6 10.3L11.4 3.7"
                  stroke="#FFFFFF"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={false}
                  animate={{
                    pathLength: isChecked ? 1 : 0,
                    opacity: isChecked ? 1 : 0,
                  }}
                  transition={SAMARITAN_SPRINGS.tactile}
                />
              )}
            </svg>
          </span>
        </span>
        {children !== undefined && (
          <span className="sam-font-sans text-[13px] leading-snug text-[var(--sam-text-primary)]">
            {children}
          </span>
        )}
      </label>
    );
  }
);

/* ==========================================================================
   CHECKBOX GROUP
   ========================================================================== */

export interface CheckboxOption {
  label: React.ReactNode;
  value: string | number;
  disabled?: boolean;
}

export interface CheckboxGroupProps {
  options?: Array<string | number | CheckboxOption>;
  value?: Array<string | number>;
  defaultValue?: Array<string | number>;
  onChange?: (checkedValues: Array<string | number>) => void;
  disabled?: boolean;
  direction?: "horizontal" | "vertical";
  name?: string;
  children?: React.ReactNode;
  className?: string;
  id?: string;
}

export function CheckboxGroup({
  options,
  value: controlledValue,
  defaultValue = [],
  onChange,
  disabled = false,
  direction = "horizontal",
  name,
  children,
  className,
  id,
}: CheckboxGroupProps) {
  const [values, setValues] = useControllableState<Array<string | number>>(
    controlledValue,
    defaultValue,
    onChange
  );

  const toggleValue = useCallback(
    (val: string | number) => {
      setValues((prev) =>
        prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
      );
    },
    [setValues]
  );

  const ctx = useMemo<CheckboxGroupContextValue>(
    () => ({ values, disabled, name, toggleValue }),
    [values, disabled, name, toggleValue]
  );

  return (
    <CheckboxGroupContext.Provider value={ctx}>
      <div
        id={id}
        role="group"
        className={cn(
          "flex",
          direction === "vertical"
            ? "flex-col gap-2.5"
            : "flex-row flex-wrap items-center gap-x-5 gap-y-2",
          className
        )}
      >
        {options
          ? options.map((opt) => {
              const normalized: CheckboxOption =
                typeof opt === "object" && opt !== null
                  ? opt
                  : { label: String(opt), value: opt };
              return (
                <CheckboxBase
                  key={String(normalized.value)}
                  value={normalized.value}
                  disabled={normalized.disabled}
                >
                  {normalized.label}
                </CheckboxBase>
              );
            })
          : children}
      </div>
    </CheckboxGroupContext.Provider>
  );
}

export const Checkbox = Object.assign(CheckboxBase, {
  Group: CheckboxGroup,
});
