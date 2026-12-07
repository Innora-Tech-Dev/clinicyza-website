import Link from "next/link";
import { FOOTER_LINKS, ROUTES, SITE, SOCIAL_LINKS } from "@/constants/constants";
import Logo from "@/ui-components/logo/Logo";
import Icon from "@/ui-components/icons/Icon";
import BrandIcon from "@/ui-components/icons/BrandIcon";
import TrustBadge from "@/ui-components/badges/TrustBadge";
import Button from "@/ui-components/buttons/Button";
import { Accent } from "@/ui-components/typography/SectionHeading";
import CookieSettingsButton from "@/ui-components/cookie-consent/CookieSettingsButton";
import NewsletterForm from "./newsletter/NewsletterForm";
import styles from "./footer.module.css";

const tel = (n = "") => `tel:${n.replace(/[^\d+]/g, "")}`;
const wa = (n = "") => `https://wa.me/${n.replace(/\D/g, "")}`;

/**
 * Footer (spec M3): CTA card, contact with the EU office address, Services / Company / Legal / Portals
 * columns, trust row, newsletter sign-up and disclaimer. Contact details and prices come from admin settings.
 */
export default function Footer({ contact, marketing }) {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.cta}>
          <div>
            <h2 className={styles.ctaTitle}>
              Feeling unwell? See a doctor <Accent>today</Accent>.
            </h2>
            <p>
              Video consultations from €{marketing.consultationFrom}. Average wait under {marketing.averageWaitMinutes} minutes.
            </p>
          </div>
          <Button size="lg" href={ROUTES.appointment} icon="arrow">
            Book consultation
          </Button>
        </div>
      </div>

      <div className={`container ${styles.top}`}>
        <div className={styles.brand}>
          <Logo variant="white" />
          <p className={styles.tagline}>“{SITE.tagline}”</p>
          <ul className={styles.contact}>
            <li>
              <Icon name="pin" size={18} />
              <span>{contact.address}</span>
            </li>
            <li>
              <Icon name="mail" size={18} />
              <a href={`mailto:${contact.supportEmail}`}>{contact.supportEmail}</a>
            </li>
            <li>
              <Icon name="phone" size={18} />
              <a href={tel(contact.phone)}>{contact.phone}</a>
            </li>
            <li>
              <BrandIcon name="whatsapp" size={18} />
              <a href={wa(contact.whatsapp)} target="_blank" rel="noopener noreferrer">
                WhatsApp {contact.whatsapp}
              </a>
            </li>
          </ul>
        </div>

        {FOOTER_LINKS.map((group) => (
          <div key={group.title} className={styles.column}>
            <p className={styles.columnTitle}>{group.title}</p>
            <ul>
              {group.links.map((link) => (
                <li key={link.label}>
                  {link.href.startsWith("http") ? <a href={link.href}>{link.label}</a> : <Link href={link.href}>{link.label}</Link>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className={`container ${styles.middle}`}>
        <div className={styles.trust}>
          <TrustBadge icon="shield">GDPR compliant</TrustBadge>
          <TrustBadge icon="lock">Encrypted video</TrustBadge>
          <TrustBadge icon="award">EU-licensed doctors</TrustBadge>
          <TrustBadge icon="card">Secure payments</TrustBadge>
        </div>
        <div className={styles.newsletter}>
          <p className={styles.columnTitle}>Health tips in your inbox</p>
          <NewsletterForm />
        </div>
      </div>

      <div className={`container ${styles.bottom}`}>
        <p className={styles.disclaimer}>
          {SITE.name} provides non-urgent medical care by video with EU-licensed doctors. It is not an emergency service. Information on this website is
          general and is not a substitute for a consultation.
        </p>
        <div className={styles.bottomRow}>
          <p>
            © {year} {SITE.legalName} All rights reserved.
          </p>
          <CookieSettingsButton className={styles.cookieButton} />
          <ul className={styles.social}>
            {SOCIAL_LINKS.map((social) => (
              <li key={social.key}>
                <a href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.label}>
                  <BrandIcon name={social.key} size={18} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
