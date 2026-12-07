/** FAQs (website copy). {price} and {wait} are filled from the marketing settings. */
export const FAQ_CATEGORIES = [
  { value: "all", label: "All" },
  { value: "booking", label: "Booking & prices" },
  { value: "care", label: "Consultations" },
  { value: "prescriptions", label: "Prescriptions" },
  { value: "privacy", label: "Privacy & security" },
  { value: "account", label: "Your account" },
];

export const FAQS = [
  { key: "price", category: "booking", home: true, question: "How much does a consultation cost?", answer: "Consultations start from {price}. You see the full price before you book — the price shown is the price you pay, with no hidden fees." },
  { key: "wait", category: "booking", question: "How quickly can I see a doctor?", answer: "Most patients see a doctor the same day — the average wait is under {wait} minutes for urgent appointments." },
  { key: "cancel", category: "booking", question: "Can I cancel or reschedule?", answer: "Yes. Cancel at least 24 hours before for a full refund, and reschedule once for free. See our refund policy for details." },
  { key: "countries", category: "booking", home: true, question: "Which countries do you cover?", answer: "Italy, Spain, France, Germany, Portugal and more EU countries. Doctors are licensed for the countries they see patients in." },
  { key: "languages", category: "care", question: "Can I see a doctor in my language?", answer: "Yes — choose English, Italiano, Français, Español or Deutsch when you book and we'll only show doctors who speak it." },
  { key: "video", category: "care", question: "What do I need for a video consultation?", answer: "A phone, tablet or computer with a camera and a stable internet connection, and a quiet, private place." },
  { key: "after", category: "care", question: "Can I message my doctor afterwards?", answer: "Yes. After your first booking you can message your doctor in your patient portal. Our care team can see conversations to keep you safe." },
  { key: "emergency", category: "care", question: "Is Clinicyza for emergencies?", answer: "No. Clinicyza is for non-urgent care. In a medical emergency call 112." },
  { key: "rx", category: "prescriptions", home: true, question: "Can I get a prescription online?", answer: "Yes. If clinically appropriate, your doctor issues an e-prescription that is sent to the pharmacy you choose." },
  { key: "controlled", category: "prescriptions", question: "Are there medicines you can't prescribe?", answer: "For your safety we don't prescribe controlled drugs such as strong painkillers and some sleeping tablets." },
  { key: "data", category: "privacy", home: true, question: "Is my health data safe?", answer: "Your data is encrypted and we never use health data for advertising. We follow the GDPR — read our privacy policy for details." },
  { key: "who-sees", category: "privacy", question: "Who can see my messages?", answer: "You, your doctor, and authorised Clinicyza staff who moderate conversations for safety and quality." },
  { key: "one-person", category: "account", question: "Can I book for my child or partner?", answer: "No — each account belongs to one adult (18+) and is used to book care for that person only. Your partner can create their own account." },
  { key: "delete", category: "account", question: "Can I delete my account?", answer: "Yes, from your account settings. We keep medical records for as long as the law requires, then delete them." },
];

/** Replace {price} / {wait} with the live marketing figures. */
export const fillFaq = (text, marketing) =>
  text.replace("{price}", `€${marketing.consultationFrom}`).replace("{wait}", String(marketing.averageWaitMinutes));
