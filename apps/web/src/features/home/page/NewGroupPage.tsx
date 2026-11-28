import { href, navigate } from "../../shared/utils/routes";
import { NewGroupForm } from "../components/NewGroupForm";

export interface NewGroupPageProps {
  /** Leave the form without creating; omit it when there's nowhere to go back to. */
  onCancel?: () => void;
}

/** `#/new`: the new group form, which opens the group once it's created. */
export function NewGroupPage({ onCancel }: NewGroupPageProps) {
  return <NewGroupForm onCreated={(id) => navigate(href.group(id))} onCancel={onCancel} />;
}
