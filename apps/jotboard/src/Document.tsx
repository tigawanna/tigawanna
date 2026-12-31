import type { JSX } from "@solidjs/web";

const BOOT_THEME = `(() => {
  try {
    document.documentElement.dataset.theme = localStorage.getItem("jotboard:theme") === "light" ? "light" : "dark";
  } catch {
    document.documentElement.dataset.theme = "dark";
  }
})();`;

export default function Document(props: { children: JSX.Element }) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0d0f0e" />
        <title>Jotboard</title>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="mask-icon" href="/favicon.svg" color="#265AA5" />
        <link rel="apple-touch-icon" href="/favicon.svg" />
        <script innerHTML={BOOT_THEME} />
      </head>
      <body>{props.children}</body>
    </html>
  );
}
