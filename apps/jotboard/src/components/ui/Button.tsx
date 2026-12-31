import type { JSX } from "@solidjs/web";

type Props = {
  children: JSX.Element;
  onClick?: (event: MouseEvent) => void;
  variant?: "primary" | "ghost" | "quiet";
  size?: "sm" | "md";
  type?: "button" | "submit";
  disabled?: boolean;
  title?: string;
  class?: string;
  "data-test"?: string;
};

export function Button(props: Props) {
  return (
    <button
      type={props.type ?? "button"}
      title={props.title}
      disabled={props.disabled}
      data-test={props["data-test"]}
      onClick={props.onClick}
      class={`btn inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        props.size === "sm" ? "h-8 px-2.5 text-xs" : "h-10 px-3.5 text-sm"
      } ${
        props.variant === "primary"
          ? "btn-primary"
          : props.variant === "quiet"
            ? "text-muted-foreground hover:bg-accent hover:text-foreground"
            : "border border-border bg-card text-foreground hover:bg-accent"
      } ${props.class ?? ""}`}
    >
      {props.children}
    </button>
  );
}
