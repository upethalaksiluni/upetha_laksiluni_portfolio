import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import {
  AUDIENCES,
  DEVELOPMENT_APPROACH,
  ENGAGEMENTS,
  getServiceEnquiry,
  SERVICE_CATEGORIES,
  SERVICE_FAQS,
  SERVICE_PRINCIPLES,
  SERVICES,
} from "@/content/services/catalogue";
import { SERVICE_MEDIA } from "@/content/services/media";
import { ServiceCatalogueExplorer } from "./ServiceCatalogueExplorer";
import { ServiceEnquiryForm } from "./ServiceEnquiryForm";
import { ServiceVisual } from "./ServiceVisuals";
import { ServiceCountUp } from "./ServiceCountUp";
import styles from "./Services.module.css";

export { ServiceSymbol } from "./ServiceVisuals";

export function ServicesDirectory() {
  const education = SERVICES.filter((service) => service.category === "education-training");
  return (
    <div className={styles.page} data-services-page>
      <header className={`${styles.hero} ${styles.heroSplit}`}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>Professional services &amp; solutions</p>
          <h1>Engineering Solutions. Empowering People. Driving Innovation.</h1>
          <p>
            Practical software engineering, digital transformation, intelligent automation,
            technical analysis and ICT education tailored to individuals, students, startups and
            businesses.
          </p>
          <div className={styles.actions}>
            <a href="#service-catalogue" className="button-primary">
              Explore services
            </a>
            <a href="#service-enquiry" className="button-secondary">
              Discuss your requirements
            </a>
            <a href="#ict-education" className="button-secondary">
              ICT classes
            </a>
          </div>
          <dl className={styles.heroStats}>
            <div>
              <dt>Individual services</dt>
              <dd>
                <ServiceCountUp value={SERVICES.length} />
              </dd>
            </div>
            <div>
              <dt>Service categories</dt>
              <dd>
                <ServiceCountUp value={SERVICE_CATEGORIES.length} />
              </dd>
            </div>
            <div>
              <dt>ICT teaching grades</dt>
              <dd>6–13</dd>
            </div>
          </dl>
        </div>
        <ServiceVisual image={SERVICE_MEDIA["software-workspace"]} eager />
      </header>

      <section
        id="service-catalogue"
        className={styles.section}
        aria-labelledby="service-catalogue-heading"
      >
        <div className={styles.sectionHeading}>
          <h2 id="service-catalogue-heading">Explore professional services</h2>
          <p>
            Choose a category or search by capability. Pictures illustrate service themes, not
            actual clients, classes or achieved results.
          </p>
        </div>
        <ServiceCatalogueExplorer />
      </section>

      <section
        className={`${styles.panel} ${styles.promo}`}
        id="ict-education"
        aria-labelledby="ict-heading"
      >
        <div className={styles.promoCopy}>
          <p className={styles.eyebrow}>ICT education &amp; technical training</p>
          <h2 id="ict-heading">Learn ICT. Develop skills. Build confidence.</h2>
          <p>
            Personalised ICT education and technical training to build theoretical knowledge,
            practical skills and confidence in using technology.
          </p>
          <ul className={styles.programmes}>
            {education.map((service) => (
              <li key={service.slug}>
                <Link prefetch={false} href={`/services/${service.slug}`}>
                  {service.title} <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <p>
            Structured lessons, clear explanations, practical activities, student notes, topic-based
            assessments, revision and progress feedback. Individual or group, online or physical,
            English or Sinhala arrangements are subject to availability and syllabus review.
          </p>
          <div className={styles.actions}>
            <a href={getServiceEnquiry("ICT classes").href} className="button-primary">
              Enquire about ICT classes <Mail size={16} aria-hidden="true" />
            </a>
            <a href="#service-enquiry" className="button-secondary">
              Discuss learning requirements
            </a>
          </div>
        </div>
        <ServiceVisual image={SERVICE_MEDIA["ict-learning-lab"]} />
      </section>

      <section className={styles.panel} aria-labelledby="audience-heading">
        <h2 id="audience-heading">Who I work with</h2>
        <div className={styles.infoGrid} data-balanced-grid="three">
          {AUDIENCES.map(([title, description]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.panel} aria-labelledby="approach-heading">
        <h2 id="approach-heading">Development approach</h2>
        <p>
          My approach combines software development, emerging technologies, analytical thinking and
          structured problem-solving to deliver maintainable, user-focused and practical solutions.
        </p>
        <ol className={styles.approach} data-balanced-grid="four">
          {DEVELOPMENT_APPROACH.map((step, index) => (
            <li key={step.title}>
              <span className={styles.stepNumber}>{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.panel} aria-labelledby="principles-heading">
        <h2 id="principles-heading">Professional service principles</h2>
        <div className={styles.infoGrid} data-balanced-grid="three">
          {SERVICE_PRINCIPLES.map(([title, description]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.panel} aria-labelledby="engagement-heading">
        <h2 id="engagement-heading">Engagement options</h2>
        <div className={styles.infoGrid} data-balanced-grid="three">
          {ENGAGEMENTS.map(([title, description]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.panel}>
        <h2>Service scope &amp; availability</h2>
        <p>
          Each engagement begins with a discussion of requirements, expected outcomes, technical
          feasibility, available resources and delivery arrangements. Service availability, pricing,
          timelines and deliverables depend on the agreed scope.
        </p>
        <p>
          Advanced research, emerging technologies and specialised requirements are subject to
          feasibility assessment. ICT classes depend on scheduling, location, appropriate syllabus
          coverage and available learning arrangements.
        </p>
        <div className={styles.actions}>
          <Link prefetch={false} href="/experience" className="button-secondary">
            View professional experience
          </Link>
          <Link prefetch={false} href="/skills" className="button-secondary">
            Explore technical skills
          </Link>
          <Link prefetch={false} href="/credentials" className="button-secondary">
            View credentials
          </Link>
        </div>
      </section>

      <section className={styles.panel} aria-labelledby="services-faq-heading">
        <h2 id="services-faq-heading">Frequently asked questions</h2>
        <div className={styles.faqs}>
          {SERVICE_FAQS.map((faq) => (
            <details className={styles.faq} key={faq.question}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <ServiceEnquiryForm />

      <section className={styles.finalCta}>
        <div>
          <h2>Have an idea, a technical challenge or a learning goal?</h2>
          <p>
            Let&apos;s identify a practical approach aligned with your objectives, resources and
            expected outcomes.
          </p>
        </div>
        <div className={styles.actions}>
          <a href="#service-enquiry" className="button-primary">
            Discuss your project
          </a>
          <a href={getServiceEnquiry("ICT classes").href} className="button-secondary">
            Enquire about classes
          </a>
          <Link prefetch={false} href="/projects" className="button-secondary">
            Explore my projects
          </Link>
          <a href={getServiceEnquiry("General enquiry").href} className="button-secondary">
            Contact me
          </a>
        </div>
      </section>
    </div>
  );
}
