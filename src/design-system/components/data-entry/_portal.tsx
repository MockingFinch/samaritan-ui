"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "framer-motion";

export type FloatingPlacement =
  | "bottomLeft"
  | "bottomRight"
  | "topLeft"
  | "topRight"
  | "top"
  | "bottom"
  | "left"
  | "right";

export interface FloatingPortalProps {
  open: boolean;
  anchorRef: React.RefObject<HTMLElement | null>;
  panelRef?: React.MutableRefObject<HTMLDivElement | null>;
  placement?: FloatingPlacement;
  matchWidth?: boolean;
  gap?: number;
  zIndexClass?: string;
  children: React.ReactNode;
}

interface Coords {
  top: number;
  left: number;
  width?: number;
}

const VIEWPORT_PAD = 8;

export function FloatingPortal({
  open,
  anchorRef,
  panelRef: externalPanelRef,
  placement = "bottomLeft",
  matchWidth = false,
  gap = 4,
  zIndexClass = "z-[75]",
  children,
}: FloatingPortalProps) {
  const [mounted, setMounted] = useState(false);
  const [coords, setCoords] = useState<Coords | null>(null);
  const internalRef = useRef<HTMLDivElement | null>(null);

  const setRef = useCallback(
    (node: HTMLDivElement | null) => {
      internalRef.current = node;
      if (externalPanelRef) {
        externalPanelRef.current = node;
      }
    },
    [externalPanelRef]
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  const updatePosition = useCallback(() => {
    const anchor = anchorRef.current;
    const panel = internalRef.current;
    if (!anchor || !panel) return;

    const aRect = anchor.getBoundingClientRect();
    const pRect = panel.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const panelW = matchWidth ? Math.max(aRect.width, pRect.width) : pRect.width;
    const panelH = pRect.height;

    let top = aRect.bottom + gap;
    let left = aRect.left;

    const spaceBelow = vh - aRect.bottom - gap - VIEWPORT_PAD;
    const spaceAbove = aRect.top - gap - VIEWPORT_PAD;

    switch (placement) {
      case "bottomLeft": {
        const flipUp = panelH > spaceBelow && spaceAbove > spaceBelow;
        top = flipUp ? aRect.top - panelH - gap : aRect.bottom + gap;
        left = aRect.left;
        break;
      }
      case "bottomRight": {
        const flipUp = panelH > spaceBelow && spaceAbove > spaceBelow;
        top = flipUp ? aRect.top - panelH - gap : aRect.bottom + gap;
        left = aRect.right - panelW;
        break;
      }
      case "topLeft": {
        const flipDown = panelH > spaceAbove && spaceBelow > spaceAbove;
        top = flipDown ? aRect.bottom + gap : aRect.top - panelH - gap;
        left = aRect.left;
        break;
      }
      case "topRight": {
        const flipDown = panelH > spaceAbove && spaceBelow > spaceAbove;
        top = flipDown ? aRect.bottom + gap : aRect.top - panelH - gap;
        left = aRect.right - panelW;
        break;
      }
      case "top": {
        const flipDown = panelH > spaceAbove && spaceBelow > spaceAbove;
        top = flipDown ? aRect.bottom + gap : aRect.top - panelH - gap;
        left = aRect.left + (aRect.width - panelW) / 2;
        break;
      }
      case "bottom": {
        const flipUp = panelH > spaceBelow && spaceAbove > spaceBelow;
        top = flipUp ? aRect.top - panelH - gap : aRect.bottom + gap;
        left = aRect.left + (aRect.width - panelW) / 2;
        break;
      }
      case "left": {
        top = aRect.top + (aRect.height - panelH) / 2;
        left = aRect.left - panelW - gap;
        break;
      }
      case "right": {
        top = aRect.top + (aRect.height - panelH) / 2;
        left = aRect.right + gap;
        break;
      }
    }

    const clampedLeft = Math.max(
      VIEWPORT_PAD,
      Math.min(left, vw - panelW - VIEWPORT_PAD)
    );
    const clampedTop = Math.max(
      VIEWPORT_PAD,
      Math.min(top, vh - panelH - VIEWPORT_PAD)
    );

    setCoords({
      top: clampedTop,
      left: clampedLeft,
      width: matchWidth ? aRect.width : undefined,
    });
  }, [anchorRef, gap, matchWidth, placement]);

  useLayoutEffect(() => {
    if (!open || !mounted) return;
    updatePosition();
  }, [open, mounted, updatePosition]);

  useEffect(() => {
    if (!open || !mounted) return;
    const panel = internalRef.current;

    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);

    let ro: ResizeObserver | null = null;
    if (panel && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(updatePosition);
      ro.observe(panel);
    }

    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
      ro?.disconnect();
    };
  }, [open, mounted, updatePosition]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          key="sam-floating-portal"
          ref={setRef}
          style={
            coords
              ? {
                  top: coords.top,
                  left: coords.left,
                  width: coords.width,
                }
              : {
                  top: -9999,
                  left: -9999,
                  visibility: "hidden",
                }
          }
          className={`fixed ${zIndexClass}`}
        >
          {children}
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
