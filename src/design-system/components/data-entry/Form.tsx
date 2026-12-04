"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle } from "lucide-react";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_TRANSITIONS } from "../../tokens/motion";
import type { ComponentSize, FieldStatus } from "../../types";

/* ==========================================================================
   TYPES & RULE ENGINE
   ========================================================================== */

export type FormLayout = "vertical" | "horizontal" | "inline";

export type FormErrors = Record<string, string | undefined>;

export interface FormRule {
  required?: boolean;
  message?: string;
  min?: number;
  max?: number;
  pattern?: RegExp;
  validator?: (
    value: unknown,
    values?: Record<string, unknown>
  ) => string | null | undefined | Promise<string | null | undefined>;
}

export interface FormErrorField {
  name: string;
  error: string;
}

export interface FormFinishFailedInfo<T extends Record<string, unknown>> {
  values: T;
  errorFields: FormErrorField[];
}

export interface FormInstance<
  T extends Record<string, unknown> = Record<string, unknown>,
> {
  getFieldValue: <K extends keyof T & string>(name: K) => T[K];
  getFieldsValue: () => T;
  setFieldValue: <K extends keyof T & string>(name: K, value: T[K]) => void;
  setFieldsValue: (partial: Partial<T>) => void;
  getFieldError: (name: string) => string | undefined;
  getFieldsError: () => FormErrors;
  setFieldError: (name: string, error: string | undefined) => void;
  validateField: (name: string) => Promise<string | null>;
  validateFields: () => Promise<T>;
  resetFields: () => void;
  submit: () => void;
  /** @internal */
  _internal: InternalFormStore<T>;
}

interface FormCallbacks<T extends Record<string, unknown>> {
  onFinish?: (values: T) => void;
  onFinishFailed?: (info: FormFinishFailedInfo<T>) => void;
  onValuesChange?: (changedValues: Partial<T>, allValues: T) => void;
}

interface InternalFormStore<T extends Record<string, unknown>> {
  subscribe: (listener: () => void) => () => void;
  getVersion: () => number;
  getResetCount: () => number;
  setInitialValues: (initial: Partial<T>) => void;
  setCallbacks: (callbacks: FormCallbacks<T>) => void;
  registerField: (name: string, rules: FormRule[]) => () => void;
  markTouched: (name: string) => void;
  isTouched: (name: string) => boolean;
}

function isEmptyValue(val: unknown): boolean {
  if (val === undefined || val === null) return true;
  if (typeof val === "string") return val.trim().length === 0;
  if (Array.isArray(val)) return val.length === 0;
  if (typeof val === "boolean") return val === false;
  return false;
}

async function evaluateRules(
  name: string,
  value: unknown,
  allValues: Record<string, unknown>,
  rules: FormRule[]
): Promise<string | null> {
  for (const rule of rules) {
    if (rule.required && isEmptyValue(value)) {
      return rule.message ?? `${name} is required`;
    }

    // Skip non-required constraints when value is empty (unless custom validator)
    const empty =
      value === undefined ||
      value === null ||
      (typeof value === "string" && value.length === 0);

    if (!empty && rule.min !== undefined) {
      if (typeof value === "number" && value < rule.min) {
        return rule.message ?? `Must be at least ${rule.min}`;
      }
      if (typeof value === "string" && value.length < rule.min) {
        return rule.message ?? `Must be at least ${rule.min} characters`;
      }
      if (Array.isArray(value) && value.length < rule.min) {
        return rule.message ?? `Select at least ${rule.min} items`;
      }
    }

    if (!empty && rule.max !== undefined) {
      if (typeof value === "number" && value > rule.max) {
        return rule.message ?? `Must be at most ${rule.max}`;
      }
      if (typeof value === "string" && value.length > rule.max) {
        return rule.message ?? `Must be at most ${rule.max} characters`;
      }
      if (Array.isArray(value) && value.length > rule.max) {
        return rule.message ?? `Select at most ${rule.max} items`;
      }
    }

    if (!empty && rule.pattern !== undefined) {
      const str = typeof value === "string" ? value : String(value);
      if (!rule.pattern.test(str)) {
        return rule.message ?? `Invalid format for ${name}`;
      }
    }

    if (rule.validator) {
      const result = await rule.validator(value, allValues);
      if (typeof result === "string" && result.length > 0) {
        return result;
      }
    }
  }
  return null;
}

function createFormInstance<
  T extends Record<string, unknown> = Record<string, unknown>,
>(): FormInstance<T> {
  let values: Record<string, unknown> = {};
  let initialSnapshot: Record<string, unknown> = {};
  let initialized = false;
  let errors: FormErrors = {};
  const touched = new Set<string>();
  const rulesMap = new Map<string, FormRule[]>();
  const listeners = new Set<() => void>();
  let callbacks: FormCallbacks<T> = {};
  let version = 0;
  let resetCount = 0;

  const notify = () => {
    version += 1;
    listeners.forEach((fn) => fn());
  };

  const validateField = async (name: string): Promise<string | null> => {
    const rules = rulesMap.get(name) ?? [];
    const errorMsg = await evaluateRules(name, values[name], values, rules);
    const nextErr = errorMsg ?? undefined;
    if (errors[name] !== nextErr) {
      errors = { ...errors, [name]: nextErr };
      notify();
    }
    return errorMsg;
  };

  const validateFields = async (): Promise<T> => {
    const fieldNames = Array.from(rulesMap.keys());
    const errorFields: FormErrorField[] = [];
    const nextErrors: FormErrors = { ...errors };

    for (const name of fieldNames) {
      touched.add(name);
      const rules = rulesMap.get(name) ?? [];
      const err = await evaluateRules(name, values[name], values, rules);
      nextErrors[name] = err ?? undefined;
      if (err) {
        errorFields.push({ name, error: err });
      }
    }

    errors = nextErrors;
    notify();

    const snapshot = { ...values } as T;
    if (errorFields.length > 0) {
      throw { values: snapshot, errorFields } satisfies FormFinishFailedInfo<T>;
    }
    return snapshot;
  };

  const submit = () => {
    void validateFields()
      .then((validValues) => {
        samaritanAudio.play("lock");
        callbacks.onFinish?.(validValues);
      })
      .catch((err: unknown) => {
        samaritanAudio.play("alert");
        if (
          typeof err === "object" &&
          err !== null &&
          "errorFields" in err &&
          "values" in err
        ) {
          callbacks.onFinishFailed?.(err as FormFinishFailedInfo<T>);
        }
      });
  };

  const internal: InternalFormStore<T> = {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getVersion: () => version,
    getResetCount: () => resetCount,
    setInitialValues: (initial) => {
      initialSnapshot = { ...initial };
      if (!initialized) {
        initialized = true;
        values = { ...initial, ...values };
        notify();
      }
    },
    setCallbacks: (next) => {
      callbacks = next;
    },
    registerField: (name, rules) => {
      rulesMap.set(name, rules);
      return () => {
        rulesMap.delete(name);
      };
    },
    markTouched: (name) => {
      touched.add(name);
    },
    isTouched: (name) => touched.has(name),
  };

  return {
    getFieldValue: <K extends keyof T & string>(name: K) => values[name] as T[K],
    getFieldsValue: () => ({ ...values }) as T,
    setFieldValue: <K extends keyof T & string>(name: K, value: T[K]) => {
      values = { ...values, [name]: value };
      notify();
      callbacks.onValuesChange?.(
        { [name]: value } as unknown as Partial<T>,
        { ...values } as T
      );
    },
    setFieldsValue: (partial) => {
      values = { ...values, ...partial };
      notify();
      callbacks.onValuesChange?.(partial, { ...values } as T);
    },
    getFieldError: (name) => errors[name],
    getFieldsError: () => ({ ...errors }),
    setFieldError: (name, error) => {
      errors = { ...errors, [name]: error };
      notify();
    },
    validateField,
    validateFields,
    resetFields: () => {
      values = { ...initialSnapshot };
      errors = {};
      touched.clear();
      resetCount += 1;
      notify();
    },
    submit,
    _internal: internal,
  };
}

export function useForm<
  T extends Record<string, unknown> = Record<string, unknown>,
>(form?: FormInstance<T>): [FormInstance<T>] {
  const ref = useRef<FormInstance<T> | null>(null);
  if (!ref.current) {
    ref.current = form ?? createFormInstance<T>();
  }
  return [form ?? ref.current];
}

/* ==========================================================================
   FORM CONTEXT
   ========================================================================== */

interface FormContextValue {
  form: FormInstance<Record<string, unknown>>;
  layout: FormLayout;
  size?: ComponentSize;
  disabled: boolean;
  requiredMark: boolean;
  labelWidth?: string | number;
  formId: string;
}

const FormContext = createContext<FormContextValue | null>(null);

/* ==========================================================================
   FORM COMPONENT
   ========================================================================== */

export interface FormProps<
  T extends Record<string, unknown> = Record<string, unknown>,
> {
  form?: FormInstance<T>;
  initialValues?: Partial<T>;
  onFinish?: (values: T) => void;
  onFinishFailed?: (errorInfo: FormFinishFailedInfo<T>) => void;
  onValuesChange?: (changedValues: Partial<T>, allValues: T) => void;
  layout?: FormLayout;
  size?: ComponentSize;
  disabled?: boolean;
  requiredMark?: boolean;
  labelWidth?: string | number;
  className?: string;
  id?: string;
  children?: React.ReactNode;
}

function FormBase<T extends Record<string, unknown> = Record<string, unknown>>({
  form: formProp,
  initialValues,
  onFinish,
  onFinishFailed,
  onValuesChange,
  layout = "vertical",
  size: sizeProp,
  disabled = false,
  requiredMark = true,
  labelWidth,
  className,
  id,
  children,
}: FormProps<T>) {
  const { size: configSize } = useSamaritanConfig();
  const explicitSize = sizeProp;
  const effectiveSize = sizeProp ?? configSize;
  const generatedId = useId();
  const formId = id ?? `sam-form-${generatedId}`;

  const [form] = useForm<T>(formProp);

  // Sync initial values before first subscription paints
  const initAppliedRef = useRef(false);
  if (!initAppliedRef.current && initialValues) {
    initAppliedRef.current = true;
    form._internal.setInitialValues(initialValues);
  }

  useEffect(() => {
    if (initialValues) {
      form._internal.setInitialValues(initialValues);
    }
  }, [form, initialValues]);

  useEffect(() => {
    form._internal.setCallbacks({ onFinish, onFinishFailed, onValuesChange });
  }, [form, onFinish, onFinishFailed, onValuesChange]);

  const ctx = useMemo<FormContextValue>(
    () => ({
      form: form as unknown as FormInstance<Record<string, unknown>>,
      layout,
      size: explicitSize,
      disabled,
      requiredMark,
      labelWidth,
      formId,
    }),
    [form, layout, explicitSize, disabled, requiredMark, labelWidth, formId]
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (disabled) return;
    form.submit();
  };

  return (
    <FormContext.Provider value={ctx}>
      <form
        id={formId}
        data-sam-form-size={effectiveSize}
        noValidate
        onSubmit={handleSubmit}
        className={cn(
          layout === "inline"
            ? "flex flex-wrap items-start gap-x-4 gap-y-3"
            : "flex w-full flex-col gap-4",
          className
        )}
      >
        {children}
      </form>
    </FormContext.Provider>
  );
}

/* ==========================================================================
   FORM ITEM
   ========================================================================== */

export interface FormItemProps {
  name?: string;
  label?: React.ReactNode;
  rules?: FormRule[];
  required?: boolean;
  help?: React.ReactNode;
  extra?: React.ReactNode;
  valuePropName?: string;
  validateTrigger?: "onChange" | "onBlur" | "onSubmit";
  className?: string;
  children?: React.ReactNode;
}

interface InjectableControlProps {
  id?: string;
  value?: unknown;
  checked?: boolean;
  status?: FieldStatus;
  disabled?: boolean;
  size?: ComponentSize;
  onChange?: (...args: unknown[]) => void;
  onBlur?: (...args: unknown[]) => void;
  [key: string]: unknown;
}

function extractValueFromChange(
  firstArg: unknown,
  valuePropName: string
): unknown {
  if (
    typeof firstArg === "object" &&
    firstArg !== null &&
    "target" in firstArg
  ) {
    const target = (firstArg as { target: Record<string, unknown> }).target;
    if (target && typeof target === "object") {
      if (valuePropName === "checked" && "checked" in target) {
        return target.checked;
      }
      if ("value" in target) {
        return target.value;
      }
    }
  }
  return firstArg;
}

export function FormItem({
  name,
  label,
  rules,
  required: requiredProp,
  help,
  extra,
  valuePropName = "value",
  validateTrigger = "onChange",
  className,
  children,
}: FormItemProps) {
  const ctx = useContext(FormContext);
  const stableRules = useMemo(() => rules ?? [], [rules]);

  useEffect(() => {
    if (!ctx || !name) return;
    return ctx.form._internal.registerField(name, stableRules);
  }, [ctx, name, stableRules]);

  const subscribe = useCallback(
    (listener: () => void) => {
      if (!ctx) return () => {};
      return ctx.form._internal.subscribe(listener);
    },
    [ctx]
  );

  const getSnapshot = useCallback(
    () => (ctx ? ctx.form._internal.getVersion() : 0),
    [ctx]
  );

  useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const fieldValue = ctx && name ? ctx.form.getFieldValue(name) : undefined;
  const errorMsg = ctx && name ? ctx.form.getFieldError(name) : undefined;
  const resetCount = ctx ? ctx.form._internal.getResetCount() : 0;
  const fieldId = ctx && name ? `${ctx.formId}-${name}` : undefined;

  const isRequired =
    requiredProp ?? stableRules.some((r) => Boolean(r.required));
  const layout = ctx?.layout ?? "vertical";
  const showRequiredMark = (ctx?.requiredMark ?? true) && isRequired;

  let renderedControl = children;

  if (ctx && name && React.isValidElement<InjectableControlProps>(children)) {
    const existingProps = children.props;
    const isIntrinsicElement = typeof children.type === "string";

    const handleChildChange = (...args: unknown[]) => {
      existingProps.onChange?.(...args);
      const nextVal = extractValueFromChange(args[0], valuePropName);
      ctx.form.setFieldValue(name, nextVal);
      if (
        validateTrigger === "onChange" ||
        ctx.form._internal.isTouched(name) ||
        Boolean(ctx.form.getFieldError(name))
      ) {
        void ctx.form.validateField(name);
      }
    };

    const handleChildBlur = (...args: unknown[]) => {
      existingProps.onBlur?.(...args);
      ctx.form._internal.markTouched(name);
      if (validateTrigger === "onBlur" || validateTrigger === "onChange") {
        void ctx.form.validateField(name);
      }
    };

    const injected: Partial<InjectableControlProps> = {
      id: existingProps.id ?? fieldId,
      disabled: existingProps.disabled ?? ctx.disabled,
      onChange: handleChildChange,
      onBlur: handleChildBlur,
    };

    if (isIntrinsicElement) {
      if (errorMsg) {
        injected["aria-invalid"] = true;
      }
    } else {
      injected.status = errorMsg ? "error" : existingProps.status;
      if (ctx.size !== undefined && existingProps.size === undefined) {
        injected.size = ctx.size;
      }
    }

    if (valuePropName === "checked") {
      injected.checked = Boolean(fieldValue);
    } else if (fieldValue !== undefined) {
      injected[valuePropName] = fieldValue;
    } else if (isIntrinsicElement) {
      injected[valuePropName] = "";
    }

    renderedControl = React.cloneElement(children, injected);
  }

  const labelStyle: React.CSSProperties | undefined =
    layout === "horizontal" && ctx?.labelWidth !== undefined
      ? {
          width:
            typeof ctx.labelWidth === "number"
              ? `${ctx.labelWidth}px`
              : ctx.labelWidth,
        }
      : undefined;

  return (
    <div
      className={cn(
        "flex",
        layout === "horizontal"
          ? "flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-4"
          : layout === "inline"
            ? "flex-col gap-1.5"
            : "w-full flex-col gap-1.5",
        className
      )}
    >
      {label !== undefined && (
        <label
          htmlFor={fieldId}
          style={labelStyle}
          className={cn(
            "sam-font-display inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--sam-text-secondary)]",
            layout === "horizontal" && "sm:min-h-9 sm:justify-end sm:pt-2 sm:text-right",
            layout === "horizontal" && !ctx?.labelWidth && "sm:w-36"
          )}
        >
          {showRequiredMark && (
            <span
              aria-hidden="true"
              className="sam-font-mono text-[13px] leading-none text-[var(--sam-accent-text)]"
            >
              *
            </span>
          )}
          <span>{label}</span>
        </label>
      )}

      <div className="min-w-0 flex-1">
        <React.Fragment key={resetCount}>{renderedControl}</React.Fragment>

        {/* Animated Validation Error Reveal */}
        <AnimatePresence initial={false}>
          {errorMsg && (
            <motion.div
              key="sam-form-error"
              role="alert"
              initial={{ opacity: 0, y: -4, height: 0 }}
              animate={{
                opacity: 1,
                y: 0,
                height: "auto",
                transition: SAMARITAN_TRANSITIONS.aperture,
              }}
              exit={{
                opacity: 0,
                y: -4,
                height: 0,
                transition: SAMARITAN_TRANSITIONS.exit,
              }}
              className="overflow-hidden"
            >
              <div className="sam-font-sans mt-1.5 flex items-center gap-1.5 text-[12px] text-[var(--sam-error)]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!errorMsg && help && (
          <div className="sam-font-sans mt-1 text-[12px] text-[var(--sam-text-tertiary)]">
            {help}
          </div>
        )}

        {extra && (
          <div className="sam-font-mono mt-1 text-[11px] text-[var(--sam-text-tertiary)]">
            {extra}
          </div>
        )}
      </div>
    </div>
  );
}

export const Form = Object.assign(FormBase, {
  Item: FormItem,
  useForm,
});
