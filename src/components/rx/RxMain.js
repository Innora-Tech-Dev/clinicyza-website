import RxActions from "./RxActions";
import styles from "../verify/verify.module.css";

const day = (iso) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" }) : "—");

/**
 * /rx/[token] — the pharmacy's secure link to an e-prescription (spec M7 "Send to pharmacy"). The link
 * expires after 30 days; the pharmacy can download the signed PDF and mark it dispensed.
 */
export default function RxMain({ token, result }) {
  const r = result.data;
  if (!r) {
    return (
      <section className={styles.wrap}>
        <div className={`${styles.card} ${styles.void}`}>
          <p className={styles.eyebrow}>E-prescription</p>
          <h1 className={styles.title}>Link not available</h1>
          <p className={styles.text}>{result.status === 404 ? "This link has expired or the prescription was cancelled. Ask the prescriber to send it again." : (result.error ?? "Please try again in a moment.")}</p>
        </div>
      </section>
    );
  }
  const statusClass = r.status === "valid" ? styles.statusValid : r.status === "void" ? styles.statusVoid : styles.statusDone;
  return (
    <section className={styles.wrap} aria-labelledby="rx-title">
      <div className={`${styles.card} ${styles.wide}`}>
        <div className={styles.head}>
          <div>
            <p className={styles.eyebrow}>E-prescription · {r.number}</p>
            <h1 id="rx-title" className={styles.title}>
              {r.patient.name}
            </h1>
          </div>
          <span className={`${styles.status} ${statusClass}`}>{r.status === "valid" ? "Valid — not dispensed" : r.status === "void" ? "Cancelled — do not dispense" : `Dispensed ${day(r.dispensedAt)}`}</span>
        </div>
        <dl className={styles.facts}>
          <div>
            <dt>Date of birth</dt>
            <dd>{day(r.patient.dob)}</dd>
          </div>
          <div>
            <dt>Patient ID</dt>
            <dd>{r.patient.idNumber || "—"}</dd>
          </div>
          <div>
            <dt>Prescriber</dt>
            <dd>
              {r.prescriber.name}
              {r.prescriber.registrationNumber && ` · ${r.prescriber.registrationNumber}`}
            </dd>
          </div>
          <div>
            <dt>Issued</dt>
            <dd>{day(r.issuedAt)}</dd>
          </div>
        </dl>
        {r.patient.allergies?.length > 0 && <p className={styles.allergy}>Known allergies: {r.patient.allergies.join(", ")}</p>}
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Medication</th>
              <th>Dose / frequency</th>
              <th>Duration</th>
              <th>Qty</th>
            </tr>
          </thead>
          <tbody>
            {r.items.map((i, n) => (
              <tr key={`${i.name}-${n}`}>
                <td>
                  <strong>{[i.name, i.strength, i.form].filter(Boolean).join(" ")}</strong>
                  {i.controlled && <span className={styles.controlled}>Controlled · {i.quantityWords}</span>}
                  {i.repeats > 0 && <div>{i.repeats} repeat{i.repeats > 1 ? "s" : ""}</div>}
                </td>
                <td>{[i.dose, i.frequency, i.route].filter(Boolean).join(" · ")}</td>
                <td>{i.days ? `${i.days} days` : "—"}</td>
                <td>{i.quantity || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {r.pharmacistNote && (
          <p className={styles.text} style={{ textAlign: "left", margin: "0 0 12px" }}>
            <strong>Note to pharmacist:</strong> {r.pharmacistNote}
          </p>
        )}
        <RxActions token={token} status={r.status} />
        <p className={styles.small} style={{ marginTop: 16 }}>
          Sent to {r.pharmacy || "your pharmacy"} through Clinicyza. Check the patient&apos;s identity before dispensing. {r.verifyUrl && <>Verify: {r.verifyUrl.replace(/^https?:\/\//, "")}</>}
        </p>
      </div>
    </section>
  );
}
