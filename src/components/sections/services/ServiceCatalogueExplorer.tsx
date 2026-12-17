"use client";

import { useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";

import { AnimationContext } from "@/components/providers/AnimationProvider";
import { useHydrated } from "@/hooks/useHydrated";
import {
  filterServices,
  SERVICE_CATEGORIES,
  SERVICES,
  type ProfessionalService,
} from "@/content/services/catalogue";
import { SERVICE_MEDIA } from "@/content/services/media";
import type { ServiceCategoryId } from "@/content/services/types";

import { ServiceSymbol, ServiceVisual } from "./ServiceVisuals";
import styles from "./Services.module.css";

function ServiceCard({ service }: { readonly service: ProfessionalService }) {
  return (
    <article className={styles.card} data-service-card={service.slug}>
      <ServiceVisual image={service.cover} variant="card" caption={false} />
      <div className={styles.cardBody}>
        <div className={styles.cardHeader}>
          <ServiceSymbol icon={service.icon} />
          <h3>{service.title}</h3>
        </div>
        <p>{service.summary}</p>
        <span className={styles.positioning}>{service.positioning}</span>
        <Link
          prefetch={false}
          href={`/services/${service.slug}`}
          className={`button-secondary ${styles.cardAction}`}
          aria-label={`Explore service: ${service.title}`}
        >
          Explore service <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export function ServiceCatalogueExplorer() {
  const hydrated = useHydrated();
  const animation = useContext(AnimationContext);
  const canAnimate =
    hydrated && animation?.animationsEnabled === true && !animation.shouldReduceMotion;
  const [category, setCategory] = useState<ServiceCategoryId | "all">("all");
  const [query, setQuery] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const matching = filterServices(query, category);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    if (!canAnimate) {
      element.querySelectorAll<HTMLElement>("[data-service-revealed]").forEach((card) => {
        delete card.dataset.serviceRevealed;
      });
      return;
    }
    if (typeof IntersectionObserver !== "function") return;
    let observer: IntersectionObserver | undefined;
    let active = true;
    try {
      observer = new IntersectionObserver(
        (entries) => {
          if (!active) return;
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            (entry.target as HTMLElement).dataset.serviceRevealed = "true";
            observer?.unobserve(entry.target);
          }
        },
        { threshold: 0.1 },
      );
      for (const card of element.querySelectorAll(
        "[data-service-card]:not([data-service-revealed])",
      )) {
        observer.observe(card);
      }
    } catch {
      active = false;
      observer?.disconnect();
    }
    return () => {
      active = false;
      observer?.disconnect();
    };
  }, [canAnimate, category, query]);

  return (
    <div ref={root} className={styles.explorer} data-service-explorer>
      {hydrated ? (
        <div className={styles.filterPanel}>
          <label className={styles.searchLabel}>
            <span>Search services</span>
            <span className={styles.searchField}>
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="e.g. Java, analytics, ICT tuition"
                maxLength={120}
              />
            </span>
          </label>
          <div className={styles.filters} role="group" aria-label="Service categories">
            <button
              type="button"
              aria-pressed={category === "all"}
              onClick={() => setCategory("all")}
            >
              All services
            </button>
            {SERVICE_CATEGORIES.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={category === item.id}
                onClick={() => setCategory(item.id)}
              >
                {item.shortTitle}
              </button>
            ))}
          </div>
          <div className={styles.filterSummary}>
            <p role="status" aria-live="polite">
              {matching.length} of {SERVICES.length} services
            </p>
            {(query || category !== "all") && (
              <button
                type="button"
                className={styles.reset}
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                }}
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      ) : (
        <nav className={styles.contents} aria-label="Service categories">
          {SERVICE_CATEGORIES.map((item) => (
            <a key={item.id} href={`#category-${item.id}`}>
              {item.shortTitle}
            </a>
          ))}
        </nav>
      )}

      {matching.length === 0 && (
        <div className={styles.panel}>
          <h3>No matching services</h3>
          <p>Try another search or reset the category filter.</p>
        </div>
      )}

      {SERVICE_CATEGORIES.map((item) => {
        const services = matching.filter((service) => service.category === item.id);
        if (!services.length) return null;
        return (
          <section
            className={styles.categoryGroup}
            data-service-category={item.id}
            id={`category-${item.id}`}
            key={item.id}
            aria-labelledby={`heading-${item.id}`}
          >
            <header className={styles.categoryHeading}>
              <ServiceVisual image={SERVICE_MEDIA[item.cover]} variant="category" caption={false} />
              <div>
                <h2 id={`heading-${item.id}`}>{item.title}</h2>
                <p>{item.description}</p>
                <p className={styles.categoryCount}>
                  {services.length} {services.length === 1 ? "service" : "services"}
                </p>
              </div>
            </header>
            <div className={styles.directory} data-result-count={services.length}>
              {services.map((service) => (
                <ServiceCard key={service.slug} service={service} />
              ))}
            </div>
            {category === "all" && matching.length > services.length && (
              <a href="#service-catalogue" className={styles.catalogueBack}>
                Back to service filters
              </a>
            )}
          </section>
        );
      })}
    </div>
  );
}
