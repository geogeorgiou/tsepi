import { href, navigate } from "#shared/utils/routes";
import { NewGroupForm } from "../components/NewGroupForm";

export interface NewGroupPageProps {
  onCancel?: () => void;
}

export function NewGroupPage({ onCancel }: NewGroupPageProps) {
  return <NewGroupForm onCreated={(id) => navigate(href.group(id))} onCancel={onCancel} />;
}
