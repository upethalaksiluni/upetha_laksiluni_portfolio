import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import SectionHeading from "@/components/ui/SectionHeading";
import { SERVICES, SERVICE_CATEGORIES } from "@/content/services/catalogue";
import { SERVICE_MEDIA } from "@/content/services/media";

import styles from "./HomeServices.module.css";

export default function HomeServices() {
  return (
    <section id="home-services" className={styles.section} aria-labelledby="home-services-title">
      <SectionHeading
        id="home-services-title"
        title="Professional services"
        description="From software applications and intelligent systems to technical consulting, research and ICT education. Explore the areas where I can support your requirements."
        actions={
          <Link href="/services" prefetch={false} className="button-secondary">
            Explore all {SERVICES.length} services <ArrowRight size={16} aria-hidden="true" />
          </Link>
        }
      />

      <div className={styles.grid} data-balanced-grid="three">
        {SERVICE_CATEGORIES.map((category) => {
          const services = SERVICES.filter((service) => service.category === category.id);
          const image = SERVICE_MEDIA[category.cover];

          return (
            <article
              key={category.id}
              data-home-service-category={category.id}
              className={styles.card}
              aria-labelledby={`home-service-${category.id}`}
            >
              <div className={styles.media}>
                <Image
                  src={image.src}
                  alt=""
                  fill
                  sizes="(max-width: 680px) 100vw, (max-width: 1100px) 50vw, 33vw"
                  className={styles.image}
                />
                <span className={styles.count}>{services.length} services</span>
              </div>
              <div className={styles.body}>
                <h3 id={`home-service-${category.id}`}>{category.title}</h3>
                <p>{category.description}</p>
                <ul
                  className={styles.links}
                  aria-label={`Selected ${category.shortTitle} services`}
                >
                  {services.slice(0, 3).map((service) => (
                    <li key={service.slug}>
                      <Link href={`/services/${service.slug}`} prefetch={false}>
                        <span>{service.title}</span>
                        <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
      <p className={styles.imageNote}>Service illustrations are conceptual.</p>

      <div className={styles.enquiry}>
        <div className={styles.enquiryCopy}>
          <h3>Have a project or learning requirement?</h3>
          <p>
            Share your objectives, technical requirements or learning goals so we can discuss a
            suitable approach and scope.
          </p>
        </div>
        <Link href="/#contact" prefetch={false} className="button-primary">
          Discuss your requirements <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
