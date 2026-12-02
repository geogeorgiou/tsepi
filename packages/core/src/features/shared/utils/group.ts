import { z } from "zod";
import type { FormErrorCode, Group } from "../types";
import { CURRENCIES } from "./money";

export const GROUP_ERRORS = {
  name: "groupNameRequired",
  currency: "currencyRequired",
} as const satisfies Record<string, FormErrorCode>;

export const MEMBER_ERRORS = {
  name: "memberNameRequired",
  duplicate: "memberDuplicate",
} as const satisfies Record<string, FormErrorCode>;

export const cleanName = (s: string) => s.trim().replace(/\s+/g, " ");

export const splitNames = (raw: string) => raw.split(/[,\n]/).map(cleanName).filter(Boolean);

export const groupSchema = z.object({
  name: z.string().refine((n) => cleanName(n) !== "", { error: GROUP_ERRORS.name }),
  memberNames: z.array(z.string()),
  currency: z.enum(CURRENCIES, { error: GROUP_ERRORS.currency }),
  me: z.number().int().nonnegative().optional(),
});

export type GroupInput = z.infer<typeof groupSchema>;

export function memberSchema(group: Group) {
  const taken = new Set(group.members.map((m) => m.name.toLowerCase()));
  return z.object({
    name: z
      .string()
      .refine((n) => cleanName(n) !== "", { error: MEMBER_ERRORS.name, abort: true })
      .refine((n) => !taken.has(cleanName(n).toLowerCase()), { error: MEMBER_ERRORS.duplicate }),
  });
}
