import Image from "next/image";

import styles from "./PageIllustration.module.css";

type Illustration = "experience" | "skills" | "research" | "education";

const sources = {
  experience: "/images/experience/experience_page1.png",
  skills: "/images/skill/skill_page1.jpg",
  research: "/images/research/research_page1.png",
  education: "/images/education/education_page1.png",
} as const satisfies Record<Illustration, string>;

export function PageIllustration({ kind }: { readonly kind: Illustration }) {
  return (
    <div className={styles.frame} data-page-illustration={kind} aria-hidden="true">
      <Image src={sources[kind]} alt="" fill sizes="(max-width: 768px) 90vw, 45vw" />
    </div>
  );
}
