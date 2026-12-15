import Image from "next/image";
import Link from "next/link";

import { SITE_CONFIG } from "@/config/site.config";

import styles from "./NavigationBrand.module.css";

interface NavigationBrandProps {
  readonly collapsed?: boolean;
  readonly onNavigate?: () => void;
}

export default function NavigationBrand({ collapsed = false, onNavigate }: NavigationBrandProps) {
  const { name, initials, professionalTitle } = SITE_CONFIG.identity;

  const accessibleName = collapsed ? `${initials} - ${name} - Home` : undefined;

  return (
    <Link
      href="/"
      prefetch={false}
      className="navigation-brand"
      data-collapsed={collapsed}
      aria-label={accessibleName}
      title={name}
      onClick={onNavigate}
    >
      <span className={`navigation-brand-mark ${styles.brandMark}`} aria-hidden="true">
        <Image
          src="/images/logo/upethalaksiluni.png"
          alt=""
          width={160}
          height={160}
          sizes="48px"
          className={styles.brandImage}
        />
      </span>

      {!collapsed && (
        <span className="navigation-brand-copy">
          <span className="navigation-brand-name">{name}</span>

          <span className="navigation-brand-role">{professionalTitle}</span>
        </span>
      )}
    </Link>
  );
}
