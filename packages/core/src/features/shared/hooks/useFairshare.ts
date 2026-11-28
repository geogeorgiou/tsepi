import { useContext } from "react";
import { type Ctx, FairshareContext } from "../utils/context";

export function useFairshare(): Ctx {
  const ctx = useContext(FairshareContext);
  if (!ctx) throw new Error("useFairshare must be used inside <FairshareProvider>");
  return ctx;
}
