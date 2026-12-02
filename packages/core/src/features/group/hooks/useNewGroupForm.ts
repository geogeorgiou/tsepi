import { useState } from "react";
import { useTsepiActions } from "#shared/hooks/useTsepi";
import { toFormError } from "#shared/utils/formError";
import type { FormState, Id } from "#shared/types";
import { GROUP_ERRORS, groupSchema, splitNames } from "#shared/utils/group";
import { CURRENCIES, isCurrency, type Currency } from "#shared/utils/money";

export interface NewGroupFields {
  name: string;
  people: string;
  names: string[];
  meIndex: number | undefined;
  currency: Currency;
}

export interface NewGroupSetters {
  setName: (name: string) => void;
  setPeople: (people: string) => void;
  setMeIndex: (index: number) => void;
  setCurrency: (currency: string) => void;
}

export type NewGroupForm = FormState<NewGroupFields, NewGroupSetters, Id> & {
  currencyOptions: readonly Currency[];
};

export function useNewGroupForm(): NewGroupForm {
  const { createGroup } = useTsepiActions();
  const [name, setName] = useState("");
  const [people, setPeople] = useState("");
  const [pickedMe, setMeIndex] = useState(0);
  const [currency, setCurrencyValue] = useState<Currency>("EUR");

  const names = splitNames(people);
  const meIndex = names.length ? Math.min(pickedMe, names.length - 1) : undefined;

  const parsed = groupSchema.safeParse({ name, memberNames: names, currency, me: meIndex });
  const issue = parsed.success
    ? null
    : parsed.error.issues.find((i) => name || i.message !== GROUP_ERRORS.name);

  const setCurrency = (value: string) => {
    if (isCurrency(value)) setCurrencyValue(value);
  };

  const submit = () => {
    if (!parsed.success) return null;
    const { name, memberNames, currency, me } = parsed.data;
    const id = createGroup(name, memberNames, currency, me);
    setName("");
    setPeople("");
    setMeIndex(0);
    return id;
  };

  return {
    fields: { name, people, names, meIndex, currency },
    set: { setName, setPeople, setMeIndex, setCurrency },
    currencyOptions: CURRENCIES,
    error: toFormError(issue?.message),
    canSubmit: parsed.success,
    submit,
  };
}
