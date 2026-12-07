"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOGIN_LINKS, NAV_LINKS, ROUTES } from "@/constants/constants";
import { SERVICE_CATEGORIES } from "@/data/services";
import Logo from "@/ui-components/logo/Logo";
import Button from "@/ui-components/buttons/Button";
import IconButton from "@/ui-components/buttons/IconButton";
import Icon from "@/ui-components/icons/Icon";
import IconTile from "@/ui-components/icons/IconTile";
import styles from "./navbar.module.css";

const isActive = (pathname, href) =>
  href === ROUTES.home ? pathname === "/" || pathname === "/home" : pathname === href || pathname.startsWith(`${href}/`);


/** Closes a popover on outside click and Escape. */
function useDismiss(open, close, ref) {
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && close();
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close, ref]);
}

/**
 * Sticky website navbar (spec M3): Services mega-menu, Log in dropdown (Patient / Doctor),
 * "Book consultation" CTA, and a full-screen menu on tablets and phones.
 */
export default function Navbar({ consultationFrom, services = [] }) {
  const megaGroups = useMemo(
    () => SERVICE_CATEGORIES.filter((c) => c.value !== "all").map((c) => ({ ...c, items: services.filter((s) => s.category === c.value) })).filter((g) => g.items.length),
    [services],
  );
  const pathname = usePathname();
  const [menu, setMenu] = useState(null); // "services" | "login" | null
  const [drawer, setDrawer] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const navRef = useRef(null);
  const close = () => setMenu(null);
  useDismiss(Boolean(menu), close, navRef);

  // Close everything on navigation (state reset during render, no effect needed)
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenu(null);
    setDrawer(false);
  }

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    if (!drawer) return undefined;
    const onKey = (e) => e.key === "Escape" && setDrawer(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawer]);

  const toggle = (name) => setMenu((m) => (m === name ? null : name));

  return (
    <header className={styles.header}>
      <nav ref={navRef} className={`container ${styles.nav}`} aria-label="Main">
        <Logo />

        <ul className={styles.links}>
          {NAV_LINKS.map((link) =>
            link.mega ? (
              <li key={link.href}>
                <button
                  type="button"
                  className={`${styles.link} ${isActive(pathname, link.href) ? styles.active : ""}`}
                  aria-expanded={menu === "services"}
                  aria-controls="services-menu"
                  onClick={() => toggle("services")}
                >
                  {link.label}
                  <Icon name="down" size={16} strokeWidth={2} className={menu === "services" ? styles.flip : ""} />
                </button>
              </li>
            ) : (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`${styles.link} ${isActive(pathname, link.href) ? styles.active : ""}`}
                  aria-current={isActive(pathname, link.href) ? "page" : undefined}
                >
                  {link.label}
                </Link>
              </li>
            ),
          )}
        </ul>

        <div className={styles.actions}>
          <div className={styles.dropdownWrap}>
            <Button variant="ghost" size="sm" icon="down" className={menu === "login" ? styles.flipIcon : ""} aria-expanded={menu === "login"} aria-controls="login-menu" onClick={() => toggle("login")}>
              Log in
            </Button>
            {menu === "login" && (
              <div id="login-menu" className={styles.dropdown}>
                {LOGIN_LINKS.map((l) => (
                  <a key={l.href} href={l.href} className={styles.dropdownItem}>
                    <IconTile name={l.icon} size="sm" />
                    <span>
                      <strong>{l.label}</strong>
                      <small>{l.description}</small>
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>
          <Button size="sm" href={ROUTES.appointment} icon="arrow">
            Book consultation
          </Button>
        </div>

        <IconButton className={styles.menuButton} icon="menu" label="Open menu" aria-expanded={drawer} aria-controls="mobile-menu" onClick={() => setDrawer(true)} />

        {menu === "services" && (
          <div id="services-menu" className={styles.mega}>
            <div className={styles.megaGroups}>
              {megaGroups.map((g) => (
                <div key={g.value}>
                  <p className={styles.megaTitle}>{g.label}</p>
                  <ul>
                    {g.items.map((s) => (
                      <li key={s.id}>
                        <Link href={ROUTES.service(s.id)} className={styles.megaLink}>
                          <span>{s.title}</span>
                          <span className={`${styles.megaPrice} tabular`}>€{s.price}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className={styles.megaPromo}>
              <IconTile name="stetho" tone="navy" />
              <p className={styles.megaPromoTitle}>Not sure what you need?</p>
              <p>Start with a GP consultation{consultationFrom ? ` from €${consultationFrom}` : ""} — they&apos;ll guide you.</p>
              <Button size="sm" variant="soft" href={`${ROUTES.appointment}?service=gp-video`} icon="arrow">
                Book a GP
              </Button>
              <Link href={ROUTES.services} className={styles.megaAll}>
                All services & prices →
              </Link>
            </div>
          </div>
        )}
      </nav>

      {drawer && (
        <div id="mobile-menu" className={styles.drawer} role="dialog" aria-modal="true" aria-label="Menu">
          <div className={`container ${styles.drawerTop}`}>
            <Logo />
            <IconButton icon="x" label="Close menu" onClick={() => setDrawer(false)} autoFocus />
          </div>
          <div className={`container ${styles.drawerBody}`}>
            <details className={styles.drawerGroup}>
              <summary className={styles.mobileLink}>
                Services <Icon name="down" size={18} />
              </summary>
              <ul>
                {services.map((s) => (
                  <li key={s.id}>
                    <Link href={ROUTES.service(s.id)} className={styles.mobileSub}>
                      {s.title} <span className="tabular">from €{s.price}</span>
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href={ROUTES.services} className={styles.mobileSub}>
                    <strong>All services & prices</strong>
                  </Link>
                </li>
              </ul>
            </details>
            <ul>
              {NAV_LINKS.filter((l) => !l.mega).map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={`${styles.mobileLink} ${isActive(pathname, link.href) ? styles.active : ""}`}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className={styles.mobileActions}>
              <Button href={ROUTES.appointment} icon="arrow" block size="lg">
                Book consultation
              </Button>
              {LOGIN_LINKS.map((l) => (
                <Button key={l.href} variant="secondary" href={l.href} block>
                  {l.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
