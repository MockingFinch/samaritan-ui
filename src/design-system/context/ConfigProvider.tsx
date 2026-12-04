"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { MotionConfig } from "framer-motion";
import { NotificationViewport } from "../components/feedback/Notification";
import { MessageViewport } from "../components/feedback/Toast";
import { samaritanAudio } from "../lib/sound";
import { SAMARITAN_TRANSITIONS } from "../tokens/motion";
import type { ComponentSize, SamaritanPolarity } from "../types";

export interface SamaritanConfigContextValue {
  theme: SamaritanPolarity;
  setTheme: (theme: SamaritanPolarity) => void;
  toggleTheme: () => void;
  size: ComponentSize;
  setSize: (size: ComponentSize) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  toggleSound: () => void;
}

const SamaritanConfigContext = createContext<SamaritanConfigContextValue>({
  theme: "clinical",
  setTheme: () => {},
  toggleTheme: () => {},
  size: "md",
  setSize: () => {},
  soundEnabled: false,
  setSoundEnabled: () => {},
  toggleSound: () => {},
});

export interface ConfigProviderProps {
  children: React.ReactNode;
  defaultTheme?: SamaritanPolarity;
  theme?: SamaritanPolarity;
  defaultSize?: ComponentSize;
  size?: ComponentSize;
  /** When true, syncs `data-sam-theme` to `document.documentElement` */
  syncDocument?: boolean;
  className?: string;
}

export function ConfigProvider({
  children,
  defaultTheme = "clinical",
  theme: controlledTheme,
  defaultSize = "md",
  size: controlledSize,
  syncDocument = true,
  className,
}: ConfigProviderProps) {
  const [internalTheme, setInternalTheme] = useState<SamaritanPolarity>(defaultTheme);
  const [internalSize, setInternalSize] = useState<ComponentSize>(defaultSize);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(false);

  const theme = controlledTheme ?? internalTheme;
  const size = controlledSize ?? internalSize;

  useEffect(() => {
    setSoundEnabledState(samaritanAudio.isEnabled());
    return samaritanAudio.subscribe(setSoundEnabledState);
  }, []);

  useEffect(() => {
    if (!syncDocument || typeof document === "undefined") return;
    document.documentElement.setAttribute("data-sam-theme", theme);
  }, [theme, syncDocument]);

  const setTheme = useCallback((next: SamaritanPolarity) => {
    setInternalTheme(next);
  }, []);

  const toggleTheme = useCallback(() => {
    samaritanAudio.play("click");
    setInternalTheme((prev) => (prev === "clinical" ? "obsidian" : "clinical"));
  }, []);

  const setSize = useCallback((next: ComponentSize) => {
    setInternalSize(next);
  }, []);

  const setSoundEnabled = useCallback((enabled: boolean) => {
    samaritanAudio.setEnabled(enabled);
  }, []);

  const toggleSound = useCallback(() => {
    samaritanAudio.toggle();
  }, []);

  const value = useMemo<SamaritanConfigContextValue>(
    () => ({
      theme,
      setTheme,
      toggleTheme,
      size,
      setSize,
      soundEnabled,
      setSoundEnabled,
      toggleSound,
    }),
    [
      theme,
      setTheme,
      toggleTheme,
      size,
      setSize,
      soundEnabled,
      setSoundEnabled,
      toggleSound,
    ]
  );

  return (
    <SamaritanConfigContext.Provider value={value}>
      <MotionConfig
        reducedMotion="user"
        transition={SAMARITAN_TRANSITIONS.aperture}
      >
        <div
          data-sam-theme={theme}
          data-sam-size={size}
          className={className}
        >
          {children}
          {syncDocument && (
            <>
              <MessageViewport />
              <NotificationViewport />
            </>
          )}
        </div>
      </MotionConfig>
    </SamaritanConfigContext.Provider>
  );
}

export function useSamaritanConfig(): SamaritanConfigContextValue {
  return useContext(SamaritanConfigContext);
}
