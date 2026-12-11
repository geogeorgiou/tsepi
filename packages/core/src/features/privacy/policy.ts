export const privacyPolicy = {
  developer: "Gstack",
  contactEmail: "gstack.support@example.com",
  lastUpdated: "2026-12-11",
  sections: ["stored", "notCollected", "hosting", "deleting", "rights", "children", "changes"],
} as const;

export type PrivacySection = (typeof privacyPolicy.sections)[number];
