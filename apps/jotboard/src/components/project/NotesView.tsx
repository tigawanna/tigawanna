import { createNativeDroppable } from "@solid-primitives/drag-drop";
import { createEffect, createSignal, For, onCleanup } from "solid-js";
import { Icon } from "@/components/icons";
import {
  addAttachment,
  addBullet,
  addLink,
  addTag,
  removeAttachment,
  removeBullet,
  removeLink,
  removeTag,
  setBulletText,
  setProjectNotes,
  toggleBullet,
  updateLink,
} from "@/lib/actions";
import { prepareImage } from "@/lib/image";
import { normalizeLinkUrl, suggestLabel } from "@/lib/links";
import type { Project } from "@/lib/types";
import { useUi } from "@/state/ui-store";

export function NotesView(props: { project: Project }) {
  const ui = useUi();
  const [notes, setNotes] = createSignal(() => props.project.notes);
  const [bulletDraft, setBulletDraft] = createSignal("");
  const [tagDraft, setTagDraft] = createSignal("");
  const [linkLabel, setLinkLabel] = createSignal("");
  const [linkUrl, setLinkUrl] = createSignal("");
  let notesTimer: number | undefined;

  createEffect<{ id: string; notes: string }>(
    () => ({ id: props.project.id, notes: props.project.notes }),
    (value) => {
      setNotes(value.notes);
    },
  );
  onCleanup(() => window.clearTimeout(notesTimer));

  const dropzone = createNativeDroppable({
    accept: (event) => event.dataTransfer?.types.includes("Files") ?? false,
    onDrop: (event) => void addFiles(event.dataTransfer?.files),
  });

  async function addFiles(files: FileList | null | undefined) {
    if (!files) return;
    for (const file of Array.from(files)) {
      try {
        const image = await prepareImage(file);
        addAttachment(props.project.id, {
          id: `att_${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`,
          ...image,
          createdAt: new Date().toISOString(),
        });
      } catch (error) {
        ui.notify(error instanceof Error ? error.message : "Could not attach that image");
      }
    }
  }

  function queueNotes(value: string) {
    setNotes(value);
    window.clearTimeout(notesTimer);
    notesTimer = window.setTimeout(() => setProjectNotes(props.project.id, value), 300);
  }

  function submitLink() {
    const url = normalizeLinkUrl(linkUrl());
    if (!url) {
      ui.notify("Enter a valid URL");
      return;
    }
    addLink(props.project.id, linkLabel().trim() || suggestLabel(url), url);
    setLinkLabel("");
    setLinkUrl("");
  }

  const quickLabels = [
    { label: "Website", tone: "sky" },
    { label: "Analytics", tone: "violet" },
    { label: "Backend", tone: "mint" },
    { label: "GitHub", tone: "slate" },
  ] as const;

  return (
    <div class="grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
      <div class="min-w-0 space-y-7">
        <section id="notes">
          <div class="mb-2 flex items-center gap-2">
            <Icon name="sparkles" size={15} />
            <h2 class="text-[13px] font-semibold">Notes / agent brief</h2>
          </div>
          <textarea
            class="min-h-[240px] w-full resize-y rounded-xl border border-border bg-card p-4 text-[13px] leading-[1.65] outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
            placeholder="Dump the whole thought here — prompts, context, what to verify later…"
            value={notes()}
            onInput={(event) => queueNotes(event.currentTarget.value)}
            data-test="notes-editor"
          />
          <p class="mt-1.5 text-[11px] text-muted-foreground">Saved automatically. Point an agent at this text to check progress.</p>
        </section>

        <section id="checklist">
          <h2 class="mb-3 text-[13px] font-semibold">Checklist</h2>
          <ul class="space-y-1.5">
            <For each={props.project.bullets}>
              {(bullet) => (
                <li class="bullet-row">
                  <button
                    type="button"
                    class={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      bullet.done ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"
                    }`}
                    onClick={() => toggleBullet(props.project.id, bullet.id)}
                    data-test={`bullet-toggle-${bullet.id}`}
                  >
                    {bullet.done && <Icon name="check" size={11} />}
                  </button>
                  <input
                    class={`min-w-0 flex-1 bg-transparent text-[13px] outline-none ${
                      bullet.done ? "text-muted-foreground line-through" : ""
                    }`}
                    value={bullet.text}
                    onBlur={(event) => setBulletText(props.project.id, bullet.id, event.currentTarget.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") event.currentTarget.blur();
                    }}
                    data-test={`bullet-text-${bullet.id}`}
                  />
                  <button
                    type="button"
                    class="icon-button hover:text-destructive"
                    onClick={() => removeBullet(props.project.id, bullet.id)}
                    title="Remove bullet"
                    data-test={`bullet-remove-${bullet.id}`}
                  >
                    <Icon name="x" size={14} />
                  </button>
                </li>
              )}
            </For>
          </ul>
          <div class="mt-3 flex items-center gap-2 rounded-lg border border-border bg-card px-3">
            <Icon name="plus" size={15} />
            <input
              class="h-10 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
              placeholder="Add a point…"
              value={bulletDraft()}
              onInput={(event) => setBulletDraft(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && bulletDraft().trim()) {
                  addBullet(props.project.id, bulletDraft());
                  setBulletDraft("");
                }
              }}
              data-test="bullet-input"
            />
          </div>
        </section>
      </div>

      <aside class="space-y-7">
        <section
          id="attachments"
          ref={dropzone.ref}
          class={`rounded-xl border border-dashed p-4 transition-colors ${
            dropzone.isOver() ? "border-primary bg-accent" : "border-border"
          }`}
        >
          <h2 class="mb-3 flex items-center gap-2 text-[13px] font-semibold">
            <Icon name="image" size={15} /> Attachments
          </h2>
          <div class="grid grid-cols-3 gap-2">
            <For each={props.project.attachments}>
              {(attachment) => (
                <div class="group relative aspect-square overflow-hidden rounded-lg border border-border">
                  <img src={attachment.dataUrl} alt={attachment.name} class="h-full w-full object-cover" />
                  <button
                    type="button"
                    class="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-md bg-background/85 text-foreground opacity-0 group-hover:opacity-100 focus:opacity-100"
                    onClick={() => removeAttachment(props.project.id, attachment.id)}
                    title="Remove image"
                    data-test={`attachment-remove-${attachment.id}`}
                  >
                    <Icon name="x" size={13} />
                  </button>
                </div>
              )}
            </For>
            <label
              class="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-border text-muted-foreground hover:border-primary hover:text-foreground"
              data-test="attachment-upload"
            >
              <Icon name="plus" size={18} />
              <span class="text-[11px]">Add photo</span>
              <input
                type="file"
                accept="image/*"
                multiple
                class="hidden"
                onChange={(event) => {
                  void addFiles(event.currentTarget.files);
                  event.currentTarget.value = "";
                }}
              />
            </label>
          </div>
          <p class="mt-2 text-[11px] text-muted-foreground">Drop images here or click to browse.</p>
        </section>

        <section id="links">
          <div class="mb-3 flex items-center justify-between">
            <h2 class="text-[13px] font-semibold">Links</h2>
            <span class="text-[11px] text-muted-foreground">{props.project.links.length} saved</span>
          </div>

          <div class="space-y-2">
            <For each={props.project.links}>
              {(link) => (
                <div class="link-row" data-test={`link-row-${link.id}`}>
                  <div class="flex items-center gap-1.5">
                    <Icon name="link" size={14} />
                    <input
                      class="min-w-0 flex-1 bg-transparent text-[13px] font-medium outline-none"
                      value={link.label}
                      onBlur={(event) => updateLink(props.project.id, link.id, { label: event.currentTarget.value.trim() || link.label })}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") event.currentTarget.blur();
                      }}
                      title="Link label"
                      data-test={`link-label-${link.id}`}
                    />
                    <a
                      class="icon-button"
                      href={link.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      title={`Open ${link.label} in a new tab`}
                      data-test={`link-open-${link.id}`}
                    >
                      <Icon name="external" size={15} />
                    </a>
                    <button
                      type="button"
                      class="icon-button hover:text-destructive"
                      onClick={() => removeLink(props.project.id, link.id)}
                      title="Remove link"
                      data-test={`link-remove-${link.id}`}
                    >
                      <Icon name="x" size={14} />
                    </button>
                  </div>
                  <input
                    class="mt-1 w-full bg-transparent text-[11px] text-muted-foreground outline-none"
                    value={link.url}
                    onBlur={(event) => {
                      const url = normalizeLinkUrl(event.currentTarget.value);
                      if (url) updateLink(props.project.id, link.id, { url });
                      else event.currentTarget.value = link.url;
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") event.currentTarget.blur();
                    }}
                    title="Link URL"
                    data-test={`link-url-${link.id}`}
                  />
                </div>
              )}
            </For>
          </div>

          <div class="link-composer">
            <div class="mb-2.5 flex items-center gap-2">
              <span class="flex h-6 w-6 items-center justify-center rounded-md bg-accent text-muted-foreground">
                <Icon name="link" size={13} />
              </span>
              <span class="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Add a link</span>
            </div>
            <div class="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2">
              <input
                class="link-field min-w-0"
                placeholder="Label"
                value={linkLabel()}
                onInput={(event) => setLinkLabel(event.currentTarget.value)}
                data-test="new-link-label"
              />
              <input
                class="link-field min-w-0"
                placeholder="Paste a URL…"
                title="Link URL"
                value={linkUrl()}
                onInput={(event) => setLinkUrl(event.currentTarget.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") submitLink();
                }}
                data-test="new-link-url"
              />
              <button
                type="button"
                class={`link-add ${linkUrl().trim() ? "link-add-ready" : ""}`}
                disabled={!linkUrl().trim()}
                onClick={submitLink}
                aria-label="Add link"
                title="Add link"
                data-test="add-link"
              >
                <Icon name="plus" size={16} />
              </button>
            </div>
            <div class="mt-3 flex flex-wrap items-center gap-1.5 border-t border-border/60 pt-2.5">
              <span class="mr-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Quick labels</span>
              <For each={quickLabels}>
                {(preset) => (
                  <button
                    type="button"
                    class={`quick-label ${linkLabel() === preset.label ? "quick-label-active" : ""}`}
                    data-tone={preset.tone}
                    aria-pressed={linkLabel() === preset.label ? "true" : "false"}
                    onClick={() => setLinkLabel(preset.label)}
                    data-test={`preset-${preset.label.toLowerCase()}`}
                  >
                    {preset.label}
                  </button>
                )}
              </For>
            </div>
          </div>
        </section>

        <section id="tags">
          <h2 class="mb-3 text-[13px] font-semibold">Tags</h2>
          <div class="flex flex-wrap gap-1.5">
            <For each={props.project.tags}>
              {(tag) => (
                <button
                  type="button"
                  class="chip"
                  onClick={() => removeTag(props.project.id, tag)}
                  title="Remove tag"
                  data-test={`tag-remove-${tag}`}
                >
                  #{tag} <Icon name="x" size={12} />
                </button>
              )}
            </For>
          </div>
          <div class="mt-3 flex items-center gap-2 rounded-lg border border-border bg-card px-3">
            <Icon name="tag" size={15} />
            <input
              class="h-10 min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
              placeholder="Add tag"
              value={tagDraft()}
              onInput={(event) => setTagDraft(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && tagDraft().trim()) {
                  addTag(props.project.id, tagDraft());
                  setTagDraft("");
                }
              }}
              data-test="tag-input"
            />
          </div>
        </section>

        <a
          href={`/projects/${props.project.id}/board`}
          class="btn inline-flex h-8 w-full items-center justify-center gap-2 rounded-lg text-[13px] text-muted-foreground hover:bg-accent hover:text-foreground"
          data-test="open-board"
        >
          <Icon name="board" size={16} /> Open Kanban board
        </a>
      </aside>
    </div>
  );
}
