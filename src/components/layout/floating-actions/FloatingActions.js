"use client";

import { useEffect, useState } from "react";
import BrandIcon from "@/ui-components/icons/BrandIcon";
import Icon from "@/ui-components/icons/Icon";
import styles from "./floatingActions.module.css";

/**
 * WhatsApp support button + scroll-to-top (spec M3). The website has no chat —
 * chat lives only in the portals (spec §3.4).
 */
export default function FloatingActions({ whatsapp }) {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 800);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    document.getElementById("main")?.focus({ preventScroll: true });
  };

  return (
    <div className={styles.stack}>
      {showTop && (
        <button type="button" className={styles.top} onClick={toTop} aria-label="Back to top">
          <Icon name="up" size={20} strokeWidth={2} />
        </button>
      )}
      {whatsapp && (
        <a
          className={styles.whatsapp}
          href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with support on WhatsApp (opens WhatsApp)"
        >
          <BrandIcon name="whatsapp" size={26} />
        </a>
      )}
    </div>
  );
}
