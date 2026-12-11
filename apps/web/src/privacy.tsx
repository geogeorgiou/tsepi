import { I18nProvider } from "@tsepi/i18n";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { PrivacyPage, pickLanguage } from "#features/privacy";
import "./styles.css";

const language = pickLanguage(
  new URLSearchParams(location.search).get("lang"),
  navigator.languages,
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <I18nProvider language={language}>
      <main>
        <PrivacyPage />
      </main>
    </I18nProvider>
  </StrictMode>,
);
