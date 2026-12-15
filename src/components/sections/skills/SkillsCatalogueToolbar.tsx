"use client";

import { useEffect, useRef } from "react";

import {
  ChevronDown,
  Code2,
  Ellipsis,
  Monitor,
  Search,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";

import { SKILL_DOMAINS, SKILLS_CATALOGUE_CONFIG } from "@/config/skills-domains.config";

import type { SkillDomainId } from "@/config/skills-domains.config";

import styles from "./SkillsCatalogue.module.css";

interface SkillsCatalogueToolbarProps {
  readonly query: string;
  readonly domain: SkillDomainId | "all";
  readonly totalCategories: number;
  readonly domainCounts: Readonly<Record<SkillDomainId, number>>;
  readonly onQueryChange: (value: string) => void;
  readonly onDomainChange: (value: SkillDomainId | "all") => void;
}

const DOMAIN_ICONS = {
  programming: Code2,
  development: Monitor,
  infrastructure: Settings,
  quality: ShieldCheck,
  professional: Ellipsis,
};

export function SkillsCatalogueToolbar({
  query,
  domain,
  totalCategories,
  domainCounts,
  onQueryChange,
  onDomainChange,
}: SkillsCatalogueToolbarProps) {
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k" &&
        !event.altKey &&
        !event.shiftKey
      ) {
        event.preventDefault();

        searchRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleShortcut);

    return () => {
      window.removeEventListener("keydown", handleShortcut);
    };
  }, []);

  return (
    <div className={styles.toolbar}>
      <div className={styles.searchBox}>
        <Search size={20} aria-hidden="true" />

        <input
          ref={searchRef}
          type="search"
          aria-label="Search categories or skills"
          placeholder="Search categories or skills..."
          value={query}
          maxLength={SKILLS_CATALOGUE_CONFIG.searchMaxLength}
          onChange={(event) => onQueryChange(event.target.value)}
        />

        {query ? (
          <button
            type="button"
            className={styles.clearSearch}
            aria-label="Clear skill search"
            onClick={() => {
              onQueryChange("");
              searchRef.current?.focus();
            }}
          >
            <X size={17} aria-hidden="true" />
          </button>
        ) : (
          <kbd className={styles.shortcut}>Ctrl + K</kbd>
        )}
      </div>

      <div className={styles.domainFilters} role="group" aria-label="Filter by engineering domain">
        <button
          type="button"
          className={styles.filterButton}
          aria-pressed={domain === "all"}
          onClick={() => onDomainChange("all")}
        >
          All ({totalCategories})
        </button>

        {SKILL_DOMAINS.filter((item) => item.id !== "professional").map((item) => {
          const Icon = DOMAIN_ICONS[item.id];

          return (
            <button
              key={item.id}
              type="button"
              className={styles.filterButton}
              aria-pressed={domain === item.id}
              onClick={() => onDomainChange(item.id)}
            >
              <Icon size={17} aria-hidden="true" />
              {item.label} ({domainCounts[item.id]})
            </button>
          );
        })}

        <label className={styles.moreFilter} data-active={domain === "professional"}>
          <Ellipsis size={18} aria-hidden="true" />

          <select
            aria-label="Additional engineering domains"
            value={domain === "professional" ? domain : ""}
            onChange={(event) => {
              onDomainChange(event.target.value === "professional" ? "professional" : "all");
            }}
          >
            <option value="">More</option>

            <option value="professional">
              Business &amp; Professional ({domainCounts.professional})
            </option>
          </select>

          <ChevronDown size={15} aria-hidden="true" />
        </label>
      </div>
    </div>
  );
}
