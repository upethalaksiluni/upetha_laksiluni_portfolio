import Image from "next/image";
import Link from "next/link";

import { ContactLinks } from "@/components/sections/contact/ContactSection";

import { FOOTER_NAVIGATION_ITEMS } from "@/config/navigation.config";

import { SITE_CONFIG } from "@/config/site.config";

import { isNavigationItemAvailable } from "@/lib/utils/navigation";

export default function Footer() {
  const availableLinks = FOOTER_NAVIGATION_ITEMS.filter(isNavigationItemAvailable);

  return (
    <footer className="portfolio-footer">
      <div className="portfolio-footer-inner">
        <div className="footer-main">
          <div className="footer-identity">
            <Link href="/" prefetch={false} className="footer-brand">
              <span className="footer-brand-mark" data-profile-portrait="footer" aria-hidden="true">
                <Image src={SITE_CONFIG.identity.profileImage} alt="" fill sizes="72px" />
              </span>

              <span>{SITE_CONFIG.identity.name}</span>
            </Link>

            <p className="footer-professional-title">{SITE_CONFIG.identity.professionalTitle}</p>

            <p className="footer-description">{SITE_CONFIG.identity.description}</p>
            <Link href="/resume" prefetch={false} className="button-secondary footer-resume-link">
              View and download CVs
            </Link>
          </div>

          <div className="footer-navigation">
            <h2 className="footer-heading">Explore</h2>

            <nav aria-label="Footer navigation">
              <ul className="footer-links">
                <li>
                  <Link href="/" prefetch={false}>
                    Home
                  </Link>
                </li>

                {availableLinks.map((item) => (
                  <li key={item.id}>
                    <Link href={item.href} prefetch={false}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="footer-connect">
            <h2 className="footer-heading">Connect</h2>

            <ContactLinks variant="footer" />

            <p className="footer-location">
              {SITE_CONFIG.identity.location.city}, {SITE_CONFIG.identity.location.country}
            </p>

            {SITE_CONFIG.availability.isOpenToOpportunities && (
              <p className="footer-availability">
                <span className="sidebar-availability-dot" aria-hidden="true" />

                {SITE_CONFIG.availability.label}
              </p>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            &copy; {new Date().getUTCFullYear()} {SITE_CONFIG.identity.name}. All rights reserved.
          </span>

          <span className="footer-engineering-label">{SITE_CONFIG.identity.brandName}</span>

          {!SITE_CONFIG.application.isPublicRelease && (
            <span className="footer-version">
              Development build · v{SITE_CONFIG.application.version}
            </span>
          )}
        </div>
      </div>
    </footer>
  );
}
