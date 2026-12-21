import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CheckCircle } from "lucide-react";
import {
  DEVELOPMENT_APPROACH,
  LEARNING_APPROACH,
  findServiceCategory,
  getServiceEnquiry,
  SERVICES,
  type ProfessionalService,
} from "@/content/services/catalogue";
import { ServiceSymbol, ServiceVisual } from "./ServiceVisuals";
import styles from "./Services.module.css";

export function ServiceDetail({ service }: { readonly service: ProfessionalService }) {
  const education = service.category === "education-training";
  const category = findServiceCategory(service.category);
  const enquiry = getServiceEnquiry(service.title);
  const related = SERVICES.filter(
    (item) => item.category === service.category && item.slug !== service.slug,
  ).slice(0, 3);
  const approach = education ? LEARNING_APPROACH : DEVELOPMENT_APPROACH;
  const sections = [
    ["overview", "Overview"],
    ["capabilities", education ? "Learning areas" : "Capabilities"],
    ["deliverables", education ? "Learning support" : "Deliverables"],
    ["technology", education ? "Topics & tools" : "Technologies"],
    ["audience", "Who it is for"],
    ["approach", education ? "Teaching approach" : "Approach"],
    ...(service.gallery.length ? [["gallery", "Illustrations"]] : []),
    ["projects", "Related work & qualifications"],
    ["limitations", "Scope"],
    ["faqs", "FAQs"],
  ];
  return (
    <div className={styles.page} data-service-detail={service.slug}>
      <Link prefetch={false} href="/services" className={styles.back}>
        <ArrowLeft size={18} aria-hidden="true" /> Back to services
      </Link>
      <header className={`${styles.hero} ${styles.heroSplit}`}>
        <div className={styles.heroCopy} data-service-hero-copy>
          <div className={styles.cardHeader}>
            <ServiceSymbol icon={service.icon} />
            <p className={styles.eyebrow}>{category?.title}</p>
          </div>
          <h1>{service.title}</h1>
          <p>{service.summary}</p>
          <span className={styles.positioning}>{service.positioning}</span>
          {service.classOptions && (
            <ul className={styles.tags} aria-label="Class arrangements">
              {service.classOptions.map((option) => (
                <li key={option}>{option}</li>
              ))}
            </ul>
          )}
          <div className={styles.actions}>
            <a href={enquiry.href} className="button-primary" data-service-enquiry>
              {education ? "Enquire about classes" : enquiry.label}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <Link prefetch={false} href="/services#service-enquiry" className="button-secondary">
              Enquiry form
            </Link>
          </div>
        </div>
        <ServiceVisual image={service.cover} eager />
      </header>
      <nav className={styles.contents} aria-label="Service page contents">
        {sections.map(([id, label]) => (
          <a key={id} href={`#${id}`}>
            {label}
          </a>
        ))}
      </nav>

      <section id="overview" className={styles.panel}>
        <h2>Service overview</h2>
        <p>{service.overview}</p>
      </section>

      <div className={styles.detailGrid} data-detail-card-grid="pair">
        <section id="capabilities" className={styles.panel}>
          <h2>{education ? "Learning areas" : "Specific capabilities"}</h2>
          {service.learningSections?.length ? (
            service.learningSections.map((group) => (
              <div key={group.title} className={styles.learningGroup}>
                <h3>{group.title}</h3>
                <ul className={styles.list}>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))
          ) : (
            <ul className={styles.list}>
              {service.capabilities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
        <section id="deliverables" className={styles.panel}>
          <h2>{education ? "Learning materials & support" : "Potential deliverables"}</h2>
          <ul className={styles.checkList}>
            {service.deliverables.map((item) => (
              <li key={item}>
                <CheckCircle size={19} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          {service.learningSupport && <p>{service.learningSupport}</p>}
          <p>
            {education
              ? "Learning activities and materials are tailored to agreed objectives."
              : "Exact deliverables depend on the approved project scope."}
          </p>
        </section>
      </div>

      <div className={styles.detailGrid} data-detail-card-grid="pair">
        <section id="technology" className={styles.panel}>
          <h2>
            {education
              ? "Relevant topics & tools"
              : service.category === "business-consulting"
                ? "Tools & methods"
                : "Relevant technologies & methods"}
          </h2>
          <ul className={styles.tags}>
            {service.technologies.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section id="audience" className={styles.panel}>
          <h2>Who this service is for</h2>
          <p>{service.audience}</p>
        </section>
      </div>

      <section id="approach" className={styles.panel}>
        <h2>{education ? "Teaching & learning approach" : "Working approach"}</h2>
        <ol className={styles.approach} data-detail-card-grid="approach">
          {approach.map((step, index) => (
            <li key={step.title}>
              <span className={styles.stepNumber}>{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      {service.gallery.length > 0 && (
        <section id="gallery" className={styles.panel} data-service-gallery>
          <h2>Service illustrations</h2>
          <p>
            Conceptual imagery for context; not evidence of commercial delivery or completed
            research.
          </p>
          <div className={styles.galleryGrid}>
            {service.gallery.map((image) => (
              <ServiceVisual key={image.src} image={image} />
            ))}
          </div>
        </section>
      )}

      <section id="projects" className={styles.panel} data-service-related-work>
        <h2>Related work &amp; qualifications</h2>
        {service.projects.length > 0 && (
          <div className={styles.projectGrid} data-detail-card-grid="related">
            {service.projects.map((project) => (
              <article className={styles.project} key={project.slug}>
                <h3>{project.title}</h3>
                <p>{project.context}</p>
                <Link
                  prefetch={false}
                  href={`/projects/${project.slug}`}
                  className="button-secondary"
                >
                  View project <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        )}
        <p>
          Explore the portfolio to review my background and the documented status of individual
          projects and research.
        </p>
        <div className={styles.actions} data-service-detail-actions>
          <Link prefetch={false} href="/skills" className="button-secondary">
            Explore skills
          </Link>
          <Link prefetch={false} href="/education" className="button-secondary">
            View education
          </Link>
          <Link prefetch={false} href="/credentials" className="button-secondary">
            View credentials
          </Link>
          {service.category === "research-innovation" && (
            <Link prefetch={false} href="/research" className="button-secondary">
              Explore research
            </Link>
          )}
        </div>
      </section>

      <section id="limitations" className={styles.panel}>
        <h2>Scope &amp; limitations</h2>
        <ul className={styles.list}>
          {service.limitations.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section id="faqs" className={styles.panel}>
        <h2>Frequently asked questions</h2>
        <div className={styles.faqs}>
          {service.faqs.map((faq) => (
            <details className={styles.faq} key={faq.question}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section className={styles.panel}>
          <h2>Related services</h2>
          <div className={styles.projectGrid} data-detail-card-grid="related">
            {related.map((item) => (
              <article className={styles.project} key={item.slug}>
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
                <Link prefetch={false} href={`/services/${item.slug}`} className="button-secondary">
                  Explore service <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className={styles.finalCta} data-service-detail-cta>
        <div>
          <h2>{education ? "Discuss your learning goals" : "Discuss your project requirements"}</h2>
          <p>
            {education
              ? "Share the learner's grade, experience, preferred class arrangements and objectives."
              : "Define the problem, desired outcome and technical constraints before agreeing on a scope."}
          </p>
        </div>
        <div className={styles.actions}>
          <a href={enquiry.href} className="button-primary">
            {education ? "Enquire about classes" : enquiry.label}
          </a>
          <Link prefetch={false} href="/services" className="button-secondary">
            Explore other services
          </Link>
        </div>
      </section>
    </div>
  );
}
