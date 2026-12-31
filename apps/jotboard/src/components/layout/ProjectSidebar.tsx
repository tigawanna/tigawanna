import { useLocation } from "@solidjs/router";
import { For } from "solid-js";
import { Icon, type IconName } from "@/components/icons";
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useHomeHref } from "@/lib/filter-params";
import { useData } from "@/state/data";

const sections: { id: string; label: string; icon: IconName }[] = [
  { id: "notes", label: "Notes / brief", icon: "note" },
  { id: "checklist", label: "Checklist", icon: "check" },
  { id: "attachments", label: "Attachments", icon: "image" },
  { id: "links", label: "Links", icon: "link" },
  { id: "tags", label: "Tags", icon: "tag" },
];

export function ProjectSidebar() {
  const location = useLocation();
  const data = useData();
  const homeHref = useHomeHref();
  const projectId = () => location.pathname.match(/^\/projects\/([^/]+)/)?.[1] ?? "";
  const project = () => data.projects.find((item) => item.id === projectId());
  const onBoard = () => location.pathname.endsWith("/board");
  const currentSection = () => {
    const hash = location.hash || window.location.hash || "";
    return hash.replace(/^#/, "") || "notes";
  };

  return (
    <>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{project()?.title || "Project"}</SidebarGroupLabel>
          <SidebarMenu>
            <For each={sections}>
              {(section) => (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    href={`#${section.id}`}
                    active={!onBoard() && currentSection() === section.id}
                    test={`section-${section.id}`}
                  >
                    <Icon name={section.icon} size={15} />
                    <span>{section.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </For>
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Work</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                href={`/projects/${projectId()}/board`}
                active={onBoard()}
                test="sidebar-board"
              >
                <Icon name="board" size={15} />
                <span>Board</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton href={homeHref()} test="sidebar-all-projects">
                <Icon name="chevron-left" size={15} />
                <span>All projects</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <p class="sidebar-hint">Point your agent at the brief to check progress.</p>
      </SidebarFooter>
    </>
  );
}
