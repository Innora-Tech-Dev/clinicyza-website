import { CONTACT } from "@/constants/constants";
import IconTile from "@/ui-components/icons/IconTile";
import styles from "./contactInfo.module.css";

/** Contact details from admin System settings (EU office address). */
export default function ContactInfo({ contact }) {
  const ITEMS = [
    { icon: "mail", title: "Email", value: contact.supportEmail, href: `mailto:${contact.supportEmail}` },
    { icon: "phone", title: "Phone", value: contact.phone, href: `tel:${contact.phone.replace(/[^\d+]/g, "")}` },
    { icon: "message", title: "WhatsApp", value: contact.whatsapp, href: `https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`, external: true },
    { icon: "pin", title: "Office", value: contact.address },
  ];
  return (
    <aside className={styles.wrapper}>
      <ul className={styles.list}>
        {ITEMS.map((item) => (
          <li key={item.title} className={styles.item}>
            <IconTile name={item.icon} tone="white" />
            <div>
              <p className={styles.title}>{item.title}</p>
              {item.href ? (
                <a
                  href={item.href}
                  {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {item.value}
                </a>
              ) : (
                <p className={styles.value}>{item.value}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className={styles.hours}>{CONTACT.hours}</p>
    </aside>
  );
}
