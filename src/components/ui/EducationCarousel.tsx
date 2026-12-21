"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";

import { CarouselControls, useCarouselPlayback } from "./CarouselPlayback";
import styles from "./EducationCarousel.module.css";

const subscribe = () => () => undefined;
const clientSnapshot = () => true;
const serverSnapshot = () => false;
const PAGE_SIZE = 2;

interface CarouselItem {
  readonly id: string;
  readonly content: ReactNode;
}

export function EducationCarousel({ items }: { readonly items: readonly CarouselItem[] }) {
  const interactive = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const [pageIndex, setPageIndex] = useState(0);
  const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const index = Math.min(pageIndex, pageCount - 1);
  const advance = useCallback(() => {
    setPageIndex((current) => (current + 1) % pageCount);
  }, [pageCount]);
  const previous = () => setPageIndex((current) => (current + pageCount - 1) % pageCount);
  const playback = useCarouselPlayback({ page: index, pageCount, onAdvance: advance });

  return (
    <div className={styles.carousel} data-education-carousel {...playback.interaction}>
      {interactive && (
        <CarouselControls
          label="Additional qualifications carousel controls"
          page={index + 1}
          pageCount={pageCount}
          previous={previous}
          next={advance}
          playback={playback}
        />
      )}
      <div className={styles.grid} data-balanced-grid="education" data-carousel-slide>
        {items.slice(index * PAGE_SIZE, (index + 1) * PAGE_SIZE).map((item) => (
          <div key={item.id} className={styles.item} data-education-learning={item.id}>
            {item.content}
          </div>
        ))}
      </div>
      {!interactive && items.length > PAGE_SIZE && (
        <details className={styles.more}>
          <summary>Show remaining qualifications and training</summary>
          <div className={styles.grid} data-balanced-grid="education">
            {items.slice(PAGE_SIZE).map((item) => (
              <div key={item.id} className={styles.item} data-education-learning={item.id}>
                {item.content}
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
