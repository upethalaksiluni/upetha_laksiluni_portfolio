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

import styles from "@/components/sections/projects/ProjectGallery.module.css";

export interface MediaGalleryImage {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly caption?: string;
  readonly metadata: string;
}

export interface MediaGalleryProps {
  readonly images: readonly MediaGalleryImage[];
  readonly variant: "project" | "research";
  readonly title: string;
  readonly emptyMessage: string;
  readonly enableKeyboardNavigation: boolean;
  readonly className?: string;
}

/*
 * The content-specific adapter must provide only
 * approved public media.
 *
 * This component does not perform publication approval.
 */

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
  readonly image: MediaGalleryImage;
  readonly enlarged?: boolean;
}) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  return (
    <div
      className={enlarged ? styles.imageStage : styles.thumbnail}
      data-gallery-image-state={state}
      data-gallery-thumbnail={enlarged ? undefined : true}
    >
      {state !== "error" && (
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading={enlarged ? "eager" : "lazy"}
          sizes={enlarged ? "100vw" : "(max-width: 1000px) 100vw, 55vw"}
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

export function MediaGallery({
  images,
  variant,
  title,
  emptyMessage,
  enableKeyboardNavigation,
  className,
}: MediaGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);

  const closeRef = useRef<HTMLButtonElement>(null);

  const triggerRef = useRef<HTMLAnchorElement | null>(null);

  const restoreScrollRef = useRef<(() => void) | null>(null);

  const touchStartRef = useRef<{
    x: number;
    y: number;
  } | null>(null);

  const prefix = `${variant}-gallery`;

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
      /*
       * Preserve the native image link when
       * the modal cannot be opened.
       */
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
    if (!enableKeyboardNavigation || event.altKey || event.ctrlKey || event.metaKey) {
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
      id={prefix}
      className={className ? `${styles.gallery} ${className}` : styles.gallery}
      aria-labelledby={`${prefix}-title`}
      data-project-gallery={variant === "project" ? true : undefined}
      data-research-gallery={variant === "research" ? true : undefined}
    >
      <h2 id={`${prefix}-title`}>{title}</h2>

      {images.length === 0 ? (
        <div
          className={styles.empty}
          data-project-gallery-empty={variant === "project" ? true : undefined}
          data-research-gallery-empty={variant === "research" ? true : undefined}
        >
          <ImageOff size={24} aria-hidden="true" />

          <p>{emptyMessage}</p>
        </div>
      ) : (
        <>
          <ul className={styles.grid} data-gallery-grid data-gallery-count={images.length}>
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

                    <span className={styles.expandIcon} data-gallery-expand aria-hidden="true">
                      <Maximize2 size={18} />
                    </span>
                  </a>

                  <figcaption>
                    <span className={styles.metadata}>{image.metadata}</span>

                    <span>{image.caption || image.alt}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>

          <dialog
            ref={dialogRef}
            className={styles.dialog}
            aria-labelledby={`${prefix}-dialog-title`}
            data-project-gallery-dialog={variant === "project" ? true : undefined}
            data-research-gallery-dialog={variant === "research" ? true : undefined}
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
                <h3 id={`${prefix}-dialog-title`}>Image viewer</h3>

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

                  {variant === "research" && (
                    <p className={styles.viewerCaption}>{activeImage.metadata}</p>
                  )}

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
