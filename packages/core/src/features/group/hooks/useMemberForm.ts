import { useState } from "react";
import { useTsepiActions } from "#shared/hooks/useTsepi";
import { toFormError } from "#shared/utils/formError";
import type { FormState, Group } from "#shared/types";
import { memberSchema } from "#shared/utils/group";

export interface MemberFields {
  name: string;
}

export interface MemberSetters {
  setName: (name: string) => void;
}

export type MemberForm = FormState<MemberFields, MemberSetters>;

export function useMemberForm(group: Group): MemberForm {
  const { addMember } = useTsepiActions();
  const [name, setName] = useState("");

  const parsed = memberSchema(group).safeParse({ name });
  const issue = parsed.success || !name ? null : parsed.error.issues[0];

  const submit = () => {
    if (!parsed.success) return null;
    addMember(group.id, parsed.data.name);
    setName("");
    return true as const;
  };

  return {
    fields: { name },
    set: { setName },
    error: toFormError(issue?.message),
    canSubmit: parsed.success,
    submit,
  };
}
