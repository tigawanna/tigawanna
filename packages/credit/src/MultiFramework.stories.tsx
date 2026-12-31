import type { Story } from "@ladle/react";
import { useEffect, useRef, type ReactNode } from "react";
import { createComponent } from "solid-js";
import { render } from "solid-js/web";
import { mount } from "svelte";
import { TigawannaCredit } from "./TigawannaCredit";
import "./element";
import { TigawannaCredit as SolidCredit } from "./solid";
import SvelteCredit from "./svelte/TigawannaCredit.svelte";

const panelStyle = {
  border: "1px solid var(--border, #e5e5e5)",
  borderRadius: "0.75rem",
  padding: "1.5rem",
  background: "var(--card, #fff)",
  minHeight: "5rem",
} as const;

const gridStyle = {
  display: "grid",
  gap: "1rem",
  gridTemplateColumns: "repeat(auto-fit, minmax(18rem, 1fr))",
  padding: "1.5rem",
} as const;

function Panel({ title, children }: { title: string; children: ReactNode }): ReactNode {
  return (
    <section style={panelStyle}>
      <p style={{ margin: "0 0 1rem", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>
        {title}
      </p>
      {children}
    </section>
  );
}

/**
 * Single Ladle story proving every adapter renders and behaves in the same Vite
 * graph: React JSX, the light-DOM custom element, Solid JSX (scoped to src/solid)
 * and a Svelte component.
 */
export const AllFrameworks: Story = () => {
  const solidRef = useRef<HTMLDivElement>(null);
  const svelteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const solidRoot = solidRef.current;
    const svelteTarget = svelteRef.current;
    if (!solidRoot || !svelteTarget) return;

    const disposeSolid = render(
      () => createComponent(SolidCredit, { position: "inline", label: "Solid badge" }),
      solidRoot,
    );
    const svelteApp = mount(SvelteCredit, {
      target: svelteTarget,
      props: { position: "inline", label: "Svelte badge" },
    });

    return () => {
      disposeSolid();
      svelteApp.unmount();
    };
  }, []);

  return (
    <div style={gridStyle}>
      <Panel title="React">
        <TigawannaCredit position="inline" label="React badge" />
      </Panel>
      <Panel title="Web component">
        <tigawanna-credit position="inline" label="Custom element badge" data-tigawanna-credit="" />
      </Panel>
      <Panel title="Solid">
        <div ref={solidRef} />
      </Panel>
      <Panel title="Svelte 5">
        <div ref={svelteRef} />
      </Panel>
    </div>
  );
};
