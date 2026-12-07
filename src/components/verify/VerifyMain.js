import Icon from "@/ui-components/icons/Icon";
import styles from "./verify.module.css";

const day = (iso) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" }) : "");

/**
 * /verify/[code] (spec M7): is this Clinicyza document genuine and still valid? Shows validity, type,
 * number, date and the issuing doctor — never the medical content.
 */
export default function VerifyMain({ code, result }) {
  const r = result.data;
  const state = result.status === 429 ? "busy" : !r ? "error" : !r.found ? "missing" : r.valid ? "valid" : "void";
  const look = {
    valid: { icon: "check", title: "Valid document", text: "This document was issued through Clinicyza and is valid." },
    void: { icon: "x", title: "Not valid", text: `This document was withdrawn by the doctor${r?.voidedAt ? ` on ${day(r.voidedAt)}` : ""}. Don't accept it.` },
    missing: { icon: "search", title: "Document not found", text: "We couldn't find a Clinicyza document with this code. Check the code or scan the QR code again." },
    busy: { icon: "clock", title: "Too many checks", text: "Please wait a few minutes and try again." },
    error: { icon: "info", title: "Couldn't check right now", text: result.error ?? "Please try again in a moment." },
  }[state];
  return (
    <section className={styles.wrap} aria-labelledby="verify-title">
      <div className={`${styles.card} ${styles[state]}`}>
        <span className={styles.badge}>
          <Icon name={look.icon} size={32} />
        </span>
        <p className={styles.eyebrow}>Document verification</p>
        <h1 id="verify-title" className={styles.title}>
          {look.title}
        </h1>
        <p className={styles.text}>{look.text}</p>
        {r?.found && (
          <dl className={styles.facts}>
            <div>
              <dt>Document</dt>
              <dd>
                {r.type} · {r.number}
              </dd>
            </div>
            <div>
              <dt>Issued</dt>
              <dd>{day(r.issuedAt)}</dd>
            </div>
            <div>
              <dt>Doctor</dt>
              <dd>
                {r.doctor.name}
                {r.doctor.registrationNumber && ` · ${r.doctor.registrationNumber}`}
                {r.doctor.licensingAuthority && ` (${r.doctor.licensingAuthority})`}
              </dd>
            </div>
            <div>
              <dt>Patient</dt>
              <dd>{r.patientInitials || "—"}</dd>
            </div>
          </dl>
        )}
        <p className={styles.small}>
          Verification code <code>{code}</code>. For privacy, this page never shows medical details.
        </p>
      </div>
    </section>
  );
}
