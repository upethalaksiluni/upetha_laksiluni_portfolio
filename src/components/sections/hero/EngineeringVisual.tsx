import {
  ArrowDown,
  Braces,
  CheckCircle2,
  Cloud,
  Database,
  FlaskConical,
  GitBranch,
  Layers3,
  Monitor,
  Network,
  ShieldCheck,
  Workflow,
} from "lucide-react";

import styles from "./EngineeringVisual.module.css";

export default function EngineeringVisual() {
  return (
    <figure className={styles.visual}>
      <header className={styles.header}>
        <div className={styles.headerIcon}>
          <Network size={22} strokeWidth={1.6} aria-hidden="true" />
        </div>

        <div className={styles.headerContent}>
          <h2 className={styles.title}>Engineering Ecosystem</h2>

          <p className={styles.subtitle}>From business needs to digital solutions</p>
        </div>

        <span className={styles.headerIndex} aria-hidden="true">
          01
        </span>
      </header>

      <div className={styles.architecture}>
        <div className={styles.architectureLabel}>
          <span className={styles.indicator} aria-hidden="true" />
          Professional Capability Model
        </div>

        <div className={`${styles.layer} ${styles.businessLayer}`}>
          <div className={styles.layerIcon}>
            <Workflow size={21} strokeWidth={1.6} aria-hidden="true" />
          </div>

          <div className={styles.layerContent}>
            <span className={styles.layerNumber}>01 / DISCOVER</span>

            <h3>Business &amp; Requirements</h3>

            <p>Analysis, planning and solution design</p>
          </div>
        </div>

        <div className={styles.connector} aria-hidden="true">
          <span />

          <ArrowDown size={13} strokeWidth={1.5} />
        </div>

        <div className={styles.branch}>
          <div className={`${styles.layer} ${styles.frontendLayer}`}>
            <div className={styles.branchHeader}>
              <Monitor size={21} strokeWidth={1.6} aria-hidden="true" />

              <span className={styles.layerNumber}>02</span>
            </div>

            <h3>Frontend Engineering</h3>

            <p>Responsive and accessible interfaces</p>

            <div className={styles.tags}>
              <span>React</span>

              <span>Angular</span>

              <span>TypeScript</span>
            </div>
          </div>

          <div className={`${styles.layer} ${styles.backendLayer}`}>
            <div className={styles.branchHeader}>
              <Braces size={21} strokeWidth={1.6} aria-hidden="true" />

              <span className={styles.layerNumber}>03</span>
            </div>

            <h3>Backend Engineering</h3>

            <p>APIs, data and distributed systems</p>

            <div className={styles.tags}>
              <span>Java</span>

              <span>Python</span>

              <span>Spring Boot</span>
            </div>
          </div>
        </div>

        <div className={styles.connector} aria-hidden="true">
          <span />

          <ArrowDown size={13} strokeWidth={1.5} />
        </div>

        <div className={styles.dataLayer}>
          <Database size={19} strokeWidth={1.6} aria-hidden="true" />

          <div>
            <h3>Data &amp; System Integration</h3>

            <p>PostgreSQL · REST APIs · Microservices</p>
          </div>
        </div>

        <div className={styles.connector} aria-hidden="true">
          <span />

          <ArrowDown size={13} strokeWidth={1.5} />
        </div>

        <div className={`${styles.layer} ${styles.infrastructureLayer}`}>
          <div className={styles.layerIcon}>
            <Cloud size={22} strokeWidth={1.6} aria-hidden="true" />
          </div>

          <div className={styles.layerContent}>
            <span className={styles.layerNumber}>04 / DELIVER</span>

            <h3>Cloud &amp; DevOps</h3>

            <p>Containerisation, deployment and reliability</p>

            <div className={styles.tags}>
              <span>Docker</span>

              <span>Git</span>

              <span>Cloud</span>
            </div>
          </div>
        </div>

        <div className={styles.connector} aria-hidden="true">
          <span />

          <ArrowDown size={13} strokeWidth={1.5} />
        </div>

        <div className={`${styles.layer} ${styles.researchLayer}`}>
          <div className={styles.layerIcon}>
            <FlaskConical size={21} strokeWidth={1.6} aria-hidden="true" />
          </div>

          <div className={styles.layerContent}>
            <span className={styles.layerNumber}>05 / INNOVATE</span>

            <h3>Research &amp; Innovation</h3>

            <p>AI, cybersecurity and emerging technologies</p>
          </div>
        </div>
      </div>

      <div className={styles.principles}>
        <p className={styles.principlesHeading}>
          <Layers3 size={15} strokeWidth={1.6} aria-hidden="true" />
          Engineering Principles
        </p>

        <div className={styles.principleGrid}>
          <div className={styles.principle}>
            <ShieldCheck size={21} strokeWidth={1.6} aria-hidden="true" />

            <span>Security</span>
          </div>

          <div className={styles.principle}>
            <CheckCircle2 size={21} strokeWidth={1.6} aria-hidden="true" />

            <span>Quality</span>
          </div>

          <div className={styles.principle}>
            <GitBranch size={21} strokeWidth={1.6} aria-hidden="true" />

            <span>Maintainability</span>
          </div>
        </div>
      </div>

      <figcaption className={styles.caption}>
        Connecting business understanding, technical implementation and continuous innovation.
      </figcaption>
    </figure>
  );
}
