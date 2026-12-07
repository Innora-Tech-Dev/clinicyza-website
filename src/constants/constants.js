/**
 * App-wide constants: brand, contact details, social links, navigation, pricing.
 * Change values here — never hardcode them inside components.
 * Environment-specific values (URLs, keys) live in .env.local → src/config/env.js
 */

import { env } from "@/config/env";

/* ---------- Brand ---------- */
export const SITE = {
  name: "Clinicyza",
  legalName: "Clinicyza Health Ltd.",
  tagline: "Your doctor, wherever life takes you.",
  description:
    "Same-day video consultations with EU-licensed doctors. E-prescriptions go straight to your pharmacy; certificates arrive by email.",
  url: env.siteUrl,
  portalUrl: env.portalUrl,
  locale: "en",
  foundedYear: 2026,
};

/* ---------- Contact ---------- */
export const CONTACT = {
  supportEmail: "support@clinicyza.com",
  infoEmail: "hello@clinicyza.com",
  doctorsEmail: "doctors@clinicyza.com",
  privacyEmail: "privacy@clinicyza.com",
  phone: "+39 02 0000 0000",
  phoneHref: "tel:+390200000000",
  whatsapp: "+39 300 000 0000",
  whatsappHref: "https://wa.me/393000000000",
  address: "Via Example 1, 20121 Milan, Italy",
  hours: "Doctors available 7 days a week, 07:00 – 23:00 CET",
};

/* ---------- Social links ---------- */
export const SOCIAL_LINKS = [
  { key: "instagram", label: "Instagram", href: "https://instagram.com/clinicyza" },
  { key: "facebook", label: "Facebook", href: "https://facebook.com/clinicyza" },
  { key: "linkedin", label: "LinkedIn", href: "https://linkedin.com/company/clinicyza" },
  { key: "x", label: "X", href: "https://x.com/clinicyza" },
];

/* ---------- Routes ---------- */
export const ROUTES = {
  home: "/",
  about: "/about",
  services: "/services",
  service: (slug) => `/services/${slug}`,
  blog: "/blog",
  post: (slug) => `/blog/${slug}`,
  faqs: "/faqs",
  contact: "/contact",
  appointment: "/appointment",
  doctorRegistration: "/doctor-registeration",
  login: `${env.portalUrl}/patient/login`,
  signup: `${env.portalUrl}/patient/signup`,
  doctorLogin: `${env.portalUrl}/doctor/login`,
  privacy: "/privacy",
  terms: "/terms",
  cookies: "/cookies",
  refunds: "/refunds",
  telemedicineConsent: "/telemedicine-consent",
};

/* Main navigation. "Services" opens the mega-menu (data/services.js). */
export const NAV_LINKS = [
  { label: "Services", href: ROUTES.services, mega: true },
  { label: "About", href: ROUTES.about },
  { label: "Blog", href: ROUTES.blog },
  { label: "FAQs", href: ROUTES.faqs },
  { label: "For doctors", href: ROUTES.doctorRegistration },
  { label: "Contact", href: ROUTES.contact },
];

export const LOGIN_LINKS = [
  { label: "Patient login", description: "Appointments, prescriptions, messages", href: ROUTES.login, icon: "user" },
  { label: "Doctor login", description: "Schedule and consultations", href: ROUTES.doctorLogin, icon: "stetho" },
];

export const FOOTER_LINKS = [
  {
    title: "Services",
    links: [
      { label: "All services & prices", href: ROUTES.services },
      { label: "Video GP consultation", href: ROUTES.service("gp-video") },
      { label: "Repeat prescription", href: ROUTES.service("repeat-prescription") },
      { label: "Sick note", href: ROUTES.service("sick-note") },
      { label: "Book consultation", href: ROUTES.appointment },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: ROUTES.about },
      { label: "Blog", href: ROUTES.blog },
      { label: "FAQs", href: ROUTES.faqs },
      { label: "Join as a doctor", href: ROUTES.doctorRegistration },
      { label: "Contact", href: ROUTES.contact },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy policy", href: ROUTES.privacy },
      { label: "Terms of service", href: ROUTES.terms },
      { label: "Cookie policy", href: ROUTES.cookies },
      { label: "Refund policy", href: ROUTES.refunds },
      { label: "Telemedicine consent", href: ROUTES.telemedicineConsent },
    ],
  },
  {
    title: "Portals",
    links: [
      { label: "Patient login", href: ROUTES.login },
      { label: "Create an account", href: ROUTES.signup },
      { label: "Doctor login", href: ROUTES.doctorLogin },
    ],
  },
];

/* ---------- Business ---------- */
export const CURRENCY_SYMBOL = "€";

/**
 * Fallback marketing figures — the live values come from admin System settings
 * (GET /public/site → settings.general.marketing). Never show these if the API answers.
 */
export const DEFAULT_MARKETING = {
  consultationFrom: 35,
  averageWaitMinutes: 15,
  doctorsCount: 120,
  countriesCount: 8,
  patientRating: 4.8,
  consultationsCount: 25000,
};


export const COUNTRIES = [
  { value: "IT", label: "Italy", dialCode: "+39" },
  { value: "ES", label: "Spain", dialCode: "+34" },
  { value: "FR", label: "France", dialCode: "+33" },
  { value: "DE", label: "Germany", dialCode: "+49" },
  { value: "PT", label: "Portugal", dialCode: "+351" },
  { value: "NL", label: "Netherlands", dialCode: "+31" },
  { value: "BE", label: "Belgium", dialCode: "+32" },
  { value: "AT", label: "Austria", dialCode: "+43" },
];

/* Platform languages (spec §1). Used for consultation language, not site translation. */
export const LANGUAGES = ["EN", "IT", "FR", "ES", "DE"];

/* Shown across the product (spec §1) */
export const EMERGENCY = {
  number: "112",
  line: "Medical emergency? Call 112. Clinicyza is for non-urgent care.",
};

/* ---------- Storage keys ---------- */
export const STORAGE_KEYS = {
  cookieConsent: "clinicyza_cookie_consent",
  cookieConsentId: "clinicyza_consent_id",
  country: "clinicyza_country",
};

/* Bump when the cookie policy changes — visitors are asked again. */
export const COOKIE_POLICY_VERSION = "1.0";

/* Shown under medical articles and service pages. */
export const MEDICAL_DISCLAIMER =
  "This article is for general information and is not a substitute for medical advice. If you're worried about your health, speak to a doctor. In an emergency call 112.";
