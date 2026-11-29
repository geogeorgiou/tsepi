import { createContext } from "react";
import type { TsepiStore } from "./tsepiStore";

export const TsepiContext = createContext<TsepiStore | null>(null);
