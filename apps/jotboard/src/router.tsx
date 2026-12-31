import { createRouter } from "@solidjs/router";
import ProjectRoute from "@/components/project/ProjectView";
import BoardRoute from "@/routes/project-board";
import IndexRoute from "@/routes/index";
import NotFoundRoute from "@/routes/not-found";
import NotesRoute from "@/routes/project-notes";

/** One immutable route tree: the source of truth for matching and typed URLs. */
export const Router = createRouter({
  routes: [
    { path: "/", component: IndexRoute },
    {
      path: "/projects/:id",
      component: ProjectRoute,
      children: [
        { path: "/", component: NotesRoute },
        { path: "/board", component: BoardRoute },
      ],
    },
    { path: "*404", component: NotFoundRoute },
  ],
});

export const paths = Router.paths;
