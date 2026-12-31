import { Show } from "solid-js";
import { NotesView } from "@/components/project/NotesView";
import { useProject } from "@/state/project-context";

export default function NotesRoute() {
  const project = useProject();
  return (
    <Show when={project()}>{(current) => <NotesView project={current()} />}</Show>
  );
}
