import Image from "next/image";
import Link from "next/link";
import { Download, Eye, FileText } from "lucide-react";

import { SITE_CONFIG } from "@/config/site.config";
import type { ResumeDocument } from "@/lib/resumes/resumes.server";
import styles from "./ResumeCatalogue.module.css";

function ResumeCard({ document }: { readonly document: ResumeDocument }) {
  const title = document.role ?? "General CV";
  return (
    <article
      className={document.role === null ? `${styles.card} ${styles.generalCard}` : styles.card}
      data-resume-document={document.filename}
    >
      <div className={styles.cardBody}>
        <div className={styles.cardHeader}>
          <span className={styles.icon}>
            <FileText size={25} aria-hidden="true" />
          </span>
          <div className={styles.cardText}>
            <h3>{title}</h3>
            <p>{document.role === null ? "Suitable for all roles" : "Role-specific CV"}</p>
            {document.role === null && (
              <p className={styles.generalDescription}>
                An overview of my professional experience, technical skills, education and projects.
              </p>
            )}
            <p className={styles.fileMeta}>
              PDF · {Math.max(1, Math.round(document.sizeBytes / 1024))} KB
            </p>
          </div>
        </div>
        <div className={styles.actions}>
          <a
            href={document.href}
            className="button-primary"
            download={document.filename}
            aria-label={"Download PDF: " + title}
          >
            <Download size={18} aria-hidden="true" /> Download PDF
          </a>
          <a
            href={document.href}
            className="button-secondary"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={"Preview PDF: " + title + " (opens in a new tab)"}
          >
            <Eye size={18} aria-hidden="true" /> Preview PDF
          </a>
        </div>
      </div>
      {document.role === null && (
        <div className={styles.generalVisual} data-general-resume-image aria-hidden="true">
          <Image
            src="/images/resume/resume_image1.png"
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 420px"
            className={styles.generalVisualImage}
          />
        </div>
      )}
    </article>
  );
}

export function ResumeCatalogue({ documents }: { readonly documents: readonly ResumeDocument[] }) {
  const general = documents.find((document) => document.role === null);
  const specialised = documents.filter((document) => document.role !== null);

  return (
    <div className={styles.page} data-resume-catalogue>
      <header className={styles.hero}>
        <div className={styles.heroContent}>
          <h1>Resume &amp; CVs</h1>
          <p className={styles.heroName}>{SITE_CONFIG.identity.name}</p>
          <p className={styles.heroRole}>{SITE_CONFIG.identity.professionalTitle}</p>
          <p>
            Download my general professional CV or select an available resume tailored to your role.
          </p>
          {documents.length > 0 && (
            <p className={styles.heroCount}>
              {documents.length} {documents.length === 1 ? "CV" : "CVs"} available
            </p>
          )}
        </div>
        <div className={styles.heroPortrait} data-profile-portrait="resume" aria-hidden="true">
          <Image
            src={SITE_CONFIG.identity.profileImage}
            alt=""
            fill
            sizes="(max-width: 640px) 176px, 208px"
            className={styles.heroPortraitImage}
          />
        </div>
      </header>
      {general && (
        <section aria-labelledby="general-cv-title" className={styles.section}>
          <h2 id="general-cv-title">General resume</h2>
          <ResumeCard document={general} />
        </section>
      )}
      {specialised.length > 0 && (
        <section aria-labelledby="role-cv-title" className={styles.section}>
          <h2 id="role-cv-title">Role-specific resumes</h2>
          <div className={styles.grid} data-balanced-grid="three">
            {specialised.map((document) => (
              <ResumeCard key={document.filename} document={document} />
            ))}
          </div>
        </section>
      )}
      {documents.length === 0 && (
        <p className={styles.empty}>No CVs are currently available to download.</p>
      )}
      <section className={styles.related} aria-labelledby="resume-related-title">
        <h2 id="resume-related-title">Explore my professional background</h2>
        <div className={styles.actions}>
          <Link href="/experience" prefetch={false} className="button-secondary">
            Experience
          </Link>
          <Link href="/skills" prefetch={false} className="button-secondary">
            Skills
          </Link>
          <Link href="/#contact" prefetch={false} className="button-secondary">
            Contact
          </Link>
        </div>
      </section>
    </div>
  );
}
