import { For, Show, createMemo } from "solid-js";
import { Icon } from "@/components/icons";
import { deleteProject, togglePinned } from "@/lib/actions";
import { relativeTime } from "@/lib/format";
import { hostnameOf } from "@/lib/links";
import type { Project } from "@/lib/types";
import { useData } from "@/state/data";
import { useUi } from "@/state/ui-store";

export function ProjectCard(props: { project: Project }) {
  const ui = useUi();
  const data = useData();
  const project = () => props.project;
  const steps = createMemo(() => data.cards.filter((card) => card.projectId === project().id).length);
  const done = createMemo(() => project().bullets.filter((bullet) => bullet.done).length);
  const firstLink = createMemo(() => project().links[0]);
  const excerpt = createMemo(() => project().notes.replace(/\s*\n\s*/g, " ").trim());

  function remove(event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    deleteProject(project().id);
    ui.notify("Project deleted");
  }

  function pin(event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    togglePinned(project().id);
  }

  return (
    <a
      href={`/projects/${project().id}`}
      class="note-card group block"
      data-tone={project().color}
      data-test={`project-card-${project().id}`}
    >
      <div class="flex items-start gap-2">
        <h3 class="min-w-0 flex-1 text-[15px] font-semibold leading-snug tracking-tight">
          {project().title || "Untitled project"}
        </h3>
        <button
          type="button"
          class={`icon-button -mr-1 -mt-1 ${project().pinned ? "text-primary" : "opacity-0 group-hover:opacity-100 focus:opacity-100"}`}
          onClick={pin}
          title={project().pinned ? "Unpin" : "Pin"}
          data-test={`pin-${project().id}`}
        >
          <Icon name="pin" size={15} />
        </button>
      </div>

      <Show when={project().tags.length > 0}>
        <p class="mt-1 truncate text-[11px] text-muted-foreground">
          {project().tags.slice(0, 3).map((tag) => `#${tag}`).join("  ")}
        </p>
      </Show>

      {/* One preview only: checklist if there is one, otherwise a short excerpt. */}
      <Show
        when={project().bullets.length > 0}
        fallback={
          <Show when={excerpt()}>
            <p class="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-muted-foreground">
              {excerpt()}
            </p>
          </Show>
        }
      >
        <ul class="mt-2 space-y-1">
          <For each={project().bullets.slice(0, 2)}>
            {(bullet) => (
              <li class="flex items-start gap-1.5 text-[12.5px] leading-snug">
                <span
                  class={`mt-[3px] flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[4px] border ${
                    bullet.done ? "border-primary bg-primary text-primary-foreground" : "border-border"
                  }`}
                >
                  <Show when={bullet.done}>
                    <Icon name="check" size={10} />
                  </Show>
                </span>
                <span class={`line-clamp-1 ${bullet.done ? "text-muted-foreground line-through" : ""}`}>
                  {bullet.text}
                </span>
              </li>
            )}
          </For>
        </ul>
      </Show>

      <Show when={project().attachments.length > 0}>
        <div class="mt-2.5 flex items-center gap-1.5">
          <For each={project().attachments.slice(0, 2)}>
            {(attachment) => (
              <img
                src={attachment.dataUrl}
                alt={attachment.name}
                class="h-10 w-10 rounded-md border border-border object-cover"
              />
            )}
          </For>
          <Show when={project().attachments.length > 2}>
            <span class="text-[11px] text-muted-foreground">+{project().attachments.length - 2}</span>
          </Show>
        </div>
      </Show>

      <div class="numeric mt-3 flex items-center gap-2.5 border-t border-border/60 pt-2.5 text-[11px] text-muted-foreground">
        <Show when={firstLink()}>
          {(link) => (
            <a
              href={link().url}
              target="_blank"
              rel="noreferrer noopener"
              class="flex min-w-0 items-center gap-1 hover:text-foreground"
              title={`Open ${link().label} in a new tab`}
              onClick={(event) => event.stopPropagation()}
              data-test={`card-link-${link().id}`}
            >
              <Icon name="link" size={12} />
              <span class="truncate">{hostnameOf(link().url)}</span>
            </a>
          )}
        </Show>
        <span class="flex items-center gap-1" title={`${steps()} board steps`}>
          <Icon name="board" size={12} /> {steps()}
        </span>
        <Show when={project().bullets.length > 0}>
          <span title={`${done()} of ${project().bullets.length} done`}>
            {done()}/{project().bullets.length}
          </span>
        </Show>
        <span class="ml-auto">{relativeTime(project().updatedAt)}</span>
        <button
          type="button"
          class="icon-button -mr-1 h-6 w-6 opacity-0 hover:text-destructive group-hover:opacity-100 focus:opacity-100"
          onClick={remove}
          title="Delete project"
          data-test={`delete-${project().id}`}
        >
          <Icon name="trash" size={13} />
        </button>
      </div>
    </a>
  );
}
