import Link from "next/link";
import { ArrowDown, ArrowUpRight, FileText, Mail, MapPin } from "lucide-react";

import { FaGithub, FaLinkedin } from "react-icons/fa6";

import AnimationPreferenceControl from "@/components/animations/AnimationPreferenceControl";

import EngineeringVisual from "./EngineeringVisual";

import { PROFILE_CONTENT } from "@/content/profile";

import styles from "./HeroSection.module.css";

export default function HeroSection() {
  const { identity, hero, availability, social } = PROFILE_CONTENT;

  return (
    <section
      id="hero"
      className={styles.hero}
      aria-labelledby="homepage-title"
      data-portfolio-section="hero"
    >
      <div className={styles.heroGrid}>
        <div className={styles.content}>
          <div className={styles.topLine}>
            <span className={styles.eyebrow}>{hero.eyebrow}</span>

            {availability.isOpenToOpportunities && (
              <span className={styles.availability}>
                <span className={styles.availabilityDot} aria-hidden="true" />

                {availability.label}
              </span>
            )}
          </div>

          <div className={styles.identity}>
            <p className={styles.greeting}>{hero.greeting}</p>

            <h1 id="homepage-title" className={styles.name}>
              {identity.name}
            </h1>

            <h2 className={styles.professionalTitle}>{identity.professionalTitle}</h2>

            <p className={styles.specialisation}>{identity.specialisation}</p>
          </div>

          <div className={styles.description}>
            <p className={styles.introduction}>{hero.introduction}</p>

            <p className={styles.supportingStatement}>{hero.supportingStatement}</p>
          </div>

          <div className={styles.actions}>
            <a href="#professional-focus" className="button-primary">
              Explore Portfolio
              <ArrowDown size={18} aria-hidden="true" />
            </a>

            <a
              href={social.github.url}
              className="button-secondary"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaGithub size={19} aria-hidden="true" />
              GitHub Profile
            </a>
            <Link href="/resume" prefetch={false} className="button-secondary">
              <FileText size={18} aria-hidden="true" />
              Resume &amp; CVs
            </Link>
            <a href="#contact" className="button-secondary">
              <Mail size={18} aria-hidden="true" />
              Contact
            </a>
          </div>

          <div className={styles.technologies}>
            <h3 className={styles.technologyHeading}>Core Technologies</h3>

            <ul className={styles.technologyList}>
              {PROFILE_CONTENT.coreTechnologies.map((technology) => (
                <li key={technology} className={styles.technology}>
                  {technology}
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.profileFooter}>
            <span className={styles.location}>
              <MapPin size={17} aria-hidden="true" />
              {identity.location.city}, {identity.location.country}
            </span>

            <div className={styles.socialLinks}>
              <a
                href={social.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialLink}
                aria-label="LinkedIn profile (opens in a new tab)"
              >
                <FaLinkedin size={19} aria-hidden="true" />
                LinkedIn
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>

              <a
                href={social.github.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialLink}
                aria-label="GitHub repositories (opens in a new tab)"
              >
                <FaGithub size={19} aria-hidden="true" />
                GitHub
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className={styles.visualColumn}>
          <EngineeringVisual />
        </div>
      </div>

      <section
        id="professional-focus"
        className={styles.focusSection}
        aria-labelledby="professional-focus-title"
      >
        <div className={styles.focusHeader}>
          <span className={styles.eyebrow}>Professional Capabilities</span>

          <h2 id="professional-focus-title">Engineering Focus</h2>

          <p>
            A multidisciplinary approach to software development, reliable systems and technology
            innovation.
          </p>
        </div>

        <div className={styles.focusGrid}>
          {PROFILE_CONTENT.engineeringDomains.map((domain, index) => (
            <article key={domain.id} className={styles.focusCard}>
              <div className={styles.focusCardHeader}>
                <span className={styles.focusIndex}>{String(index + 1).padStart(2, "0")}</span>

                <span className={styles.focusLabel}>{domain.shortLabel}</span>
              </div>

              <h3>{domain.label}</h3>

              <p>{domain.description}</p>
            </article>
          ))}
        </div>
      </section>

      <div className={styles.preferences}>
        <AnimationPreferenceControl />
      </div>
    </section>
  );
}
