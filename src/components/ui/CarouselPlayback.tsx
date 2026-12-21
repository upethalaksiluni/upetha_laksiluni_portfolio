"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { FocusEvent, PointerEvent } from "react";

import styles from "./CarouselPlayback.module.css";

export const CAROUSEL_INTERVAL = 9000;

function motionAllowed(): boolean {
  const preference = document.documentElement.getAttribute("data-motion");
  return (
    preference !== "reduced" &&
    preference !== "disabled" &&
    !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

function subscribeToMotion(callback: () => void) {
  const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  media?.addEventListener?.("change", callback);
  const observer = typeof MutationObserver === "undefined" ? null : new MutationObserver(callback);
  observer?.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-motion"],
  });
  return () => {
    media?.removeEventListener?.("change", callback);
    observer?.disconnect();
  };
}

function subscribeToVisibility(callback: () => void) {
  document.addEventListener("visibilitychange", callback);
  return () => document.removeEventListener("visibilitychange", callback);
}

const serverFalse = () => false;
const documentVisible = () => !document.hidden;

export function useCarouselPlayback({
  page,
  pageCount,
  onAdvance,
}: {
  readonly page: number;
  readonly pageCount: number;
  readonly onAdvance: () => void;
}) {
  const allowed = useSyncExternalStore(subscribeToMotion, motionAllowed, serverFalse);
  const visible = useSyncExternalStore(subscribeToVisibility, documentVisible, serverFalse);
  const [requested, setRequested] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const active = allowed && visible && requested && !hovered && !focused && pageCount > 1;

  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(onAdvance, CAROUSEL_INTERVAL);
    return () => window.clearTimeout(timer);
  }, [active, page, onAdvance]);

  return {
    allowed,
    requested,
    active,
    toggle: () => setRequested((value) => !value),
    interaction: {
      onPointerEnter: (event: PointerEvent<HTMLElement>) => {
        if (event.pointerType !== "touch") setHovered(true);
      },
      onPointerLeave: () => setHovered(false),
      onFocusCapture: () => setFocused(true),
      onBlurCapture: (event: FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      },
    },
  };
}

export function CarouselControls({
  label,
  page,
  pageCount,
  previous,
  next,
  playback,
}: {
  readonly label: string;
  readonly page: number;
  readonly pageCount: number;
  readonly previous: () => void;
  readonly next: () => void;
  readonly playback: ReturnType<typeof useCarouselPlayback>;
}) {
  if (pageCount <= 1) return null;

  return (
    <div className={styles.controls} role="group" aria-label={label}>
      {playback.allowed && (
        <button type="button" className="button-secondary" onClick={playback.toggle}>
          {playback.requested ? "Pause autoplay" : "Play autoplay"}
        </button>
      )}
      <button type="button" className="button-secondary" onClick={previous}>
        Previous page
      </button>
      <span aria-live={playback.active ? "off" : "polite"} aria-atomic="true">
        Page {page} of {pageCount}
      </span>
      <button type="button" className="button-secondary" onClick={next}>
        Next page
      </button>
    </div>
  );
}
