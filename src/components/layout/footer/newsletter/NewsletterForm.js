"use client";

import { useState } from "react";
import { subscribeNewsletter } from "@/services/forms";
import Icon from "@/ui-components/icons/Icon";
import styles from "./newsletter.module.css";

/** Newsletter sign-up (double opt-in: we email a confirmation link). */
export default function NewsletterForm({ source = "Website footer", tone = "dark" }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState({ status: "idle" });

  const submit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setState({ status: "error", message: "Enter a valid email address" });
    setState({ status: "sending" });
    try {
      await subscribeNewsletter({ email, source, language: "en" });
      setState({ status: "done" });
    } catch (err) {
      setState({ status: "error", message: err.details?.[0]?.message ?? err.message });
    }
  };

  if (state.status === "done") {
    return (
      <p className={`${styles.done} ${styles[tone]}`} role="status">
        <Icon name="mail" size={18} /> Almost there — check your inbox to confirm.
      </p>
    );
  }

  return (
    <form className={`${styles.form} ${styles[tone]}`} onSubmit={submit} noValidate>
      <label htmlFor={`newsletter-${source}`} className="sr-only">
        Email address
      </label>
      <div className={styles.row}>
        <input
          id={`newsletter-${source}`}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={state.status === "error"}
          aria-describedby={state.status === "error" ? `newsletter-${source}-error` : undefined}
        />
        <button type="submit" disabled={state.status === "sending"}>
          {state.status === "sending" ? "Sending…" : "Subscribe"}
        </button>
      </div>
      {state.status === "error" && (
        <p id={`newsletter-${source}-error`} className={styles.error} role="alert">
          {state.message}
        </p>
      )}
      <p className={styles.note}>Health tips once a month. Unsubscribe any time.</p>
    </form>
  );
}
