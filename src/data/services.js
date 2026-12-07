/**
 * Service categories for the filter tabs. The services themselves (names, prices per country,
 * durations, page content) come from Admin › Catalogue › Services via lib/content.js (M5).
 * Keys match clinicyza-server/constants/catalogue.js.
 */
export const SERVICE_CATEGORIES = [
  { value: "all", label: "All" },
  { value: "general", label: "General" },
  { value: "womens", label: "Women's health" },
  { value: "mens", label: "Men's health" },
  { value: "skin", label: "Skin" },
  { value: "mental", label: "Mental health" },
  { value: "children", label: "Children" },
  { value: "travel", label: "Travel" },
  { value: "specialist", label: "Specialist" },
];

/** "Conditions treated" on the home page. */
export const CONDITIONS = [
  "Cold & flu", "Sore throat", "UTIs", "Acne", "Eczema", "Allergies", "Anxiety", "Insomnia",
  "Contraception", "Erectile dysfunction", "Travel sickness", "Stomach bugs", "Back pain", "Migraine",
];
