import { ChevronLeft, ChevronRight, LayoutGrid, List } from "lucide-react";

import styles from "./SkillsCatalogue.module.css";

interface SkillsPaginationProps {
  readonly page: number;
  readonly pageCount: number;
  readonly pageSize: number;
  readonly total: number;
  readonly view: "grid" | "list";
  readonly onPageChange: (page: number) => void;
  readonly onViewChange: (view: "grid" | "list") => void;
}

export function SkillsPagination({
  page,
  pageCount,
  pageSize,
  total,
  view,
  onPageChange,
  onViewChange,
}: SkillsPaginationProps) {
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;

  const last = Math.min(page * pageSize, total);

  return (
    <div className={styles.catalogueFooter}>
      <p className={styles.resultCount} role="status" aria-live="polite" data-skill-result-count>
        Showing {first}–{last} of {total} categories
      </p>

      <nav className={styles.pagination} aria-label="Skills category pagination">
        <button
          type="button"
          aria-label="Previous category page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>

        {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
          <button
            key={number}
            type="button"
            aria-label={`Category page ${number}`}
            aria-current={number === page ? "page" : undefined}
            onClick={() => onPageChange(number)}
          >
            {number}
          </button>
        ))}

        <button
          type="button"
          aria-label="Next category page"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </nav>

      <div className={styles.viewSwitcher} role="group" aria-label="Category display mode">
        <button type="button" aria-pressed={view === "grid"} onClick={() => onViewChange("grid")}>
          <LayoutGrid size={17} aria-hidden="true" />
          Grid
        </button>

        <button type="button" aria-pressed={view === "list"} onClick={() => onViewChange("list")}>
          <List size={18} aria-hidden="true" />
          List
        </button>
      </div>
    </div>
  );
}
