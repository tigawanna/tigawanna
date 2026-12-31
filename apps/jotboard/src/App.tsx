import type { JSX } from "@solidjs/web";
import { onSettled } from "solid-js";
import { Shell } from "@/components/layout/Shell";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ensureSeed } from "@/lib/seed";
import { Router } from "@/router";
import { DataProvider } from "@/state/data";
import { UiProvider, useUi } from "@/state/ui-store";
import "./styles.css";

function Bootstrap(props: { children: JSX.Element }) {
  const ui = useUi();
  onSettled(() => {
    void ensureSeed().catch(() => ui.notify("Could not load starter projects"));
  });
  return props.children;
}

export default function App() {
  return (
    <UiProvider>
      <DataProvider>
        <Bootstrap>
          <SidebarProvider>
            <Router>{(route) => <Shell>{route.children}</Shell>}</Router>
          </SidebarProvider>
        </Bootstrap>
      </DataProvider>
    </UiProvider>
  );
}
