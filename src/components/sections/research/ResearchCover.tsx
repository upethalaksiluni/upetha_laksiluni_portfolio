"use client";

import Image from "next/image";

import { ImageOff } from "lucide-react";

import { useState } from "react";

import type { MediaGalleryImage } from "@/components/media/MediaGallery";

import styles from "./ResearchMedia.module.css";

interface ResearchCoverProps {
  /*
   * Only public image presentation fields
   * may be passed from the server.
   */
  readonly image: MediaGalleryImage;
}

export function ResearchCover({ image }: ResearchCoverProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null);

  const hasFailed = failedSource === image.src;

  return (
    <figure id="research-cover" className={styles.cover} data-research-cover={image.id}>
      <div className={styles.coverStage}>
        {hasFailed ? (
          <div className={styles.coverFallback} role="status">
            <ImageOff size={32} aria-hidden="true" />

            <p>Research cover image could not be loaded.</p>
          </div>
        ) : (
          <a
            href={image.src}
            className={styles.coverLink}
            aria-label={`Open original research cover: ${image.alt}`}
          >
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              sizes="(max-width: 700px) 100vw, (max-width: 1200px) 75vw, 1200px"
              loading="eager"
              className={styles.coverImage}
              onError={() => setFailedSource(image.src)}
            />
          </a>
        )}
      </div>

      <figcaption className={styles.caption}>
        <span className={styles.classification}>{image.metadata}</span>

        <span>{image.caption || image.alt}</span>
      </figcaption>
    </figure>
  );
}
