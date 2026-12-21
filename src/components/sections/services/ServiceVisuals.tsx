import Image from "next/image";
import {
  Bot,
  CheckCircle,
  Database,
  FileText,
  Globe,
  GraduationCap,
  Server,
  Workflow,
} from "lucide-react";
import type { ServiceIcon, ServiceImage } from "@/content/services/catalogue";
import styles from "./Services.module.css";

const ICONS = {
  server: Server,
  web: Globe,
  database: Database,
  integration: Workflow,
  ai: Bot,
  quality: CheckCircle,
  planning: FileText,
  research: FileText,
  education: GraduationCap,
} as const;

export function ServiceSymbol({ icon }: { readonly icon: ServiceIcon }) {
  const Icon = ICONS[icon];
  return (
    <span className={styles.icon}>
      <Icon aria-hidden="true" size={23} />
    </span>
  );
}

export function ServiceVisual({
  image,
  variant = "detail",
  eager = false,
  caption = true,
}: {
  readonly image: ServiceImage;
  readonly variant?: "card" | "detail" | "category";
  readonly eager?: boolean;
  readonly caption?: boolean;
}) {
  return (
    <figure className={styles.figure} data-service-visual={variant}>
      <div
        className={`${styles.imageFrame} ${variant === "card" ? styles.cardImage : variant === "category" ? styles.categoryImage : styles.detailImage}`}
      >
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          className={styles.image}
          sizes={
            variant === "card"
              ? "(max-width: 640px) 92px, (min-width: 1350px) 25vw, (min-width: 768px) 45vw, 85vw"
              : variant === "category"
                ? "(max-width: 640px) 92px, (min-width: 1150px) 42vw, 85vw"
                : "(max-width: 640px) 85vw, (min-width: 1150px) 42vw, 85vw"
          }
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
        />
      </div>
      {caption && image.caption && <figcaption>{image.caption}</figcaption>}
    </figure>
  );
}
