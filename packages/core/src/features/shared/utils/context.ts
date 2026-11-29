import { createContext } from "react";
import type { FairshareStore } from "./fairshareStore";

export const FairshareContext = createContext<FairshareStore | null>(null);
