import { type FormErrorCode, MIN_SPLIT } from "@tsepi/core";
import { useT } from "@tsepi/i18n";

export function useFormErrorText(): (code: FormErrorCode | null) => string | null {
  const t = useT();
  return (code) => (code ? t(`errors.${code}`, { min: MIN_SPLIT }) : null);
}
