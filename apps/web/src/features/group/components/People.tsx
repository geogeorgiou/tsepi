import { canRemoveMember, type Group, type Id } from "@fairshare/core";
import { useFairshare } from "@fairshare/core/react";
import { row } from "@fairshare/theme/recipes";
import { useState } from "react";
import { Avatar } from "../../shared/components/Avatar";
import { Button } from "../../shared/components/Button";
import { IconButton } from "../../shared/components/IconButton";
import { Input } from "../../shared/components/Input";
import { Card } from "./Card";

export function People({ group, onSetMe }: { group: Group; onSetMe: (id: Id) => void }) {
  const { dispatch } = useFairshare();
  const [newMember, setNewMember] = useState("");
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
                onClick={() =>
                  dispatch({ type: "removeMember", groupId: group.id, memberId: m.id })
                }
              />
            )}
          </li>
        ))}
      </ul>
      <form
        className={row()}
        onSubmit={(e) => {
          e.preventDefault();
          dispatch({ type: "addMember", groupId: group.id, name: newMember });
          setNewMember("");
        }}
      >
        <Input
          aria-label="Name"
          value={newMember}
          onChange={(e) => setNewMember(e.target.value)}
          placeholder="Add person"
        />
        <Button disabled={!newMember.trim()}>Add</Button>
      </form>
    </Card>
  );
}
