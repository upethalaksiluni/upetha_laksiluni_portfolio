"use client";

import Image from "next/image";

import { ChevronLeft, ChevronRight, ImageOff, Maximize2, X } from "lucide-react";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type TouchEvent,
} from "react";

import { PROJECTS_CONFIG, PROJECT_VERIFICATION_LABELS } from "@/config/projects.config";

import type { ProjectGalleryCategory, ProjectGalleryImage } from "@/types/project";

import styles from "./ProjectGallery.module.css";

interface ProjectGalleryProps {
  // The server must provide only public gallery records.
  readonly images: readonly ProjectGalleryImage[];
}

const categoryLabels: Readonly<Record<ProjectGalleryCategory, string>> = {
  overview: "Overview",
  interface: "Interface",
  dashboard: "Dashboard",
  feature: "Feature",
  architecture: "Architecture",
  database: "Database",
  api: "API",
  testing: "Testing",
  mobile: "Mobile",
  deployment: "Deployment",
  other: "Other",
};

function lockBackgroundScroll(): () => void {
  const properties = ["overflow-x", "overflow-y"] as const;

  const snapshots = [document.documentElement, document.body].flatMap((element) =>
    properties.map((property) => ({
      element,
      property,
      value: element.style.getPropertyValue(property),
      priority: element.style.getPropertyPriority(property),
    })),
  );

  for (const { element, property } of snapshots) {
    element.style.setProperty(property, "hidden");
  }

  return () => {
    for (const { element, property, value, priority } of snapshots) {
      // Preserve subsequent changes made by other components.
      if (element.style.getPropertyValue(property) !== "hidden") {
        continue;
      }

      if (value) {
        element.style.setProperty(property, value, priority);
      } else {
        element.style.removeProperty(property);
      }
    }
  };
}

function GalleryImage({
  image,
  enlarged = false,
}: {
  readonly image: ProjectGalleryImage;
  readonly enlarged?: boolean;
}) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  return (
    <div
      className={enlarged ? styles.imageStage : styles.thumbnail}
      data-gallery-image-state={state}
    >
      {state !== "error" && (
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading={enlarged ? "eager" : "lazy"}
          sizes={enlarged ? "100vw" : "(max-width: 700px) 100vw, (max-width: 1200px) 50vw, 33vw"}
          className={styles.image}
          onLoad={() => setState("ready")}
          onError={() => setState("error")}
        />
      )}

      {enlarged && state === "loading" && (
        <p className={styles.imageMessage} role="status">
          Loading image…
        </p>
      )}

      {state === "error" && (
        <div className={styles.imageMessage} role="status">
          <ImageOff size={24} aria-hidden="true" />

          <span>Image could not be loaded.</span>
        </div>
      )}
    </div>
  );
}

export function ProjectGallery({ images }: ProjectGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);

  const closeRef = useRef<HTMLButtonElement>(null);

  const triggerRef = useRef<HTMLAnchorElement | null>(null);

  const restoreScrollRef = useRef<(() => void) | null>(null);

  const touchStartRef = useRef<{
    x: number;
    y: number;
  } | null>(null);

  const activeImage = activeIndex === null ? undefined : images[activeIndex];

  useEffect(() => {
    return () => {
      restoreScrollRef.current?.();

      restoreScrollRef.current = null;
    };
  }, []);

  function finishClosing() {
    restoreScrollRef.current?.();

    restoreScrollRef.current = null;

    touchStartRef.current = null;

    setActiveIndex(null);

    const trigger = triggerRef.current;

    triggerRef.current = null;

    if (trigger?.isConnected) {
      trigger.focus({
        preventScroll: true,
      });
    }
  }

  function closeViewer() {
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }

    finishClosing();
  }

  function openViewer(event: MouseEvent<HTMLAnchorElement>, index: number) {
    // Preserve native navigation, including modified clicks.
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const dialog = dialogRef.current;

    if (!dialog || typeof dialog.showModal !== "function" || dialog.open) {
      return;
    }

    try {
      dialog.showModal();
    } catch {
      // Fall back to the original image link.
      return;
    }

    event.preventDefault();

    triggerRef.current = event.currentTarget;

    restoreScrollRef.current = lockBackgroundScroll();

    setActiveIndex(index);

    closeRef.current?.focus({
      preventScroll: true,
    });
  }

  function moveImage(direction: -1 | 1) {
    if (images.length < 2) {
      return;
    }

    setActiveIndex((current) =>
      current === null ? null : (current + direction + images.length) % images.length,
    );
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (
      !PROJECTS_CONFIG.gallery.enableKeyboardNavigation ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    ) {
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();

      moveImage(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();

      moveImage(1);
    }
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    const touch = event.touches[0];

    touchStartRef.current =
      event.touches.length === 1 && touch
        ? {
            x: touch.clientX,
            y: touch.clientY,
          }
        : null;
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = touchStartRef.current;

    touchStartRef.current = null;

    const touch = event.changedTouches[0];

    if (!start || !touch || event.touches.length !== 0) {
      return;
    }

    const dx = touch.clientX - start.x;

    const dy = touch.clientY - start.y;

    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      moveImage(dx < 0 ? 1 : -1);
    }
  }

  return (
    <section
      id="project-gallery"
      className={styles.gallery}
      aria-labelledby="project-gallery-title"
      data-project-gallery
    >
      <h2 id="project-gallery-title">Project gallery</h2>

      {images.length === 0 ? (
        <div className={styles.empty} data-project-gallery-empty>
          <ImageOff size={24} aria-hidden="true" />

          <p>No screenshots are currently published for this project.</p>
        </div>
      ) : (
        <>
          <ul className={styles.grid}>
            {images.map((image, index) => (
              <li key={image.id} className={styles.card} data-gallery-item={image.id}>
                <figure>
                  <a
                    href={image.src}
                    className={styles.thumbnailLink}
                    aria-label={`Open image: ${image.alt}`}
                    onClick={(event) => openViewer(event, index)}
                  >
                    <GalleryImage key={image.src} image={image} />

                    <span className={styles.expandIcon} aria-hidden="true">
                      <Maximize2 size={18} />
                    </span>
                  </a>

                  <figcaption>
                    <span className={styles.metadata}>
                      {categoryLabels[image.category]}
                      {" · "}
                      {PROJECT_VERIFICATION_LABELS[image.verification]}
                    </span>

                    <span>{image.caption || image.alt}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>

          <dialog
            ref={dialogRef}
            className={styles.dialog}
            aria-labelledby="project-gallery-dialog-title"
            data-project-gallery-dialog
            onKeyDown={handleKeyDown}
            onCancel={(event) => {
              event.preventDefault();

              closeViewer();
            }}
            onClose={() => {
              if (!dialogRef.current?.open) {
                finishClosing();
              }
            }}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                closeViewer();
              }
            }}
          >
            <div className={styles.viewer}>
              <header className={styles.viewerHeader}>
                <h3 id="project-gallery-dialog-title">Image viewer</h3>

                <p
                  className={styles.counter}
                  aria-live="polite"
                  aria-atomic="true"
                  data-gallery-counter
                >
                  {activeIndex === null ? "" : `${activeIndex + 1} of ${images.length}`}
                </p>

                <button
                  ref={closeRef}
                  type="button"
                  className={styles.control}
                  aria-label="Close image viewer"
                  onClick={closeViewer}
                >
                  <X size={22} aria-hidden="true" />
                </button>
              </header>

              {activeImage && (
                <>
                  <div
                    className={styles.swipeArea}
                    data-gallery-swipe
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                    onTouchCancel={() => {
                      touchStartRef.current = null;
                    }}
                  >
                    <GalleryImage
                      key={activeImage.id + activeImage.src}
                      image={activeImage}
                      enlarged
                    />
                  </div>

                  <p className={styles.viewerCaption} data-gallery-caption>
                    {activeImage.caption || activeImage.alt}
                  </p>

                  <div className={styles.viewerControls}>
                    {images.length > 1 && (
                      <button
                        type="button"
                        className={styles.control}
                        aria-label="Previous gallery image"
                        onClick={() => moveImage(-1)}
                      >
                        <ChevronLeft size={20} aria-hidden="true" />
                        Previous
                      </button>
                    )}

                    <a className={styles.originalLink} href={activeImage.src}>
                      Open original image
                    </a>

                    {images.length > 1 && (
                      <button
                        type="button"
                        className={styles.control}
                        aria-label="Next gallery image"
                        onClick={() => moveImage(1)}
                      >
                        Next
                        <ChevronRight size={20} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </dialog>
        </>
      )}
    </section>
  );
}
