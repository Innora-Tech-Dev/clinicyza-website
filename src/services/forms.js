import { env } from "@/config/env";

/**
 * Website form submissions to clinicyza-server (browser side).
 * Errors carry .code, .details (field errors) and .status from the API envelope.
 */
async function send(path, { method = "POST", body, form } = {}) {
  let response;
  try {
    response = await fetch(`${env.apiBaseUrl}${path}`, {
      method,
      headers: form ? undefined : { "Content-Type": "application/json" },
      body: form ?? JSON.stringify(body),
    });
  } catch {
    throw Object.assign(new Error("We couldn't reach Clinicyza. Check your connection and try again."), { code: "NETWORK" });
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || data?.success === false) {
    const err = data?.error ?? {};
    throw Object.assign(new Error(err.message || `Something went wrong (${response.status})`), {
      code: err.code,
      details: Array.isArray(err.details) ? err.details : undefined,
      status: response.status,
    });
  }
  return data?.data ?? null;
}

export const submitContactForm = (values) => send("/public/contact", { body: values });
export const subscribeNewsletter = (values) => send("/public/newsletter", { body: values });
export const saveCookieConsent = (values) => send("/public/cookie-consent", { body: values });

/** Doctor application: JSON first, then each document (multipart) with the returned upload token. */
export const submitDoctorApplication = (values) => send("/public/doctor-applications", { body: values });
export function uploadApplicationDocument(id, { token, kind, file }) {
  const form = new FormData();
  form.set("token", token);
  form.set("kind", kind);
  form.set("file", file);
  return send(`/public/doctor-applications/${id}/documents`, { form });
}

/** Put API field errors on an antd form; returns the message for anything not tied to a field. */
export function applyFieldErrors(form, error) {
  const fields = (error.details ?? []).filter((d) => d.field);
  if (fields.length) {
    form.setFields(fields.map((d) => ({ name: d.field.split("."), errors: [d.message] })));
    return null;
  }
  return error.message;
}
