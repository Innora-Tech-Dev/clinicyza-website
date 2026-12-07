"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Switch } from "antd";
import { COOKIE_POLICY_VERSION, ROUTES, SITE, STORAGE_KEYS } from "@/constants/constants";
import { saveCookieConsent } from "@/services/forms";
import Button from "@/ui-components/buttons/Button";
import IconTile from "@/ui-components/icons/IconTile";
import { OPEN_EVENT, getRaw, parseConsent, subscribe, writeConsent } from "./consentStore";
import styles from "./cookieConsent.module.css";

export { getCookieConsent } from "./consentStore";

const CATEGORIES = [
  { key: "essential", title: "Essential", description: "Sign-in, booking and security. Always on.", locked: true },
  { key: "care", title: "Care communications", description: "Appointment reminders and follow-up messages." },
  { key: "analytics", title: "Analytics", description: "Anonymous usage to improve the site. Scripts load only if you agree." },
];

/** Record the choice server-side (CookieConsent). Failure never blocks the visitor. */
function record(choice) {
  const consentId = window.localStorage.getItem(STORAGE_KEYS.cookieConsentId) || undefined;
  saveCookieConsent({ consentId, choices: { care: choice.care, analytics: choice.analytics }, policyVersion: COOKIE_POLICY_VERSION })
    .then((res) => res?.consentId && window.localStorage.setItem(STORAGE_KEYS.cookieConsentId, res.consentId))
    .catch(() => {});
}

/**
 * Cookie consent (spec M3): Essential always on, Care communications, Analytics.
 * Shown until the visitor chooses; reopened from "Cookie settings" in the footer.
 */
export default function CookieConsent() {
  const raw = useSyncExternalStore(subscribe, getRaw, () => "server");
  const saved = raw === "server" ? undefined : parseConsent(raw);
  const [reopened, setReopened] = useState(false);
  const [prefs, setPrefs] = useState(null);

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  if (raw === "server" || (saved && !reopened)) return null;
  const current = prefs ?? { care: Boolean(saved?.care), analytics: Boolean(saved?.analytics) };

  const save = (choice) => {
    record(writeConsent(choice));
    setReopened(false);
    setPrefs(null);
  };

  return (
    <div className={styles.wrapper} role="dialog" aria-labelledby="cookie-title" aria-describedby="cookie-text">
      <div className={styles.card}>
        <div className={styles.header}>
          <IconTile name="shield" />
          <div>
            <h2 id="cookie-title" className={styles.title}>
              Your privacy, your choice
            </h2>
            <p id="cookie-text" className={styles.text}>
              We use essential cookies to run {SITE.name} safely. With your permission we also use cookies to send care reminders and understand how the site
              is used. Health data is never used for advertising.
            </p>
          </div>
        </div>

        <ul className={styles.list}>
          {CATEGORIES.map((cat) => (
            <li key={cat.key} className={styles.row}>
              <div>
                <p className={styles.rowTitle}>{cat.title}</p>
                <p className={styles.rowText}>{cat.description}</p>
              </div>
              <Switch
                aria-label={cat.title}
                checked={cat.locked ? true : current[cat.key]}
                disabled={cat.locked}
                onChange={(checked) => setPrefs({ ...current, [cat.key]: checked })}
              />
            </li>
          ))}
        </ul>

        <div className={styles.actions}>
          <Button onClick={() => save({ care: true, analytics: true })}>Accept all</Button>
          <Button variant="secondary" onClick={() => save(current)}>
            Save preferences
          </Button>
          <Button variant="ghost" onClick={() => save({ care: false, analytics: false })}>
            Reject non-essential
          </Button>
        </div>

        <Link href={ROUTES.cookies} className={styles.policy}>
          Read our cookie policy
        </Link>
      </div>
    </div>
  );
}
