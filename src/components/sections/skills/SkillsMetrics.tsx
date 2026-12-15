"use client";

import { useEffect, useRef, useState } from "react";

import { Code2, Layers3, Network, Target } from "lucide-react";

import { useAnimation } from "@/hooks/useAnimation";

import type { SkillCatalogueStatistics } from "@/types/skill";

import styles from "./SkillsMetrics.module.css";

interface SkillsMetricsProps {
  readonly statistics: SkillCatalogueStatistics;
}

const METRIC_ANIMATION = {
  duration: 1200,
  stagger: 100,
  threshold: 0.2,
} as const;

interface AnimatedMetricProps {
  readonly id: string;
  readonly value: number;
  readonly label: string;
  readonly icon: typeof Code2;
  readonly index: number;
  readonly animate: boolean;
  readonly visible: boolean;
}

function AnimatedMetric({
  id,
  value,
  label,
  icon: Icon,
  index,
  animate,
  visible,
}: AnimatedMetricProps) {
  const [displayValue, setDisplayValue] = useState(value);

  const [animationState, setAnimationState] = useState<"idle" | "running" | "complete">("idle");

  const completedRef = useRef(false);

  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frameId = 0;

    let entranceAnimation: Animation | undefined;

    if (!animate || completedRef.current) {
      frameId = window.requestAnimationFrame(() => {
        setDisplayValue(value);

        setAnimationState(completedRef.current ? "complete" : "idle");
      });

      return () => {
        window.cancelAnimationFrame(frameId);
      };
    }

    if (!visible) {
      return;
    }

    const delay = index * METRIC_ANIMATION.stagger;

    const startTime = window.performance.now() + delay;

    function update(currentTime: number) {
      const elapsed = Math.max(0, currentTime - startTime);

      const progress = Math.min(elapsed / METRIC_ANIMATION.duration, 1);

      const easedProgress = 1 - Math.pow(1 - progress, 3);

      setAnimationState("running");

      setDisplayValue(Math.round(value * easedProgress));

      if (progress < 1) {
        frameId = window.requestAnimationFrame(update);
      } else {
        completedRef.current = true;

        setDisplayValue(value);

        setAnimationState("complete");
      }
    }

    if (cardRef.current && typeof cardRef.current.animate === "function") {
      entranceAnimation = cardRef.current.animate(
        [
          {
            opacity: 0.65,
            transform: "translateY(12px)",
          },
          {
            opacity: 1,
            transform: "translateY(0)",
          },
        ],
        {
          duration: 600,
          delay,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        },
      );
    }

    frameId = window.requestAnimationFrame(update);

    return () => {
      window.cancelAnimationFrame(frameId);

      entranceAnimation?.cancel();
    };
  }, [animate, visible, value, index]);

  const renderedValue = animate ? displayValue : value;

  return (
    <div
      ref={cardRef}
      className={styles.metric}
      data-skills-metric={id}
      data-metric-target={value}
      data-metric-state={animate ? animationState : "suppressed"}
    >
      <span className={styles.metricIcon} aria-hidden="true">
        <Icon size={23} strokeWidth={1.8} />
      </span>

      <dt className={styles.metricLabel}>{label}</dt>

      <dd className={styles.metricValue}>
        <span aria-hidden="true">{renderedValue}</span>

        <span className={styles.screenReaderOnly}>{value}</span>
      </dd>
    </div>
  );
}

export function SkillsMetrics({ statistics }: SkillsMetricsProps) {
  const sectionRef = useRef<HTMLElement>(null);

  const [visible, setVisible] = useState(false);

  const { animationsEnabled, shouldReduceMotion } = useAnimation();

  const animate = animationsEnabled && !shouldReduceMotion;

  useEffect(() => {
    if (!animate || visible) {
      return;
    }

    const element = sectionRef.current;

    if (!element) {
      return;
    }

    if (typeof window.IntersectionObserver === "undefined") {
      // Preserve readable final values when
      // viewport observation is unavailable.
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entered = entries.some((entry) => entry.isIntersecting);

        if (entered) {
          setVisible(true);

          observer.disconnect();
        }
      },
      {
        threshold: METRIC_ANIMATION.threshold,
      },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [animate, visible]);

  const metrics = [
    {
      id: "skills",
      value: statistics.totalSkills,
      label: "Skill records",
      icon: Code2,
    },
    {
      id: "categories",
      value: statistics.totalCategories,
      label: "Knowledge domains",
      icon: Layers3,
    },
    {
      id: "roles",
      value: statistics.totalRoles,
      label: "Industry role mappings",
      icon: Network,
    },
    {
      id: "featured",
      value: statistics.featuredSkills,
      label: "Featured capabilities",
      icon: Target,
    },
  ];

  return (
    <section
      ref={sectionRef}
      className={styles.metricsSection}
      aria-label="Skills catalogue statistics"
      data-skills-metrics
      data-metrics-motion={animate ? "full" : "suppressed"}
      data-metrics-visible={visible}
    >
      <dl className={styles.metricsGrid}>
        {metrics.map((metric, index) => (
          <AnimatedMetric
            key={metric.id}
            id={metric.id}
            value={metric.value}
            label={metric.label}
            icon={metric.icon}
            index={index}
            animate={animate}
            visible={visible}
          />
        ))}
      </dl>

      <p className={styles.metricNote}>
        Counts represent catalogue records and role mappings, not proficiency scores or
        independently verified qualifications.
      </p>
    </section>
  );
}
