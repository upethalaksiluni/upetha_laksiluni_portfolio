import Image from "next/image";
import { ArrowUpRight, GraduationCap, Mail, Phone } from "lucide-react";
import { FaGithub, FaLinkedin, FaWhatsapp } from "react-icons/fa6";

import SectionHeading from "@/components/ui/SectionHeading";
import { CONTACT_CONFIG } from "@/config/contact.config";
import styles from "./ContactSection.module.css";

const contactMethods = [
  { id: "email", icon: Mail, detail: CONTACT_CONFIG.email.value, ...CONTACT_CONFIG.email },
  { id: "phone", icon: Phone, detail: CONTACT_CONFIG.phone.value, ...CONTACT_CONFIG.phone },
  { id: "whatsapp", icon: FaWhatsapp, detail: "Send a message", ...CONTACT_CONFIG.whatsapp },
  { id: "github", icon: FaGithub, detail: "Repositories and projects", ...CONTACT_CONFIG.github },
  { id: "linkedin", icon: FaLinkedin, detail: "Professional network", ...CONTACT_CONFIG.linkedin },
  {
    id: "researchgate",
    icon: GraduationCap,
    detail: "Research profile",
    ...CONTACT_CONFIG.researchgate,
  },
] as const;

export function ContactLinks({ variant }: { readonly variant: "cards" | "footer" }) {
  return (
    <ul className={variant === "cards" ? styles.cards : styles.footerLinks}>
      {contactMethods.map(({ id, label, url, detail, icon: Icon }) => {
        const external = url.startsWith("https://");
        return (
          <li key={id}>
            <a
              href={url}
              data-contact-method={id}
              className={variant === "cards" ? styles.card : styles.footerLink}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              <Icon
                size={variant === "cards" ? 23 : 18}
                aria-hidden="true"
                className={styles.icon}
              />
              <span className={styles.linkText}>
                <span className={styles.label}>{label}</span>
                {variant === "cards" && <span className={styles.detail}>{detail}</span>}
              </span>
              {external && <ArrowUpRight size={15} aria-hidden="true" className={styles.arrow} />}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export function ContactSection() {
  return (
    <section id="contact" className={styles.section} aria-labelledby="contact-title" tabIndex={-1}>
      <div className={styles.contactLayout}>
        <div className={styles.contactContent}>
          <SectionHeading
            id="contact-title"
            title="Contact"
            description="Let's discuss professional opportunities, software projects, research and collaboration."
          />
          <ContactLinks variant="cards" />
        </div>
        <div className={styles.visual} data-contact-visual>
          <Image
            src="/images/contact/contact_home.png"
            alt=""
            fill
            sizes="(max-width: 1150px) 100vw, 36vw"
            className={styles.visualImage}
          />
        </div>
      </div>
    </section>
  );
}
