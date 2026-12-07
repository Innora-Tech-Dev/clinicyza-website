"use client";

import { useRef } from "react";
import Icon from "@/ui-components/icons/Icon";
import styles from "./documents.module.css";

export const MAX_BYTES = 4 * 1024 * 1024;
const TYPES = ["application/pdf", "image/jpeg", "image/png"];

export const DOCUMENT_KINDS = [
  { kind: "licence", label: "Medical licence", hint: "Your current registration certificate", required: true },
  { kind: "id", label: "Passport or national ID", hint: "Photo page, clearly readable", required: true },
  { kind: "cv", label: "CV", hint: "Optional" },
  { kind: "specialist", label: "Specialist certificate", hint: "If you practise a specialty" },
  { kind: "insurance", label: "Indemnity insurance", hint: "Current policy document" },
];

const fileSize = (b) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/** Checks a file before upload; returns an error message or null. */
export function checkFile(file) {
  if (!TYPES.includes(file.type)) return "Use a PDF, JPG or PNG file";
  if (file.size > MAX_BYTES) return "Files can be up to 4 MB";
  return null;
}

/** One row per document type: pick / replace / remove, with upload status after submitting. */
export default function DocumentPicker({ files, errors, status = {}, onChange }) {
  const inputs = useRef({});
  return (
    <ul className={styles.list}>
      {DOCUMENT_KINDS.map((d) => {
        const file = files[d.kind];
        const st = status[d.kind];
        return (
          <li key={d.kind} className={`${styles.row} ${errors[d.kind] ? styles.hasError : ""}`}>
            <span className={styles.icon}>
              <Icon name={file ? "doc" : "upload"} size={20} />
            </span>
            <div className={styles.info}>
              <p className={styles.label}>
                {d.label} {d.required && <span className={styles.req}>Required</span>}
              </p>
              <p className={styles.hint}>{file ? `${file.name} · ${fileSize(file.size)}` : d.hint}</p>
              {errors[d.kind] && (
                <p className={styles.error} role="alert">
                  {errors[d.kind]}
                </p>
              )}
              {st && <p className={`${styles.status} ${styles[st.state]}`}>{st.message}</p>}
            </div>
            <input
              ref={(el) => (inputs.current[d.kind] = el)}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              className="sr-only"
              id={`doc-${d.kind}`}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) onChange(d.kind, f);
              }}
            />
            <div className={styles.actions}>
              <label htmlFor={`doc-${d.kind}`} className={styles.pick}>
                {file ? "Replace" : "Choose file"}
              </label>
              {file && (
                <button type="button" className={styles.remove} onClick={() => onChange(d.kind, null)} aria-label={`Remove ${d.label}`}>
                  <Icon name="x" size={16} />
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
