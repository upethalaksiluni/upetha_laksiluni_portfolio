import Image from "next/image";
import Link from "next/link";
import { GraduationCap, Users, ArrowUpRight } from "lucide-react";

import { getLeadershipRecords } from "@/content/leadership.server";

import type { LeadershipRecord } from "@/types/leadership";

import styles from "./LeadershipOverview.module.css";

function LeadershipCard({ record }: { readonly record: LeadershipRecord }) {
  const isAcademic = record.category === "academic-leadership";

  const Icon = isAcademic ? GraduationCap : Users;

  const status = record.status === "current-role" ? "Current role" : "Reported participation";

  return (
    <article
      className={styles.card}
      data-leadership-record={record.id}
      data-evidence={record.evidence}
      data-category={record.category}
      aria-labelledby={`${record.id}-title`}
    >
      <div className={styles.cardIntro} data-leadership-intro>
        <div className={styles.cardContent} data-leadership-summary>
          <div className={styles.cardTop}>
            <span className={styles.icon} aria-hidden="true">
              <Icon size={28} />
            </span>

            <span className={styles.status} data-status={record.status}>
              {status}
            </span>
          </div>

          <div className={styles.cardHeader}>
            <h2 id={`${record.id}-title`}>{record.title}</h2>

            <p className={styles.organisation}>{record.organisation}</p>
          </div>

          <dl className={styles.details}>
            {record.programme && (
              <div>
                <dt>Programme</dt>
                <dd>{record.programme}</dd>
              </div>
            )}

            {record.batch && (
              <div>
                <dt>Batch</dt>
                <dd>{record.batch}</dd>
              </div>
            )}

            {record.period && (
              <div>
                <dt>Period</dt>
                <dd>{record.period}</dd>
              </div>
            )}

            {record.role && (
              <div>
                <dt>Role</dt>
                <dd>{record.role}</dd>
              </div>
            )}
          </dl>

          <p className={styles.description}>{record.description}</p>
        </div>
        {record.title === "Batch Representative" && (
          <figure
            className={styles.editorialMedia}
            data-portfolio-illustration="leadership-representative"
          >
            <div className={styles.editorialFrame}>
              <Image
                src="/images/leadership/leadership-campus-meeting.jpg"
                alt="Illustrative scene of students collaborating in a campus meeting"
                fill
                sizes="(max-width: 640px) 85vw, (min-width: 1150px) 39vw, 85vw"
              />
            </div>
            <figcaption>Illustration of student coordination.</figcaption>
          </figure>
        )}
        {record.id === "rotaract-icbt-participation" && (
          <figure
            className={styles.editorialMedia}
            data-portfolio-illustration="leadership-community"
          >
            <div className={styles.editorialFrame}>
              <Image
                src="/images/leadership/leadership-community-service.jpg"
                alt="Illustrative scene of volunteers organizing school supplies"
                fill
                sizes="(max-width: 640px) 85vw, (min-width: 1150px) 39vw, 85vw"
              />
            </div>
            <figcaption>
              Illustration of community volunteering; not a record of a specific event.
            </figcaption>
          </figure>
        )}
      </div>

      <div className={styles.recordSections} data-leadership-sections>
        {record.activities.length > 0 && (
          <div className={styles.activitySection}>
            <h3>Responsibilities and activities</h3>

            <ul className={styles.activities}>
              {record.activities.map((activity) => (
                <li key={activity}>{activity}</li>
              ))}
            </ul>
          </div>
        )}

        <div className={styles.skillsSection}>
          <h3>Associated skills</h3>

          <ul className={styles.skills} aria-label="Associated professional skills">
            {record.skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </div>
      </div>

      <p className={styles.evidence}>
        Self-reported information. Independent verification is not implied.
      </p>
    </article>
  );
}

export function LeadershipOverview() {
  const records = getLeadershipRecords();

  return (
    <div className={styles.page} data-leadership-page>
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <h1>Leadership &amp; Activities</h1>

          <p>
            Academic leadership, student coordination and community participation alongside my
            development as a software engineering professional.
          </p>
        </div>
        <figure className={styles.editorialMedia} data-portfolio-illustration="leadership-hero">
          <div className={styles.editorialFrame}>
            <Image
              src="/images/leadership/leadership-campus-gathering.jpg"
              alt="Illustrative scene of university students gathering on campus"
              fill
              sizes="(max-width: 640px) 85vw, (min-width: 1150px) 38vw, 85vw"
              loading="eager"
              fetchPriority="high"
            />
          </div>
          <figcaption>Illustrative campus leadership scene.</figcaption>
        </figure>
      </header>

      <section className={styles.grid} aria-label="Leadership and professional activities">
        {records.map((record) => (
          <LeadershipCard key={record.id} record={record} />
        ))}
      </section>

      <section className={styles.related} aria-labelledby="related-professional-background">
        <div>
          <h2 id="related-professional-background">Academic and professional background</h2>

          <p>Explore my qualifications and software engineering experience.</p>
        </div>

        <div className={styles.relatedLinks}>
          <Link href="/education" className="button-secondary">
            Explore education
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>

          <Link href="/experience" className="button-secondary">
            Explore experience
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
