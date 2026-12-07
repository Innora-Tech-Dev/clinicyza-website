"use client";

import { openCookieSettings } from "./consentStore";

/** "Cookie settings" link in the footer — reopens the consent panel. */
export default function CookieSettingsButton({ className }) {
  return (
    <button type="button" className={className} onClick={openCookieSettings}>
      Cookie settings
    </button>
  );
}
