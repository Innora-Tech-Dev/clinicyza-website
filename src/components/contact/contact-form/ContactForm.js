"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Form } from "antd";
import { COUNTRIES, ROUTES } from "@/constants/constants";
import { applyFieldErrors, submitContactForm } from "@/services/forms";
import Button from "@/ui-components/buttons/Button";
import Icon from "@/ui-components/icons/Icon";
import { Checkbox, PhoneField, SelectField, TextAreaField, TextField } from "@/ui-components/inputs";
import styles from "./contactForm.module.css";

// Keys match ENQUIRY_TOPICS in clinicyza-server/constants/content.js (Admin › Contact enquiries)
const TOPICS = [
  { value: "support", label: "Help with a booking or my account" },
  { value: "complaint", label: "A complaint" },
  { value: "partnerships", label: "Partnerships" },
  { value: "press", label: "Press" },
  { value: "careers", label: "Careers" },
  { value: "other", label: "Something else" },
];

/** Contact form (spec M3) → ContactEnquiry in Admin › Website content › Contact enquiries. */
export default function ContactForm() {
  const [form] = Form.useForm();
  const pathname = usePathname();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [sent, setSent] = useState(null);
  const [dialCode, setDialCode] = useState(COUNTRIES[0].dialCode);

  const onFinish = async (values) => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await submitContactForm({
        name: values.name,
        email: values.email,
        phone: values.phone ? `${dialCode} ${values.phone}` : undefined,
        organisation: values.organisation || undefined,
        topic: values.topic,
        subject: values.subject || undefined,
        message: values.message,
        consentToContact: Boolean(values.consent),
        source: pathname,
        website: values.website || undefined,
      });
      setSent(res.reference);
      form.resetFields();
    } catch (err) {
      setError(err.code === "RATE_LIMITED" ? "You've sent several messages already. Please try again later." : applyFieldErrors(form, err));
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className={styles.card} role="status">
        <span className={styles.sentIcon}>
          <Icon name="check" size={26} strokeWidth={2.4} />
        </span>
        <h2 className={styles.title}>Message sent</h2>
        <p className="text-body">
          Thanks — we usually reply within one working day. Your reference is <strong className="tabular">{sent}</strong>. We&apos;ve emailed you a copy.
        </p>
        <Button variant="secondary" onClick={() => setSent(null)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.card}>
      <h2 className={styles.title}>Send us a message</h2>
      <p className={styles.warning}>
        <Icon name="alert" size={16} /> Please don&apos;t include medical details. For medical questions, book a consultation.
      </p>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <Form form={form} layout="vertical" requiredMark={false} onFinish={onFinish} disabled={submitting} initialValues={{ topic: "support" }}>
        <div className={styles.row}>
          <Form.Item label="Full name" name="name" rules={[{ required: true, whitespace: true, message: "Please enter your name" }]}>
            <TextField placeholder="Giulia Rossi" autoComplete="name" />
          </Form.Item>
          <Form.Item label="Email" name="email" rules={[{ required: true, message: "Please enter your email" }, { type: "email", message: "Enter a valid email address" }]}>
            <TextField placeholder="giulia.rossi@email.it" autoComplete="email" inputMode="email" />
          </Form.Item>
        </div>
        <div className={styles.row}>
          <Form.Item label="Topic" name="topic" rules={[{ required: true, message: "Please choose a topic" }]}>
            <SelectField options={TOPICS} />
          </Form.Item>
          <Form.Item label="Mobile (optional)" name="phone" rules={[{ pattern: /^[0-9 ()-]{5,20}$/, message: "Enter a valid number" }]}>
            <PhoneField dialCode={dialCode} onDialCodeChange={setDialCode} placeholder="347 218 5590" />
          </Form.Item>
        </div>
        <div className={styles.row}>
          <Form.Item label="Organisation (optional)" name="organisation">
            <TextField placeholder="Company or clinic" autoComplete="organization" />
          </Form.Item>
          <Form.Item label="Subject (optional)" name="subject">
            <TextField placeholder="What's it about?" maxLength={160} />
          </Form.Item>
        </div>
        <Form.Item label="Message" name="message" rules={[{ required: true, message: "Please write a message" }, { min: 10, message: "Tell us a little more (at least 10 characters)" }]}>
          <TextAreaField placeholder="How can we help?" maxLength={5000} showCount />
        </Form.Item>
        {/* Honeypot: hidden from people, bots fill it in */}
        <Form.Item name="website" hidden>
          <input tabIndex={-1} autoComplete="off" />
        </Form.Item>
        <Form.Item name="consent" valuePropName="checked" rules={[{ validator: (_, v) => (v ? Promise.resolve() : Promise.reject(new Error("Please agree so we can reply"))) }]}>
          <Checkbox>
            I agree that Clinicyza may contact me about this message, as described in the <Link href={ROUTES.privacy}>Privacy policy</Link>
          </Checkbox>
        </Form.Item>
        <Button type="submit" icon="arrow" loading={submitting} loadingText="Sending…">
          Send message
        </Button>
      </Form>
    </div>
  );
}
