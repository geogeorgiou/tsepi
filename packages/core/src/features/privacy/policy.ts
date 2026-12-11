export const privacyPolicy = {
  developer: "Gstack",
  contactEmail: "gstack.support@gmail.com",
  lastUpdated: "2026-12-11",
  authorityUrl: "https://www.dpa.gr",
  sections: ["stored", "notCollected", "hosting", "deleting", "rights", "children", "changes"],
} as const;

export type PrivacySection = (typeof privacyPolicy.sections)[number];
