import { useNavigate } from "@solidjs/router";
import { createMemo, createSignal, For, Show } from "solid-js";
import { Icon } from "@/components/icons";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { Button } from "@/components/ui/Button";
import { createProject } from "@/lib/actions";
import { useFilterActions } from "@/lib/filter-params";
import { useData } from "@/state/data";
import { useUi } from "@/state/ui-store";

function matches(
  project: { title: string; notes: string; tags: string[]; links: { label: string; url: string }[]; bullets: { text: string }[] },
  query: string,
) {
  if (!query) return true;
  return (
    project.title.toLowerCase().includes(query) ||
    project.notes.toLowerCase().includes(query) ||
    project.tags.some((tag) => tag.includes(query)) ||
    project.links.some((link) => link.label.toLowerCase().includes(query) || link.url.toLowerCase().includes(query)) ||
    project.bullets.some((bullet) => bullet.text.toLowerCase().includes(query))
  );
}

export function ProjectsView() {
  const ui = useUi();
  const data = useData();
  const navigate = useNavigate();
  const filters = useFilterActions();
  const composing = () => ui.state.composerOpen;
  const setComposing = (open: boolean) => ui.setComposerOpen(open);
  const [draft, setDraft] = createSignal("");

  const visible = createMemo(() => {
    const query = ui.state.search.trim().toLowerCase();
    const tag = ui.state.activeTag;
    return data.projects
      .filter(
        (project) =>
          (!ui.state.pinnedOnly || project.pinned) &&
          (!tag || project.tags.includes(tag)) &&
          matches(project, query),
      )
      .sort(
        (a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt),
      );
  });

  function submit() {
    const id = createProject(draft().trim() || "Untitled project");
    setDraft("");
    setComposing(false);
    navigate(`/projects/${id}`);
  }

  return (
    <div>
      <Show when={composing()}>
        <div class="composer-area composer-open">
          <button
            type="button"
            class="composer-backdrop sm:hidden"
            onClick={() => setComposing(false)}
            aria-label="Cancel"
            tabindex={-1}
          />
          <div class="note-card composer-card" data-test="project-composer">
            <input
              autofocus
              class="composer-title w-full bg-transparent text-sm font-semibold outline-none placeholder:text-muted-foreground"
              placeholder="Project title"
              value={draft()}
              onInput={(event) => setDraft(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") submit();
                if (event.key === "Escape") setComposing(false);
              }}
              data-test="project-title-input"
            />
            <div class="mt-2 flex justify-end gap-2">
              <Button variant="quiet" size="sm" onClick={() => setComposing(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={submit} data-test="create-project">
                Create
              </Button>
            </div>
          </div>
        </div>
      </Show>

      <Show when={!composing()}>
        <button
          type="button"
          class="fab flex sm:hidden"
          onClick={() => setComposing(true)}
          aria-label="New project"
          data-test="quick-capture-fab"
        >
          <Icon name="plus" size={22} />
        </button>
      </Show>

      <Show when={visible().length > 0}>
        <div class="notes-grid">
          <For each={visible()}>
            {(project) => (
              <div class="mb-3 break-inside-avoid">
                <ProjectCard project={project} />
              </div>
            )}
          </For>
        </div>
      </Show>

      <Show when={visible().length === 0 && !composing()}>
        <Show
          when={data.projects.length === 0}
          fallback={
            <div class="empty-state" data-test="no-results">
              <span class="empty-state-icon" aria-hidden="true">
                <Icon name="search" size={18} />
              </span>
              <h2 class="empty-state-title">Nothing matches those filters.</h2>
              <p class="empty-state-desc">
                Try a different tag or clear the filters to see everything on your board.
              </p>
              <Button variant="ghost" size="sm" class="mt-1" onClick={filters.clearFilters} data-test="clear-filters">
                Clear filters
              </Button>
            </div>
          }
        >
          <div class="max-w-2xl rounded-xl border border-border bg-card p-4" data-test="onboarding">
            <div class="flex items-center gap-2 text-sm font-semibold">
              <img src="/favicon.svg" alt="" class="h-4 w-4" /> What is Jotboard?
            </div>
            <p class="mt-1 text-xs text-muted-foreground">
              A place to dump half-formed project ideas now, then hand them to an agent when you are ready.
            </p>
            <ul class="mt-3 grid gap-2 text-xs sm:grid-cols-2">
              <li class="flex items-start gap-2"><Icon name="note" size={14} /> Notes, bullets and photos in one card.</li>
              <li class="flex items-start gap-2"><Icon name="link" size={14} /> Attach the site, analytics and backend links.</li>
              <li class="flex items-start gap-2"><Icon name="board" size={14} /> Turn ideas into steps on a Kanban board.</li>
              <li class="flex items-start gap-2"><Icon name="sparkles" size={14} /> Point your agent at the brief to check progress.</li>
            </ul>
            <Button variant="primary" size="sm" class="mt-3" onClick={() => setComposing(true)} data-test="onboarding-create">
              Create your first project
            </Button>
          </div>
        </Show>
      </Show>
    </div>
  );
}
