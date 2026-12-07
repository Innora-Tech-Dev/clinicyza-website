"use client";

import { useState } from "react";
import Link from "next/link";
import { Form, InputNumber, Radio } from "antd";
import { COUNTRIES, ROUTES } from "@/constants/constants";
import { applyFieldErrors, submitDoctorApplication, uploadApplicationDocument } from "@/services/forms";
import Button from "@/ui-components/buttons/Button";
import Icon from "@/ui-components/icons/Icon";
import { Checkbox, PhoneField, SelectField, TextAreaField, TextField } from "@/ui-components/inputs";
import StepIndicator from "@/ui-components/navigation/StepIndicator";
import DocumentPicker, { DOCUMENT_KINDS, checkFile } from "../documents/DocumentPicker";
import styles from "./registrationForm.module.css";

const STEPS = ["Personal", "Professional", "Background", "Documents", "Consents"];
const STEP_FIELDS = [
  ["firstName", "lastName", "email", "phone", "country", "city"],
  ["specialty", "licenseNumber", "licensingAuthority", "licensedCountries", "yearsExperience", "languages"],
  ["medicalSchool", "graduationYear", "currentPractice", "hoursPerWeek", "disciplinaryHistory", "disciplinaryDetails"],
  [],
  ["accuracy", "backgroundCheck", "privacy"],
];

const SPECIALTIES = ["General Practitioner", "Dermatology", "Gynaecology", "Psychiatry", "Paediatrics", "Travel Medicine", "Urology", "Cardiology", "Other"].map((s) => ({ value: s, label: s }));
const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({ value: c.value, label: c.label }));
const LANGUAGE_OPTIONS = ["English", "Italiano", "Français", "Español", "Deutsch", "Português"].map((l) => ({ value: l, label: l }));
const required = (message) => ({ required: true, message });

/**
 * "Join as a doctor" application (spec M3): personal, professional, background, documents, consents
 * → DoctorApplication in Admin › Doctors › Applications. Documents upload one by one after submitting.
 */
export default function RegistrationForm() {
  const [form] = Form.useForm();
  const disciplinary = Form.useWatch("disciplinaryHistory", form);
  const [step, setStep] = useState(0);
  const [dialCode, setDialCode] = useState(COUNTRIES[0].dialCode);
  const [files, setFiles] = useState({});
  const [fileErrors, setFileErrors] = useState({});
  const [status, setStatus] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null); // { id, reference, uploadToken }

  const pickFile = (kind, file) => {
    setFiles((f) => ({ ...f, [kind]: file ?? undefined }));
    setFileErrors((e) => ({ ...e, [kind]: file ? checkFile(file) : null }));
  };

  const checkDocuments = () => {
    const errs = {};
    for (const d of DOCUMENT_KINDS) {
      if (d.required && !files[d.kind]) errs[d.kind] = `Add your ${d.label.toLowerCase()}`;
      else if (files[d.kind]) errs[d.kind] = checkFile(files[d.kind]);
    }
    setFileErrors(errs);
    return !Object.values(errs).some(Boolean);
  };

  const next = async () => {
    try {
      await form.validateFields(STEP_FIELDS[step]);
      if (step === 3 && !checkDocuments()) return;
      setError(null);
      setStep((s) => s + 1);
      window.scrollTo({ top: document.getElementById("apply")?.offsetTop - 100, behavior: "smooth" });
    } catch {
      /* antd shows field errors */
    }
  };

  /** Upload every document that isn't done yet. */
  const uploadAll = async (app) => {
    let failed = 0;
    for (const d of DOCUMENT_KINDS) {
      const file = files[d.kind];
      if (!file || status[d.kind]?.state === "done") continue;
      setStatus((s) => ({ ...s, [d.kind]: { state: "uploading", message: "Uploading…" } }));
      try {
        await uploadApplicationDocument(app.id, { token: app.uploadToken, kind: d.kind, file });
        setStatus((s) => ({ ...s, [d.kind]: { state: "done", message: "Uploaded" } }));
      } catch (err) {
        failed++;
        setStatus((s) => ({ ...s, [d.kind]: { state: "failed", message: err.details?.[0]?.message ?? err.message } }));
      }
    }
    return failed;
  };

  const onFinish = async () => {
    setSubmitting(true);
    setError(null);
    const v = form.getFieldsValue(true);
    try {
      const app =
        result ??
        (await submitDoctorApplication({
          firstName: v.firstName,
          lastName: v.lastName,
          email: v.email,
          phone: `${dialCode} ${v.phone}`.trim(),
          country: v.country,
          city: v.city || undefined,
          specialty: v.specialty,
          licenseNumber: v.licenseNumber,
          licensingAuthority: v.licensingAuthority || undefined,
          licensedCountries: v.licensedCountries ?? [],
          yearsExperience: v.yearsExperience,
          languages: v.languages ?? [],
          medicalSchool: v.medicalSchool || undefined,
          graduationYear: v.graduationYear || undefined,
          currentPractice: v.currentPractice || undefined,
          hoursPerWeek: v.hoursPerWeek || undefined,
          disciplinaryHistory: v.disciplinaryHistory === "yes",
          disciplinaryDetails: v.disciplinaryHistory === "yes" ? v.disciplinaryDetails : undefined,
          bio: v.bio || undefined,
          consents: { accuracy: Boolean(v.accuracy), backgroundCheck: Boolean(v.backgroundCheck), privacy: Boolean(v.privacy) },
        }));
      setResult(app);
      const failed = await uploadAll(app);
      if (failed) setError(`${failed} document${failed === 1 ? "" : "s"} didn't upload. Try again, or email them to doctors@clinicyza.com with reference ${app.reference}.`);
      else setStep(STEPS.length);
    } catch (err) {
      if (err.code === "APPLICATION_EXISTS") setError(err.message);
      else {
        const msg = applyFieldErrors(form, err);
        const fieldStep = STEP_FIELDS.findIndex((f) => err.details?.some((d) => f.includes(d.field?.split(".").at(-1)) || f.includes(d.field)));
        if (fieldStep >= 0) setStep(fieldStep);
        setError(msg ?? "Please check the highlighted fields.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (step === STEPS.length) {
    return (
      <div className={styles.card} role="status">
        <span className={styles.doneIcon}>
          <Icon name="check" size={28} strokeWidth={2.4} />
        </span>
        <h2 className={styles.title}>Application received</h2>
        <p className="text-body">
          Thank you. Your reference is <strong className="tabular">{result.reference}</strong>. Our clinical governance team verifies every doctor — this
          usually takes 2–3 working days. We&apos;ve sent a confirmation to your email.
        </p>
        <p className="text-body">You can check the status any time by signing in at the doctor portal with your email.</p>
      </div>
    );
  }

  return (
    <div className={styles.card} id="apply">
      <h2 className={styles.title}>Apply to join</h2>
      <StepIndicator steps={STEPS} current={step} className={styles.steps} />

      {error && (
        <p className={styles.error} role="alert">
          <Icon name="alert" size={18} /> {error}
        </p>
      )}

      <Form form={form} layout="vertical" requiredMark={false} disabled={submitting || Boolean(result)} initialValues={{ country: "IT", disciplinaryHistory: "no", languages: ["English"] }}>
        <div hidden={step !== 0}>
          <div className={styles.row}>
            <Form.Item label="First name" name="firstName" rules={[required("Enter your first name")]}>
              <TextField autoComplete="given-name" />
            </Form.Item>
            <Form.Item label="Last name" name="lastName" rules={[required("Enter your last name")]}>
              <TextField autoComplete="family-name" />
            </Form.Item>
          </div>
          <div className={styles.row}>
            <Form.Item label="Email" name="email" rules={[required("Enter your email"), { type: "email", message: "Enter a valid email address" }]}>
              <TextField autoComplete="email" inputMode="email" placeholder="you@email.com" />
            </Form.Item>
            <Form.Item label="Mobile" name="phone" rules={[required("Enter your number"), { pattern: /^[0-9 ()-]{5,20}$/, message: "Enter a valid number" }]}>
              <PhoneField dialCode={dialCode} onDialCodeChange={setDialCode} placeholder="347 218 5590" />
            </Form.Item>
          </div>
          <div className={styles.row}>
            <Form.Item label="Country you live in" name="country" rules={[required("Choose a country")]}>
              <SelectField options={COUNTRY_OPTIONS} />
            </Form.Item>
            <Form.Item label="City" name="city">
              <TextField autoComplete="address-level2" />
            </Form.Item>
          </div>
        </div>

        <div hidden={step !== 1}>
          <div className={styles.row}>
            <Form.Item label="Specialty" name="specialty" rules={[required("Choose your specialty")]}>
              <SelectField placeholder="Choose a specialty" options={SPECIALTIES} showSearch />
            </Form.Item>
            <Form.Item label="Years of experience" name="yearsExperience" rules={[required("Enter your experience")]}>
              <InputNumber min={0} max={70} style={{ width: "100%" }} placeholder="12" />
            </Form.Item>
          </div>
          <div className={styles.row}>
            <Form.Item label="Medical licence number" name="licenseNumber" rules={[required("Enter your licence number"), { min: 3, message: "Check your licence number" }]}>
              <TextField placeholder="e.g. MI-123456" />
            </Form.Item>
            <Form.Item label="Licensing authority" name="licensingAuthority">
              <TextField placeholder="e.g. Ordine dei Medici di Milano" />
            </Form.Item>
          </div>
          <Form.Item label="Countries you're licensed to practise in" name="licensedCountries" rules={[{ required: true, type: "array", min: 1, message: "Choose at least one country" }]}>
            <SelectField mode="multiple" placeholder="Select countries" options={COUNTRY_OPTIONS} />
          </Form.Item>
          <Form.Item label="Languages you consult in" name="languages" rules={[{ required: true, type: "array", min: 1, message: "Choose at least one language" }]}>
            <SelectField mode="multiple" options={LANGUAGE_OPTIONS} />
          </Form.Item>
        </div>

        <div hidden={step !== 2}>
          <div className={styles.row}>
            <Form.Item label="Medical school" name="medicalSchool">
              <TextField placeholder="University of Milan" />
            </Form.Item>
            <Form.Item label="Graduation year" name="graduationYear">
              <InputNumber min={1950} max={new Date().getFullYear()} style={{ width: "100%" }} placeholder="2012" />
            </Form.Item>
          </div>
          <div className={styles.row}>
            <Form.Item label="Current practice or hospital" name="currentPractice">
              <TextField />
            </Form.Item>
            <Form.Item label="Hours per week for Clinicyza" name="hoursPerWeek">
              <InputNumber min={1} max={80} style={{ width: "100%" }} placeholder="10" />
            </Form.Item>
          </div>
          <Form.Item label="Have you ever had a licence restriction, suspension or disciplinary finding?" name="disciplinaryHistory">
            <Radio.Group options={[{ value: "no", label: "No" }, { value: "yes", label: "Yes" }]} />
          </Form.Item>
          {disciplinary === "yes" && (
            <Form.Item label="Please give details" name="disciplinaryDetails" rules={[required("Tell us what happened and when")]}>
              <TextAreaField maxLength={1000} showCount />
            </Form.Item>
          )}
          <Form.Item label="About you (optional)" name="bio">
            <TextAreaField placeholder="Your experience with telemedicine, special interests…" maxLength={2000} />
          </Form.Item>
        </div>

        <div hidden={step !== 3}>
          <p className={styles.help}>PDF, JPG or PNG, up to 4 MB each. Files are encrypted and only seen by our verification team.</p>
          <DocumentPicker files={files} errors={fileErrors} status={status} onChange={pickFile} />
        </div>

        <div hidden={step !== 4}>
          <Form.Item name="accuracy" valuePropName="checked" rules={[{ validator: (_, v) => (v ? Promise.resolve() : Promise.reject(new Error("Please confirm"))) }]}>
            <Checkbox>I confirm the information and documents I&apos;ve provided are accurate and complete.</Checkbox>
          </Form.Item>
          <Form.Item name="backgroundCheck" valuePropName="checked" rules={[{ validator: (_, v) => (v ? Promise.resolve() : Promise.reject(new Error("Please agree to the checks"))) }]}>
            <Checkbox>I agree that Clinicyza may verify my licence, identity and registration with the relevant authorities.</Checkbox>
          </Form.Item>
          <Form.Item name="privacy" valuePropName="checked" rules={[{ validator: (_, v) => (v ? Promise.resolve() : Promise.reject(new Error("Please accept the privacy policy"))) }]}>
            <Checkbox>
              I have read the <Link href={ROUTES.privacy}>Privacy policy</Link> and <Link href={ROUTES.terms}>Terms of service</Link>.
            </Checkbox>
          </Form.Item>
          {Object.keys(status).length > 0 && <DocumentPicker files={files} errors={{}} status={status} onChange={() => {}} />}
        </div>
      </Form>

      <div className={styles.nav}>
        {step > 0 && !result && (
          <Button variant="ghost" iconLeft="left" onClick={() => setStep((s) => s - 1)} disabled={submitting}>
            Back
          </Button>
        )}
        {step < STEPS.length - 1 ? (
          <Button icon="arrow" onClick={next}>
            Continue
          </Button>
        ) : (
          <Button
            icon="arrow"
            loading={submitting}
            loadingText={result ? "Uploading documents…" : "Submitting…"}
            onClick={async () => {
              try {
                if (!result) await form.validateFields(STEP_FIELDS[4]);
                onFinish();
              } catch {
                /* field errors shown */
              }
            }}
          >
            {result ? "Retry upload" : "Submit application"}
          </Button>
        )}
      </div>
    </div>
  );
}
