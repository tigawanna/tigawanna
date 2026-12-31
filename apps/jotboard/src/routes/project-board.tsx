import { Show } from "solid-js";
import { BoardView } from "@/components/board/BoardView";
import { useProject } from "@/state/project-context";

export default function BoardRoute() {
  const project = useProject();
  return <Show when={project()}>{(current) => <BoardView projectId={current().id} />}</Show>;
}
