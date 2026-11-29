import { TsepiProvider, type StorageAdapter } from "@tsepi/core/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import "./styles.css";

const KEY = "tsepi:v1";
const LEGACY_KEY = "fairshare:v1";
const storage: StorageAdapter = {
  load: () => {
    try {
      return localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY);
    } catch {
      return null;
    }
  },
  save: (v) => {
    try {
      localStorage.setItem(KEY, v);
    } catch {}
  },
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <TsepiProvider storage={storage}>
      <App />
    </TsepiProvider>
  </StrictMode>,
);
