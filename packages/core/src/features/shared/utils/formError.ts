import type { FormErrorCode } from "../types";

const CODES: Record<FormErrorCode, true> = {
  groupNameRequired: true,
  currencyRequired: true,
  memberNameRequired: true,
  memberDuplicate: true,
  notEnoughMembers: true,
  amountInvalid: true,
  payerRequired: true,
  splitTooSmall: true,
};

export const toFormError = (message: string | undefined): FormErrorCode | null =>
  message !== undefined && Object.hasOwn(CODES, message) ? (message as FormErrorCode) : null;
