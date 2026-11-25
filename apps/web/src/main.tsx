import { FairshareProvider, type StorageAdapter } from "@fairshare/core/react";
import { toCssVariables } from "@fairshare/theme";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles.css";

// Shared design tokens → CSS custom properties.
const style = document.createElement("style");
style.textContent = toCssVariables();
document.head.appendChild(style);

const KEY = "fairshare:v1";
const storage: StorageAdapter = {
  load: () => {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  save: (v) => {
    try {
      localStorage.setItem(KEY, v);
    } catch {
      /* private mode / quota — keep working in memory */
    }
  },
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <FairshareProvider storage={storage}>
      <App />
    </FairshareProvider>
  </StrictMode>,
);
