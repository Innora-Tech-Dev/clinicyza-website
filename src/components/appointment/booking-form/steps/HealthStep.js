"use client";

import { useEffect, useRef, useState } from "react";
import { Select } from "antd";
import { pharmacies as searchPharmacies, uploadAttachment } from "@/services/patient";
import Icon from "@/ui-components/icons/Icon";
import { Checkbox, SelectField, TextAreaField } from "@/ui-components/inputs";
import styles from "../bookingFlow.module.css";

export const DURATIONS = [
  { value: "today", label: "Since today" },
  { value: "few_days", label: "A few days" },
  { value: "about_a_week", label: "About a week" },
  { value: "few_weeks", label: "A few weeks" },
  { value: "months", label: "Months or longer" },
  { value: "not_sure", label: "Not sure" },
];
const MAX_FILES = 5;
const MAX_BYTES = 4 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "application/pdf"];

/**
 * Step 3 · Health details (spec §3.1, Patient p.11): reason, how long, optional photos, allergies and
 * medications pre-filled from the profile (confirm or edit), and the pharmacy (pre-selected, changeable).
 * Controlled: the parent keeps `value` so going back and forth never loses what was typed.
 */
export default function HealthStep({ value, onChange, doctorName, country, errors = {} }) {
  const set = (patch) => onChange({ ...value, ...patch });
  const fileInput = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [changingPharmacy, setChangingPharmacy] = useState(false);
  const [pharmacyQuery, setPharmacyQuery] = useState("");
  const [pharmacyList, setPharmacyList] = useState([]);

  useEffect(() => {
    if (!changingPharmacy) return undefined;
    let cancelled = false;
    const t = setTimeout(() => {
      searchPharmacies(country, pharmacyQuery)
        .then((d) => !cancelled && setPharmacyList(d.items))
        .catch(() => !cancelled && setPharmacyList([]));
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [changingPharmacy, pharmacyQuery, country]);

  const addFiles = async (list) => {
    setUploadError(null);
    const files = [...list].slice(0, MAX_FILES - value.files.length);
    for (const file of files) {
      if (!TYPES.includes(file.type)) {
        setUploadError(`${file.name}: upload a JPG, PNG or PDF.`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        setUploadError(`${file.name} is larger than 4 MB. Try a smaller photo or a screenshot.`);
        continue;
      }
      setUploading(true);
      try {
        const saved = await uploadAttachment(file);
        onChange((v) => ({ ...v, files: [...v.files, saved] }));
      } catch (error) {
        setUploadError(error.message);
      } finally {
        setUploading(false);
      }
    }
  };

  return (
    <div className={styles.stack}>
      <TextAreaField
        id="health-reason"
        label="Reason for your visit"
        required
        maxLength={1000}
        rows={4}
        placeholder="For example: what you feel, where, and what makes it better or worse."
        value={value.reason}
        onChange={(e) => set({ reason: e.target.value })}
        status={errors.reason && "error"}
        message={errors.reason ?? `Only ${doctorName ?? "your doctor"} and the Clinicyza care team can read this.`}
      />

      <SelectField id="health-duration" label="How long have you had it?" placeholder="Choose" options={DURATIONS} value={value.duration} onChange={(v) => set({ duration: v })} fieldClassName={styles.half} />

      <div>
        <p className={styles.fieldLabel}>Photos or documents (optional)</p>
        <div className={styles.uploadRow}>
          {value.files.map((f) => (
            <span key={f.id} className={styles.fileChip}>
              <Icon name={f.contentType === "application/pdf" ? "doc" : "eye"} size={16} />
              <span className={styles.fileName}>{f.name}</span>
              <button type="button" aria-label={`Remove ${f.name}`} onClick={() => set({ files: value.files.filter((x) => x.id !== f.id) })}>
                <Icon name="x" size={14} />
              </button>
            </span>
          ))}
          {value.files.length < MAX_FILES && (
            <button type="button" className={styles.addFile} onClick={() => fileInput.current?.click()} disabled={uploading}>
              <Icon name={uploading ? "refresh" : "upload"} size={16} /> {uploading ? "Uploading…" : "Add photo"}
            </button>
          )}
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,application/pdf" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
        </div>
        <small className={styles.hint}>
          <Icon name="lock" size={14} /> JPG, PNG or PDF, up to 4 MB each. Only your doctor and Clinicyza&apos;s care team can see them.
        </small>
        {uploadError && (
          <p className={styles.errorLine} role="alert">
            <Icon name="alert" size={16} /> {uploadError}
          </p>
        )}
      </div>

      <div className={styles.card}>
        <div className={styles.cardHead}>
          <h3 className={styles.h3}>Allergies &amp; medications</h3>
        </div>
        <label className={styles.fieldLabel} htmlFor="health-allergies">
          Allergies
        </label>
        <Select id="health-allergies" mode="tags" style={{ width: "100%" }} placeholder="Type an allergy and press Enter — or leave empty if none" value={value.allergies} onChange={(v) => set({ allergies: v, healthConfirmed: false })} tokenSeparators={[","]} open={false} suffix={null} />
        <label className={styles.fieldLabel} htmlFor="health-medications">
          Medications you take
        </label>
        <Select id="health-medications" mode="tags" style={{ width: "100%" }} placeholder="e.g. Levothyroxine 50 mcg — or leave empty if none" value={value.medications} onChange={(v) => set({ medications: v, healthConfirmed: false })} tokenSeparators={[","]} open={false} suffix={null} />
        <Checkbox checked={value.healthConfirmed} onChange={(e) => set({ healthConfirmed: e.target.checked })}>
          {value.allergies.length || value.medications.length ? "This is still correct" : "I have no allergies and take no regular medication"}
        </Checkbox>
        {errors.healthConfirmed && <small className={styles.fieldError}>{errors.healthConfirmed}</small>}
      </div>

      <div className={styles.pharmacy}>
        <Icon name="building" size={20} />
        <div className={styles.pharmacyText}>
          <small>Pharmacy for e-prescriptions</small>
          {value.pharmacy ? (
            <>
              <strong>{value.pharmacy.name}</strong>
              <small>{value.pharmacy.address}</small>
            </>
          ) : (
            <strong>No partner pharmacy chosen yet</strong>
          )}
        </div>
        {!changingPharmacy && (
          <button type="button" className={styles.linkButton} onClick={() => setChangingPharmacy(true)}>
            {value.pharmacy ? "Change" : "Choose"}
          </button>
        )}
      </div>
      {changingPharmacy && (
        <Select
          showSearch
          autoFocus
          defaultOpen
          aria-label="Search partner pharmacies"
          placeholder="Search by name, city or postcode"
          filterOption={false}
          onSearch={setPharmacyQuery}
          notFoundContent="No partner pharmacies match"
          style={{ width: "100%" }}
          options={pharmacyList.map((p) => ({ value: p.id, label: `${p.name} · ${p.address}, ${p.city}` }))}
          onChange={(id) => {
            const p = pharmacyList.find((x) => x.id === id);
            set({ pharmacy: p ? { id: p.id, name: p.name, address: `${p.address}, ${p.city}` } : null });
            setChangingPharmacy(false);
          }}
          onBlur={() => setChangingPharmacy(false)}
        />
      )}
    </div>
  );
}
