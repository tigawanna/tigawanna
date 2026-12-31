import { createContext, useContext } from "solid-js";
import type { Project } from "@/lib/types";

/** The project resolved by the `/projects/:id` route layout. */
export const ProjectContext = createContext<() => Project | undefined>();

export function useProject(): () => Project | undefined {
  const project = useContext(ProjectContext);
  if (!project) throw new Error("ProjectContext is missing");
  return project;
}
