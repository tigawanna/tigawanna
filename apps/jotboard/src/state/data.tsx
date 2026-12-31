import type { JSX } from "@solidjs/web";
import { createContext, useContext } from "solid-js";
import { cardsCollection, columnsCollection, projectsCollection } from "@/lib/collections";
import type { BoardColumn, Card, Project } from "@/lib/types";
import { useCollection } from "@/lib/use-collection";

export type Data = {
  projects: Project[];
  columns: BoardColumn[];
  cards: Card[];
  ready: () => boolean;
};

const DataContext = createContext<Data>();

export function DataProvider(props: { children: JSX.Element }) {
  const projects = useCollection(projectsCollection, (project) =>
    project.links ? project : { ...project, links: [] },
  );
  const columns = useCollection(columnsCollection);
  const cards = useCollection(cardsCollection);

  const value: Data = {
    projects: projects.rows,
    columns: columns.rows,
    cards: cards.rows,
    ready: () => projects.ready() && columns.ready() && cards.ready(),
  };

  return <DataContext value={value}>{props.children}</DataContext>;
}

export function useData(): Data {
  const value = useContext(DataContext);
  if (!value) throw new Error("DataProvider is missing");
  return value;
}
