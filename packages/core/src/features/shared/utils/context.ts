import { createContext } from "react";
import type { AppState, Id } from "../types";
import type { FairshareStore } from "./fairshareStore";
import type { Action } from "./store";

export interface Ctx {
  state: AppState;
  ready: boolean;
  dispatch: (a: Action) => void;
  createGroup: (name: string, memberNames: string[], currency?: string, me?: number | string) => Id;
}

export const FairshareContext = createContext<FairshareStore | null>(null);
