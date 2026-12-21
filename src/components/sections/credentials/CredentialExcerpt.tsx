import Image from "next/image";

import styles from "./CredentialExcerpt.module.css";

const EXCERPTS = {
  "higher-diploma": {
    src: "/images/credentials/higher-diploma.jpg",
    width: 1831,
    height: 1692,
    alt: "Higher Diploma in Computing and Software Engineering award certificate preview.",
  },
  "aws-academy-cloud-foundations": {
    src: "/images/credentials/aws-academy-cloud-foundations.jpg",
    width: 1794,
    height: 509,
    alt: "AWS Academy Cloud Foundations participation letter preview.",
  },
  "generative-ai-llm-learning": {
    src: "/images/credentials/generative-ai-llm-learning.jpg",
    width: 2200,
    height: 1450,
    alt: "Generative AI and large language models learning certificate preview.",
  },
  "sqlite-node-learning": {
    src: "/images/credentials/sqlite-node-learning.jpg",
    width: 2200,
    height: 1533,
    alt: "SQLite and Node.js learning certificate preview.",
  },
  "linux-beginners-learning": {
    src: "/images/credentials/linux-beginners-learning.jpg",
    width: 2056,
    height: 1384,
    alt: "Linux fundamentals learning certificate preview.",
  },
} as const;

type ExcerptId = keyof typeof EXCERPTS;

export function hasCredentialExcerpt(credentialId: string): credentialId is ExcerptId {
  return Object.prototype.hasOwnProperty.call(EXCERPTS, credentialId);
}

export function CredentialExcerpt({ credentialId }: { readonly credentialId: string }) {
  if (!hasCredentialExcerpt(credentialId)) {
    return null;
  }

  const excerpt = EXCERPTS[credentialId];

  return (
    <figure className={styles.preview} data-credential-excerpt={credentialId}>
      <div className={styles.imageFrame}>
        <Image
          src={excerpt.src}
          alt={excerpt.alt}
          width={excerpt.width}
          height={excerpt.height}
          sizes="(max-width: 640px) 85vw, (min-width: 1150px) 35vw, 80vw"
          className={styles.image}
        />
      </div>

      <figcaption className={styles.caption}>
        <span>Public document preview.</span>
        <span>Not independently verified.</span>

        <a
          href={excerpt.src}
          target="_blank"
          rel="noopener noreferrer"
          className="button-secondary"
        >
          View document
          <span className={styles.visuallyHidden}> (opens in a new tab)</span>
        </a>
      </figcaption>
    </figure>
  );
}
