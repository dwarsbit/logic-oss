// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { App } from "./App";

let root: Root;
let page: HTMLElement;
/** Who the server says is signed in. */
let me: object | null = null;

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  vi.stubGlobal("fetch", () =>
    Promise.resolve(
      me ? Response.json(me) : Response.json({ error: "x" }, { status: 401 }),
    ),
  );
  page = document.createElement("div");
  document.body.append(page);
  root = createRoot(page);
  // happy-dom has no popovers.
  Object.assign(HTMLElement.prototype, { showPopover() {}, hidePopover() {} });
  act(() => root.render(<App />));
  // The document of the test before is still open.
  act(() => page.querySelector<HTMLElement>(".bar-home")?.click());
});
afterEach(() => {
  act(() => root.unmount());
  page.remove();
  me = null;
  vi.unstubAllGlobals();
});

const field = (label: string) => {
  const found = page.querySelector<HTMLInputElement>(`input[aria-label="${label}"]`);
  if (!found) throw new Error(`No field “${label}”`);
  return found;
};
const button = (text: string) => {
  const found = [...page.querySelectorAll("button")].find(
    (own) => own.textContent.includes(text) || own.getAttribute("aria-label") === text,
  );
  if (!found) throw new Error(`No button “${text}”`);
  return found;
};
const type = (label: string, text: string) =>
  act(() => {
    const own = field(label);
    own.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(
      own,
      text,
    );
    own.dispatchEvent(new Event("input", { bubbles: true }));
  });
const press = (key: string, more: KeyboardEventInit = {}) =>
  act(() => {
    document.activeElement!.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...more }),
    );
  });
const click = (text: string) => act(() => button(text).click());
const status = () => page.querySelector(".badge")?.textContent;

it("checks a proof while it is written", () => {
  click("Natural deduction");
  type("Premise 1", "P -> Q");
  press("Enter");
  type("Premise 2", "~Q");
  type("Conclusion", "~P");
  expect(field("Premise 1").value).toBe("P → Q");

  // The line that is there becomes the assumption.
  act(() => field("Formula of line 3").focus());
  press("Enter", { ctrlKey: true });
  type("Formula of line 3", "P");
  press("Enter");
  type("Formula of line 4", "Q");
  type("Rule of line 4", "->E");
  type("Lines that line 4 follows from", "2, 3");
  act(() => field("Lines that line 4 follows from").blur());
  expect(status()).toBe("1 line doesn’t follow");
  expect(page.textContent).toContain("Line 4 doesn’t follow yet.");

  type("Lines that line 4 follows from", "1, 3");
  press("Enter");
  type("Formula of line 5", "#");
  type("Rule of line 5", "~E");
  type("Lines that line 5 follows from", "2, 4");
  press("Enter", { shiftKey: true });
  type("Formula of line 6", "~P");
  type("Rule of line 6", "~I");
  type("Lines that line 6 follows from", "3-5");
  expect(status()).toBe("Proof complete");

  // Undo takes lines away, also the one with the caret.
  for (let i = 0; i < 8; i++) press("z", { ctrlKey: true });
  expect(page.querySelectorAll(".proof-line").length).toBeLessThan(6);
});

it("takes an empty premise away when the caret leaves it", async () => {
  const premises = () =>
    [...page.querySelectorAll<HTMLInputElement>('input[aria-label^="Premise"]')].map(
      ({ value }) => value,
    );
  const settle = () => act(() => new Promise((done) => setTimeout(done, 20)));
  click("Truth table");
  type("Premise 1", "P");
  click("Add a premise");
  await settle();
  expect(premises()).toEqual(["P", ""]);
  expect(document.activeElement).toBe(field("Premise 2"));
  // Once more goes to the empty one.
  click("Add a premise");
  expect(premises()).toEqual(["P", ""]);

  act(() => field("Premise 2").blur());
  await settle();
  expect(premises()).toEqual(["P"]);

  // The caret stays where it went, also when that field moves up.
  click("Add a premise");
  type("Premise 2", "Q");
  act(() => field("Premise 1").focus());
  type("Premise 1", "");
  act(() => field("Premise 2").focus());
  await settle();
  expect(premises()).toEqual(["Q"]);
  expect(document.activeElement).toBe(field("Premise 1"));
});

it("finds the row that is a counterexample", () => {
  click("Truth table");
  type("Premise 1", "P | Q");
  type("Conclusion", "P");
  expect(status()).toBe("Not valid");
  expect(page.querySelector("tr[data-marked] th")?.textContent).toBe("3");
  type("Conclusion", "P | Q");
  expect(status()).toBe("Valid");
});

it("says how a sign works after a wrong value, and not what the value is", () => {
  click("A table to fill in");
  const cell = () => page.querySelector<HTMLElement>('[data-at="0,0"]')!;
  act(() => cell().focus());
  press("f");
  expect(page.textContent).toContain("Look at row 1 again.");
  expect(page.textContent).toContain("false only when the first side is true");
  act(() => cell().focus());
  press("t");
  expect(page.textContent).not.toContain("Look at row");
  expect(status()).toBe("1 of 20 filled in");
});

it("shows the account at the far right, and a way in when signed out", async () => {
  await act(async () => {});
  expect(page.querySelector(".account-menu")).toBeNull();
  expect(page.querySelector(".bar")!.lastElementChild!.textContent).toBe("Sign in");

  me = { id: "u1", name: "Sam Jansen", email: "sam@example.org", plan: "plus" };
  await act(async () => {
    document.dispatchEvent(new Event("visibilitychange"));
    await new Promise((done) => setTimeout(done, 20));
  });
  expect(page.querySelector(".bar")!.lastElementChild!.textContent).toBe("SJ");
});

it("saves only what there is, with ⌘S or Ctrl+S too", async () => {
  await act(async () => {});
  click("Truth table");
  click("Save");
  expect(page.textContent).toContain("There is nothing to save yet.");
  expect(document.querySelector("dialog")).toBeNull();

  act(() => page.querySelector<HTMLElement>(".bar-home")!.click());
  click("Late train");
  press("s", { ctrlKey: true });
  expect(document.querySelector("dialog")?.textContent).toContain("account");
});

it("opens the list of apps from its icon", () => {
  act(() => page.querySelector<HTMLElement>(".app-switcher-trigger")!.click());
  expect(page.querySelector('[aria-current="true"]')?.textContent).toContain("Logic");
});
