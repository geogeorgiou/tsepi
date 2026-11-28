import { FairshareProvider, type StorageAdapter } from "@fairshare/core/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import "./styles.css";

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
