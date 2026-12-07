"use client";

import { useState } from "react";
import Button from "@/ui-components/buttons/Button";
import styles from "../verify/verify.module.css";

/** Download the signed PDF and mark the prescription dispensed (same-origin API through the rewrite). */
export default function RxActions({ token, status: initial }) {
  const [status, setStatus] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const dispense = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/public/rx/${encodeURIComponent(token)}/dispensed`, { method: "POST" });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error?.message ?? "Couldn't update the prescription");
      setStatus(json.data.status);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div>
      <div className={styles.actions}>
        <a className={styles.download} href={`/api/v1/public/rx/${encodeURIComponent(token)}/pdf?download=1`} download>
          Download signed PDF
        </a>
        {status === "valid" && (
          <Button loading={busy} onClick={dispense}>
            Mark as dispensed
          </Button>
        )}
        {status === "dispensed" && <span className={`${styles.status} ${styles.statusDone}`}>Dispensed ✓</span>}
      </div>
      {error && <p className={styles.small} role="alert">{error}</p>}
    </div>
  );
}
