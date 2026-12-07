"use client";

import { useState } from "react";
import { Input } from "antd";
import { ROUTES } from "@/constants/constants";
import { fieldErrors, login, resendCode, signup, verifyEmail } from "@/services/patient";
import Button from "@/ui-components/buttons/Button";
import Icon from "@/ui-components/icons/Icon";
import { Checkbox, SelectField, TextField } from "@/ui-components/inputs";
import styles from "../bookingFlow.module.css";

const GENDERS = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "other", label: "Other / prefer not to say" },
];
const LANGS = [
  { value: "en", label: "English" },
  { value: "it", label: "Italiano" },
  { value: "es", label: "Español" },
  { value: "fr", label: "Français" },
  { value: "de", label: "Deutsch" },
];

/**
 * Guest booking (spec §3.1): "email plus set-password creates the patient account before payment".
 * New patients sign up here (6-digit email code), returning ones log in. Both end signed in.
 */
export default function AccountStep({ country, onSignedIn }) {
  const [mode, setMode] = useState("new"); // new | login | code
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "", dateOfBirth: "", phone: "", gender: null, preferredLanguage: "en", terms: false, healthData: false, marketing: false });
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e?.target ? (e.target.type === "checkbox" ? e.target.checked : e.target.value) : e }));

  const fail = (error) => {
    setErrors(fieldErrors(error));
    setMessage(error.message);
  };

  const submitSignup = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage(null);
    try {
      const res = await signup({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password,
        dateOfBirth: form.dateOfBirth,
        phone: form.phone,
        gender: form.gender,
        country,
        preferredLanguage: form.preferredLanguage,
        consents: { terms: form.terms, healthData: form.healthData, marketing: form.marketing },
      });
      setMode("code");
      setMessage(`We've sent a 6-digit code to ${res.email}.${res.devCode ? ` (Development code: ${res.devCode})` : ""}`);
    } catch (error) {
      if (error.code === "EMAIL_EXISTS") setMode("login");
      fail(error);
    } finally {
      setBusy(false);
    }
  };

  const submitLogin = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage(null);
    try {
      const res = await login(form.email, form.password);
      onSignedIn(res.user);
    } catch (error) {
      if (error.code === "EMAIL_NOT_VERIFIED") {
        setMode("code");
        setMessage(error.message);
      } else fail(error);
    } finally {
      setBusy(false);
    }
  };

  const submitCode = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const res = await verifyEmail(form.email, code.trim());
      onSignedIn(res.user);
    } catch (error) {
      fail(error);
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    try {
      const res = await resendCode(form.email);
      setMessage(`New code sent.${res.devCode ? ` (Development code: ${res.devCode})` : ""}`);
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <section className={styles.card} aria-labelledby="account-title">
      <div className={styles.cardHead}>
        <Icon name="user" size={20} />
        <h3 id="account-title" className={styles.h3}>
          {mode === "code" ? "Check your email" : "Your Clinicyza account"}
        </h3>
      </div>

      {mode !== "code" && (
        <div className={styles.tabs} role="tablist" aria-label="Account">
          <button type="button" role="tab" aria-selected={mode === "new"} className={mode === "new" ? styles.tabOn : ""} onClick={() => { setMode("new"); setMessage(null); setErrors({}); }}>
            I&apos;m new to Clinicyza
          </button>
          <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? styles.tabOn : ""} onClick={() => { setMode("login"); setMessage(null); setErrors({}); }}>
            I have an account
          </button>
        </div>
      )}

      {message && (
        <p className={Object.keys(errors).length || mode !== "code" ? styles.errorLine : styles.infoLine} role={mode === "code" ? "status" : "alert"}>
          <Icon name={mode === "code" && !Object.keys(errors).length ? "mail" : "alert"} size={18} /> {message}
        </p>
      )}

      {mode === "new" && (
        <form onSubmit={submitSignup} noValidate>
          <p className={styles.note}>One account is for one adult (18+). We use it to keep your consultations, prescriptions and messages together.</p>
          <div className={styles.formGrid}>
            <TextField id="acc-first" label="First name" required value={form.firstName} onChange={set("firstName")} autoComplete="given-name" status={errors.firstName && "error"} message={errors.firstName} />
            <TextField id="acc-last" label="Last name" required value={form.lastName} onChange={set("lastName")} autoComplete="family-name" status={errors.lastName && "error"} message={errors.lastName} />
            <TextField id="acc-email" label="Email" type="email" required value={form.email} onChange={set("email")} autoComplete="email" status={errors.email && "error"} message={errors.email} />
            <TextField id="acc-phone" label="Mobile phone" type="tel" required value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="+39 333 123 4567" status={errors.phone && "error"} message={errors.phone} />
            <TextField id="acc-dob" label="Date of birth" type="date" required value={form.dateOfBirth} onChange={set("dateOfBirth")} autoComplete="bday" status={errors.dateOfBirth && "error"} message={errors.dateOfBirth} />
            <SelectField id="acc-gender" label="Gender" required value={form.gender} onChange={set("gender")} options={GENDERS} placeholder="Choose" status={errors.gender && "error"} message={errors.gender} />
            <TextField id="acc-password" label="Create a password" type="password" required value={form.password} onChange={set("password")} autoComplete="new-password" status={errors.password && "error"} message={errors.password ?? "At least 8 characters, with a number"} />
            <SelectField id="acc-lang" label="Preferred language" value={form.preferredLanguage} onChange={set("preferredLanguage")} options={LANGS} />
          </div>
          <div className={styles.consents}>
            <Checkbox checked={form.terms} onChange={set("terms")}>
              I agree to the <a href={ROUTES.terms} target="_blank" rel="noreferrer">Terms</a> and <a href={ROUTES.privacy} target="_blank" rel="noreferrer">Privacy Policy</a>
            </Checkbox>
            {errors["consents.terms"] && <small className={styles.fieldError}>{errors["consents.terms"]}</small>}
            <Checkbox checked={form.healthData} onChange={set("healthData")}>
              I consent to Clinicyza processing my health data to provide care
            </Checkbox>
            {errors["consents.healthData"] && <small className={styles.fieldError}>{errors["consents.healthData"]}</small>}
            <Checkbox checked={form.marketing} onChange={set("marketing")}>
              Send me occasional health tips and offers (optional)
            </Checkbox>
          </div>
          <Button type="submit" loading={busy} icon="arrow">
            Create account &amp; continue
          </Button>
        </form>
      )}

      {mode === "login" && (
        <form onSubmit={submitLogin} noValidate>
          <div className={styles.formGrid}>
            <TextField id="login-email" label="Email" type="email" required value={form.email} onChange={set("email")} autoComplete="email" status={errors.email && "error"} message={errors.email} />
            <TextField id="login-password" label="Password" type="password" required value={form.password} onChange={set("password")} autoComplete="current-password" status={errors.password && "error"} message={errors.password} />
          </div>
          <div className={styles.actionsRow}>
            <Button type="submit" loading={busy} icon="arrow">
              Log in &amp; continue
            </Button>
            <a className={styles.smallLink} href={`${ROUTES.login.replace("/login", "/forgot-password")}`}>
              Forgot password?
            </a>
          </div>
        </form>
      )}

      {mode === "code" && (
        <form onSubmit={submitCode} noValidate>
          <label className={styles.fieldLabel} htmlFor="acc-code">
            6-digit code
          </label>
          <Input id="acc-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} className={styles.codeInput} status={errors.code ? "error" : undefined} />
          <div className={styles.actionsRow}>
            <Button type="submit" loading={busy} disabled={code.length !== 6} icon="arrow">
              Verify &amp; continue
            </Button>
            <button type="button" className={styles.linkButton} onClick={resend}>
              Send a new code
            </button>
            <button type="button" className={styles.linkButton} onClick={() => { setMode("new"); setMessage(null); }}>
              Change email
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
