"use client";

import { useContext, useEffect, useRef } from "react";
import type { CSSProperties } from "react";

import { BookOpen, Code2, GitFork, Layers } from "lucide-react";

import { AnimationContext } from "@/components/providers/AnimationProvider";

import styles from "./GitHubOverview.module.css";

const COUNTER_DURATION = 1000;
const COUNTER_STAGGER = 65;
const COUNTER_TIMEOUT = 1500;
const LANGUAGE_TIMEOUT = 1200;

interface GitHubSnapshotMetricsProps {
  readonly total: number;
  readonly active: number;
  readonly archived: number;
  readonly forked: number;
  readonly languages: ReadonlyArray<readonly [string, number]>;
  readonly knownLanguageCount: number;
}

function easeOutCubic(value: number): number {
  return 1 - Math.pow(1 - value, 3);
}

function MetricValue({
  value,
  total = false,
}: {
  readonly value: number;
  readonly total?: boolean;
}) {
  return (
    <dd data-github-counter={value} data-github-total={total ? "" : undefined}>
      <span data-github-counter-static>{value}</span>
      <span data-github-counter-live aria-hidden="true" />
    </dd>
  );
}

export function GitHubSnapshotMetrics({
  total,
  active,
  archived,
  forked,
  languages,
  knownLanguageCount,
}: GitHubSnapshotMetricsProps) {
  const animation = useContext(AnimationContext);

  const canAnimate = animation?.animationsEnabled === true && !animation.shouldReduceMotion;

  const metricsRef = useRef<HTMLDListElement>(null);
  const languagesRef = useRef<HTMLUListElement>(null);

  const metricsPlayed = useRef(false);
  const languagesPlayed = useRef(false);

  useEffect(() => {
    const metrics = metricsRef.current;
    const languageBars = languagesRef.current;

    if (
      !canAnimate ||
      !metrics ||
      typeof IntersectionObserver !== "function" ||
      typeof window.requestAnimationFrame !== "function" ||
      typeof window.cancelAnimationFrame !== "function"
    ) {
      return;
    }

    let disposed = false;
    let observer: IntersectionObserver | null = null;
    let frame: number | null = null;
    let counterTimer: number | null = null;
    let languageTimer: number | null = null;

    const counters = Array.from(
      metrics.querySelectorAll<HTMLElement>("[data-github-counter]"),
    ).flatMap((element) => {
      const display = element.querySelector<HTMLElement>("[data-github-counter-live]");

      const target = Number(element.dataset.githubCounter);

      if (!display || !Number.isFinite(target) || target < 0) {
        return [];
      }

      return [{ display, target }];
    });

    function finishMetrics() {
      if (frame !== null) {
        window.cancelAnimationFrame(frame);
        frame = null;
      }

      if (counterTimer !== null) {
        window.clearTimeout(counterTimer);
        counterTimer = null;
      }

      for (const counter of counters) {
        counter.display.textContent = "";
      }

      if (metrics) {
        metrics.dataset.githubMotion = "complete";
      }
    }

    function finishLanguages() {
      if (languageTimer !== null) {
        window.clearTimeout(languageTimer);
        languageTimer = null;
      }

      if (languageBars) {
        languageBars.dataset.githubMotion = "complete";
      }
    }

    function startMetrics() {
      if (disposed || metricsPlayed.current || !metrics || counters.length === 0) {
        return;
      }

      metricsPlayed.current = true;

      for (const counter of counters) {
        counter.display.textContent = "0";
      }

      metrics.dataset.githubMotion = "running";

      const startedAt = performance.now();

      const totalDuration = COUNTER_DURATION + (counters.length - 1) * COUNTER_STAGGER;

      function update(timestamp: number) {
        if (disposed) {
          return;
        }

        const elapsed = Math.max(0, timestamp - startedAt);

        if (elapsed >= totalDuration) {
          finishMetrics();
          return;
        }

        counters.forEach(({ display, target }, index) => {
          const progress = Math.max(
            0,
            Math.min(1, (elapsed - index * COUNTER_STAGGER) / COUNTER_DURATION),
          );

          const value = Math.round(target * easeOutCubic(progress));

          display.textContent = String(value);
        });

        frame = window.requestAnimationFrame(update);
      }

      // Restore the genuine server-rendered values even if
      // animation frames are delayed or interrupted.
      counterTimer = window.setTimeout(finishMetrics, COUNTER_TIMEOUT);

      frame = window.requestAnimationFrame(update);
    }

    function startLanguages() {
      if (disposed || languagesPlayed.current || !languageBars) {
        return;
      }

      languagesPlayed.current = true;

      languageBars.dataset.githubMotion = "running";

      languageTimer = window.setTimeout(finishLanguages, LANGUAGE_TIMEOUT);
    }

    function cleanup() {
      disposed = true;

      try {
        observer?.disconnect();
      } finally {
        finishMetrics();
        finishLanguages();
      }
    }

    try {
      observer = new IntersectionObserver(
        (entries) => {
          if (disposed) {
            return;
          }

          for (const entry of entries) {
            if (!entry.isIntersecting) {
              continue;
            }

            observer?.unobserve(entry.target);

            if (entry.target === metrics) {
              startMetrics();
            }

            if (entry.target === languageBars) {
              startLanguages();
            }
          }
        },
        {
          threshold: 0.1,
        },
      );

      if (!metricsPlayed.current) {
        observer.observe(metrics);
      }

      if (languageBars && !languagesPlayed.current) {
        observer.observe(languageBars);
      }
    } catch {
      cleanup();
    }

    return cleanup;
  }, [canAnimate]);

  return (
    <div className={styles.snapshotMetrics} data-github-animated-overview>
      <dl
        ref={metricsRef}
        className={styles.metrics}
        data-github-metric-grid
        data-github-motion="static"
      >
        <div>
          <dt>
            <BookOpen aria-hidden="true" size={19} />
            Public repositories
          </dt>
          <MetricValue value={total} total />
        </div>

        <div>
          <dt>
            <Layers aria-hidden="true" size={19} />
            Active original
          </dt>
          <MetricValue value={active} />
        </div>

        <div>
          <dt>
            <Code2 aria-hidden="true" size={19} />
            Primary languages
          </dt>
          <MetricValue value={languages.length} />
        </div>

        <div>
          <dt>
            <GitFork aria-hidden="true" size={19} />
            Forked repositories
          </dt>
          <MetricValue value={forked} />
        </div>
      </dl>

      <p className={styles.muted}>Archived original repositories: {archived}.</p>

      {languages.length > 0 && knownLanguageCount > 0 && (
        <div className={styles.languages}>
          <h3>Primary language distribution</h3>

          <p className={styles.muted}>
            Based on repository counts, not lines of code or proficiency.
          </p>

          <ul
            ref={languagesRef}
            className={styles.languageList}
            data-github-language-bars
            data-github-motion="static"
          >
            {languages.map(([language, count], index) => {
              const percentage = Math.min(100, Math.max(0, (count / knownLanguageCount) * 100));

              const progressStyle = {
                width: `${percentage}%`,
                "--github-bar-delay": `${Math.min(index * 45, 240)}ms`,
              } as CSSProperties;

              return (
                <li key={language}>
                  <div>
                    <span>{language}</span>
                    <span>{count}</span>
                  </div>

                  <meter
                    className={styles.accessibleMeter}
                    min={0}
                    max={knownLanguageCount}
                    value={count}
                    aria-label={`${language}: ${count} repositories`}
                  />

                  <span className={styles.languageTrack} aria-hidden="true">
                    <span className={styles.languageFill} style={progressStyle} />
                  </span>
                </li>
              );
            })}
          </ul>

          {knownLanguageCount < total && (
            <p className={styles.muted}>
              {total - knownLanguageCount} repositories have no reported primary language.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
