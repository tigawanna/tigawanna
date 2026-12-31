import { useLocation, useNavigate, type RouteSectionProps } from "@solidjs/router";
import { createMemo, Show } from "solid-js";
import { Icon } from "@/components/icons";
import { ColorPicker } from "@/components/project/ColorPicker";
import { deleteProject, setProjectTitle, togglePinned } from "@/lib/actions";
import { useHomeHref } from "@/lib/filter-params";
import { useData } from "@/state/data";
import { ProjectContext } from "@/state/project-context";
import { useUi } from "@/state/ui-store";

/** Layout route for `/projects/:id`; the matched tab renders as props.children. */
export default function ProjectRoute(props: RouteSectionProps) {
  const ui = useUi();
  const data = useData();
  const location = useLocation();
  const navigate = useNavigate();
  const homeHref = useHomeHref();
  const projectId = () => props.params.id ?? "";
  const project = createMemo(() => data.projects.find((item) => item.id === projectId()));
  const steps = createMemo(() => data.cards.filter((card) => card.projectId === projectId()).length);
  const base = () => `/projects/${projectId()}`;

  function remove() {
    const current = project();
    if (!current || !window.confirm(`Delete “${current.title}” and its board?`)) return;
    deleteProject(current.id);
    ui.notify("Project deleted");
    navigate("/");
  }

  return (
    <ProjectContext value={project}>
      <Show
        when={project()}
        fallback={
          <div class="flex flex-col items-center gap-4 py-24 text-center">
            <p class="text-sm text-muted-foreground">This project no longer exists.</p>
            <a href="/" class="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground" data-test="back-to-projects">
              Back to projects
            </a>
          </div>
        }
      >
        {(current) => (
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <a
                href={homeHref()}
                class="icon-button h-9 w-9 shrink-0 text-muted-foreground"
                title="All projects"
                aria-label="All projects"
                data-test="back-to-projects"
              >
                <Icon name="chevron-left" size={20} />
              </a>
              <input
                class="min-w-0 flex-1 border-none bg-transparent text-2xl font-semibold tracking-tight outline-none placeholder:text-muted-foreground md:text-3xl"
                value={current().title}
                placeholder="Untitled project"
                onInput={(event) => setProjectTitle(current().id, event.currentTarget.value)}
                data-test="project-title-field"
              />
              <div class="flex items-center gap-1.5">
                <ColorPicker projectId={current().id} color={current().color} />
                <button
                  type="button"
                  class={`icon-button ${current().pinned ? "text-primary" : ""}`}
                  onClick={() => togglePinned(current().id)}
                  title="Pin project"
                  data-test="detail-pin"
                >
                  <Icon name="pin" size={18} />
                </button>
                <button
                  type="button"
                  class="icon-button hover:text-destructive"
                  onClick={remove}
                  title="Delete project"
                  data-test="detail-delete"
                >
                  <Icon name="trash" size={18} />
                </button>
              </div>
            </div>

            <nav class="mt-5 flex gap-6 border-b border-border" data-tone={current().color}>
              <TabLink href={base()} active={!location.pathname.endsWith("/board")} label="Notes & checklist" test="tab-notes" />
              <TabLink href={`${base()}/board`} active={location.pathname.endsWith("/board")} label={`Board · ${steps()}`} test="tab-board" />
            </nav>

            <div class="pt-5">{props.children}</div>
          </div>
        )}
      </Show>
    </ProjectContext>
  );
}

function TabLink(props: { href: string; active: boolean; label: string; test: string }) {
  return (
    <a
      href={props.href}
      class={`relative pb-3 text-sm font-medium transition-colors ${
        props.active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      }`}
      data-test={props.test}
    >
      {props.label}
      {props.active && <span class="tab-underline absolute inset-x-0 -bottom-px h-0.5 rounded-full" />}
    </a>
  );
}
