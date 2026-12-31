import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { Window } from "happy-dom";

const window = new Window({ url: "https://example.test/" });
const globals = {
  window,
  document: window.document,
  Element: window.Element,
  HTMLElement: window.HTMLElement,
  Node: window.Node,
  Event: window.Event,
  CustomEvent: window.CustomEvent,
  customElements: window.customElements,
  MouseEvent: window.MouseEvent,
  KeyboardEvent: window.KeyboardEvent,
};
for (const [key, value] of Object.entries(globals)) {
  Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
}

const { createElement } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const {
  creditProfile,
  creditClass,
  DEFAULT_CREDIT_LABEL,
  renderCreditHTML,
  renderCreditPanelHTML,
  resolveProps,
  upgradeCredit,
} = await import("../dist/html.mjs");
const { defineCreditElement, TigawannaCreditElement } = await import("../dist/element.mjs");
const { TigawannaCredit } = await import("../dist/index.mjs");

const root = join(import.meta.dirname, "..");
const trigger = (el) => el.querySelector('[data-test="tigawanna-credit-trigger"]');
const panel = (el) => el.querySelector("[data-credit-panel]");

test("shared profile is framework-free and complete", () => {
  assert.equal(creditProfile.brand, "tigawanna");
  assert.match(creditProfile.avatarUrl, /^https:\/\//);
  assert.ok(creditProfile.links.github);
  assert.equal(DEFAULT_CREDIT_LABEL, `Built with ❤️ by ${creditProfile.brand}`);
});

test("renderCreditHTML emits SSR markup with the shared classes and data hooks", () => {
  const html = renderCreditHTML({ position: "inline", label: "Handmade", titleId: "test-id" });
  assert.match(html, /data-test="tigawanna-credit-trigger"/);
  assert.match(html, /aria-haspopup="dialog"/);
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, /Handmade/);
  assert.match(html, new RegExp(`class="${creditClass.inline}"`));
  assert.doesNotMatch(html, /data-credit-panel/);
});

test("user-provided labels are escaped", () => {
  const html = renderCreditHTML({ label: `<img src=x onerror="alert(1)">` });
  assert.match(html, /&lt;img src=x/);
  assert.doesNotMatch(html, /<img src=x/);
});

test("panel renders in dialog and sheet variants", () => {
  const props = { ...resolveProps({}), titleId: "test-id" };
  const dialog = renderCreditPanelHTML(props, false);
  assert.match(dialog, /data-test="tigawanna-credit-dialog"/);
  assert.match(dialog, new RegExp(creditClass.panelDialog));
  const sheet = renderCreditPanelHTML(props, true);
  assert.match(sheet, /data-test="tigawanna-credit-sheet"/);
  assert.match(sheet, new RegExp(creditClass.panelSheet));
});

test("upgradeCredit opens, closes and keeps aria-expanded in sync", () => {
  const host = document.createElement("div");
  host.innerHTML = renderCreditHTML({ titleId: "test-id" });
  document.body.append(host);
  const controller = upgradeCredit(host, { getProps: () => ({}), titleId: "test-id" });

  assert.equal(controller.getOpen(), false);
  trigger(host).click();
  assert.equal(controller.getOpen(), true);
  assert.equal(trigger(host).getAttribute("aria-expanded"), "true");
  assert.ok(panel(host));

  host.querySelector('[data-test="tigawanna-credit-close"]').click();
  assert.equal(controller.getOpen(), false);
  assert.equal(trigger(host).getAttribute("aria-expanded"), "false");
  assert.equal(panel(host), null);

  controller.destroy();
  host.remove();
});

test("backdrop, Escape and programmatic close all work", () => {
  const host = document.createElement("div");
  host.innerHTML = renderCreditHTML({ titleId: "test-id" });
  document.body.append(host);
  const controller = upgradeCredit(host, { getProps: () => ({}), titleId: "test-id" });
  const events = [];
  host.addEventListener("credit-open", () => events.push("open"));
  host.addEventListener("credit-close", () => events.push("close"));

  trigger(host).click();
  host.querySelector('[data-test="tigawanna-credit-backdrop"]').click();
  assert.equal(controller.getOpen(), false);

  controller.setOpen(true);
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  assert.equal(controller.getOpen(), false);
  assert.deepEqual(events, ["open", "close", "open", "close"]);

  controller.destroy();
  host.remove();
});

test("surface=sheet selects the bottom-sheet panel", () => {
  const host = document.createElement("div");
  host.innerHTML = renderCreditHTML({ surface: "sheet", titleId: "test-id" });
  document.body.append(host);
  const controller = upgradeCredit(host, {
    getProps: () => ({ surface: "sheet" }),
    titleId: "test-id",
  });

  trigger(host).click();
  assert.match(panel(host).getAttribute("data-test"), /sheet/);
  controller.destroy();
  host.remove();
});

test("custom element upgrades SSR markup and reacts to attribute changes", () => {
  defineCreditElement();
  assert.equal(customElements.get("tigawanna-credit"), TigawannaCreditElement);

  const host = document.createElement("tigawanna-credit");
  host.setAttribute("label", "From an attribute");
  host.setAttribute("position", "top-left");
  document.body.append(host);

  assert.equal(host.getAttribute("data-tigawanna-credit"), "");
  assert.match(trigger(host).textContent, /From an attribute/);
  trigger(host).click();
  assert.ok(panel(host));

  host.setAttribute("label", "Updated label");
  assert.match(trigger(host).textContent, /Updated label/);
  assert.ok(panel(host), "open state survives a prop change");

  // Solid assigns DOM properties rather than attributes.
  host.label = "Property label";
  assert.equal(host.getAttribute("label"), "Property label");
  assert.match(trigger(host).textContent, /Property label/);
  host.position = "bottom-left";
  assert.equal(host.getAttribute("position"), "bottom-left");
  host.defaultOpen = false;
  assert.equal(host.hasAttribute("default-open"), false);

  host.close();
  assert.equal(panel(host), null);
  host.remove();
});

test("React adapter renders the same SSR markup", () => {
  const html = renderToStaticMarkup(createElement(TigawannaCredit, { position: "inline" }));
  assert.match(html, /data-tigawanna-credit=""/);
  assert.match(html, /data-test="tigawanna-credit-trigger"/);
  assert.match(html, /data-credit-title-id=/);
  assert.match(html, new RegExp(creditClass.inline));
});

test("Solid, Svelte and Astro adapters are thin wrappers over the shared core", () => {
  const solid = readFileSync(join(root, "src/solid/index.tsx"), "utf8");
  const svelte = readFileSync(join(root, "src/svelte/TigawannaCredit.svelte"), "utf8");
  const astro = readFileSync(join(root, "src/astro/TigawannaCredit.astro"), "utf8");

  for (const [name, source] of [
    ["solid", solid],
    ["svelte", svelte],
    ["astro", astro],
  ]) {
    assert.match(source, /tigawanna-credit/, `${name} renders the custom element`);
    assert.match(source, /renderCreditHTML/, `${name} uses the shared template`);
    assert.match(source, /defineCreditElement/, `${name} registers the element`);
  }
});
