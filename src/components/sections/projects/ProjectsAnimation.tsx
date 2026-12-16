"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { useAnimation } from "@/hooks/useAnimation";

import styles from "./ProjectsAnimation.module.css";

interface ProjectsAnimationProps {
  readonly children: ReactNode;
}

interface MetricRecord {
  readonly element: HTMLElement;
  readonly finalText: string;
  readonly value: number;
  readonly index: number;
}

const ANIMATION_CONFIG = {
  duration: 650,
  stagger: 90,
  maximumDelay: 360,
  counterDuration: 1100,
  counterStagger: 100,
  viewportThreshold: 0.12,
} as const;

function easeOutCubic(progress: number): number {
  return 1 - Math.pow(1 - progress, 3);
}

function clampProgress(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function ProjectsAnimation({ children }: ProjectsAnimationProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  const { animationsEnabled, shouldReduceMotion } = useAnimation();

  const canAnimate = animationsEnabled && !shouldReduceMotion;

  useEffect(() => {
    const root = rootRef.current;

    if (!root || !canAnimate) {
      return;
    }

    if (
      typeof IntersectionObserver === "undefined" ||
      typeof requestAnimationFrame === "undefined" ||
      typeof HTMLElement.prototype.animate !== "function"
    ) {
      return;
    }

    let disposed = false;

    let counterFrame: number | null = null;

    let countersStarted = false;

    const runningAnimations = new Set<Animation>();

    const metrics: MetricRecord[] = [];

    const metricElements = root.querySelectorAll<HTMLElement>("[data-project-metric-value]");

    metricElements.forEach((element, index) => {
      const finalText = element.textContent?.trim() ?? "";

      const value = Number(finalText.replace(/,/g, ""));

      if (!finalText || !Number.isSafeInteger(value) || value < 0) {
        return;
      }

      metrics.push({
        element,
        finalText,
        value,
        index,
      });
    });

    function trackAnimation(animation: Animation): void {
      runningAnimations.add(animation);

      animation.onfinish = () => {
        runningAnimations.delete(animation);
      };

      animation.oncancel = () => {
        runningAnimations.delete(animation);
      };
    }

    function reveal(element: HTMLElement, index: number): void {
      if (disposed) {
        return;
      }

      const delay = Math.min(index * ANIMATION_CONFIG.stagger, ANIMATION_CONFIG.maximumDelay);

      const animation = element.animate(
        [
          {
            opacity: 0.25,
            transform: "translateY(18px)",
          },
          {
            opacity: 1,
            transform: "translateY(0)",
          },
        ],
        {
          duration: ANIMATION_CONFIG.duration,
          delay,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
          fill: "backwards",
        },
      );

      trackAnimation(animation);
    }

    function restoreMetrics(): void {
      metrics.forEach(({ element, finalText }) => {
        element.textContent = finalText;
      });
    }

    function startCounters(): void {
      if (disposed || countersStarted || metrics.length === 0) {
        return;
      }

      countersStarted = true;

      const startTime = performance.now();

      metrics.forEach(({ element }) => {
        element.textContent = "0";
      });

      function update(now: number): void {
        if (disposed) {
          return;
        }

        let completed = true;

        metrics.forEach(({ element, value, index, finalText }) => {
          const delay = index * ANIMATION_CONFIG.counterStagger;

          const elapsed = now - startTime - delay;

          const progress = clampProgress(elapsed / ANIMATION_CONFIG.counterDuration);

          if (progress < 1) {
            completed = false;
          }

          const currentValue = Math.round(value * easeOutCubic(progress));

          element.textContent = progress === 1 ? finalText : currentValue.toLocaleString("en-US");
        });

        if (!completed) {
          counterFrame = requestAnimationFrame(update);
        } else {
          counterFrame = null;
          restoreMetrics();
        }
      }

      counterFrame = requestAnimationFrame(update);
    }

    const revealElements = Array.from(root.querySelectorAll<HTMLElement>("[data-project-reveal]"));

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || disposed) {
            return;
          }

          const element = entry.target as HTMLElement;

          revealObserver.unobserve(element);

          const index = Number(element.dataset.projectReveal ?? "0");

          reveal(element, Number.isFinite(index) ? Math.max(0, index) : 0);
        });
      },
      {
        threshold: ANIMATION_CONFIG.viewportThreshold,
      },
    );

    revealElements.forEach((element) => {
      revealObserver.observe(element);
    });

    const metricsContainer = root.querySelector<HTMLElement>("[data-project-metrics]");

    const metricsObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          metricsObserver.disconnect();
          startCounters();
        }
      },
      {
        threshold: 0.15,
      },
    );

    if (metricsContainer) {
      metricsObserver.observe(metricsContainer);
    }

    const visual = root.querySelector<HTMLElement>("[data-project-engineering-visual]");

    const visualObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!disposed) {
            root.dataset.projectVisualActive = String(entry.isIntersecting);
          }
        });
      },
      {
        threshold: 0.1,
      },
    );

    if (visual) {
      visualObserver.observe(visual);
    }

    return () => {
      disposed = true;

      revealObserver.disconnect();

      metricsObserver.disconnect();

      visualObserver.disconnect();

      if (counterFrame !== null) {
        cancelAnimationFrame(counterFrame);
      }

      runningAnimations.forEach((animation) => {
        animation.cancel();
      });

      runningAnimations.clear();

      restoreMetrics();

      delete root.dataset.projectVisualActive;
    };
  }, [canAnimate]);

  return (
    <div
      ref={rootRef}
      className={styles.animationRoot}
      data-project-animation={canAnimate ? "enabled" : "disabled"}
    >
      {children}
    </div>
  );
}
