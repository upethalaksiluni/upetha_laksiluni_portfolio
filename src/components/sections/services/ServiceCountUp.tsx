"use client";

import { useContext, useEffect, useRef, useState } from "react";

import { AnimationContext } from "@/components/providers/AnimationProvider";
import { useHydrated } from "@/hooks/useHydrated";

import styles from "./ServiceCountUp.module.css";

interface ServiceCountUpProps {
  readonly value: number;
}

interface CounterSnapshot {
  readonly target: number;
  readonly displayed: number;
}

const DURATION = 1200;

export function ServiceCountUp({ value }: ServiceCountUpProps) {
  const hydrated = useHydrated();

  const animation = useContext(AnimationContext);

  const canAnimate =
    hydrated && animation?.animationsEnabled === true && !animation.shouldReduceMotion;

  const elementRef = useRef<HTMLSpanElement>(null);

  const completedTarget = useRef<number | null>(null);

  const [snapshot, setSnapshot] = useState<CounterSnapshot>({
    target: value,
    displayed: value,
  });

  useEffect(() => {
    const element = elementRef.current;

    if (
      !element ||
      !canAnimate ||
      value <= 0 ||
      completedTarget.current === value ||
      typeof window.requestAnimationFrame !== "function"
    ) {
      return;
    }

    let active = true;

    let started = false;

    let frameId: number | undefined;

    let startTime: number | undefined;

    let observer: IntersectionObserver | undefined;

    function tick(timestamp: number) {
      if (!active) {
        return;
      }

      if (startTime === undefined) {
        startTime = timestamp;
      }

      const progress = Math.min((timestamp - startTime) / DURATION, 1);

      const easedProgress = 1 - Math.pow(1 - progress, 3);

      const displayed = progress >= 1 ? value : Math.floor(value * easedProgress);

      setSnapshot((previous) => {
        if (previous.target === value && previous.displayed === displayed) {
          return previous;
        }

        return {
          target: value,
          displayed,
        };
      });

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        completedTarget.current = value;
      }
    }

    function start() {
      if (!active || started) {
        return;
      }

      started = true;

      observer?.disconnect();

      frameId = window.requestAnimationFrame(tick);
    }

    if (typeof window.IntersectionObserver === "function") {
      try {
        observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              start();
            }
          },
          {
            threshold: 0.15,
          },
        );

        observer.observe(element);
      } catch {
        observer?.disconnect();

        start();
      }
    } else {
      start();
    }

    return () => {
      active = false;

      observer?.disconnect();

      if (frameId !== undefined) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [canAnimate, value]);

  const displayed = canAnimate && snapshot.target === value ? snapshot.displayed : value;

  return (
    <span ref={elementRef}>
      <span aria-hidden="true" data-service-count={value}>
        {displayed}
      </span>

      <span className={styles.accessibleValue}>{value}</span>
    </span>
  );
}
