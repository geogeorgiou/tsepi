import { canRemoveMember, type Group, type Id } from "@tsepi/core";
import { useMemberForm, useTsepiActions } from "@tsepi/core/react";
import { row } from "@tsepi/theme/recipes";
import { Avatar } from "#shared/components/Avatar";
import { Button } from "#shared/components/Button";
import { IconButton } from "#shared/components/IconButton";
import { Input } from "#shared/components/Input";
import { Card } from "./Card";

export function People({ group, onSetMe }: { group: Group; onSetMe: (id: Id) => void }) {
  const { removeMember } = useTsepiActions();
  const f = useMemberForm(group);
  return (
    <Card id="people" title="People" aside={`${group.members.length}`}>
      <ul>
        {group.members.map((m) => (
          <li key={m.id} className="flex min-h-11 items-center gap-3 py-1">
            <Avatar name={m.name} size={32} />
            <span className="min-w-0 flex-1 truncate font-medium">{m.name}</span>
            {m.id === group.meId ? (
              <span className="px-2 text-xs font-semibold text-primary">You</span>
            ) : (
              <button
                type="button"
                className="min-h-11 rounded-full px-3 text-xs font-semibold text-primary hover:bg-nav-active"
                onClick={() => onSetMe(m.id)}
              >
                That's me
              </button>
            )}
            {canRemoveMember(group, m.id) && (
              <IconButton
                aria-label={`Remove ${m.name}`}
                onClick={() => removeMember(group.id, m.id)}
              />
            )}
          </li>
        ))}
      </ul>
      <form
        className={row()}
        onSubmit={(e) => {
          e.preventDefault();
          f.submit();
        }}
      >
        <Input
          aria-label="Name"
          value={f.fields.name}
          onChange={(e) => f.set.setName(e.target.value)}
          placeholder="Add person"
        />
        <Button disabled={!f.canSubmit}>Add</Button>
      </form>
      {f.error && <p className="text-xs text-danger">{f.error}</p>}
    </Card>
  );
}
