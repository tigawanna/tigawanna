import { Icon } from "@/components/icons";
import { useUi } from "@/state/ui-store";

export function ThemeToggle() {
  const ui = useUi();
  return (
    <button
      type="button"
      class="icon-button h-9 w-9 border border-border text-muted-foreground"
      onClick={ui.toggleTheme}
      title="Toggle theme"
      aria-label="Toggle theme"
      data-test="theme-toggle"
    >
      <Icon name={ui.state.theme === "dark" ? "sun" : "moon"} size={17} />
    </button>
  );
}
