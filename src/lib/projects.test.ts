// @vitest-environment happy-dom
import { fromFile, partOf, type Doc } from "@scholarkit/logic";
import { EXAMPLES, exportsOf } from "@scholarkit/logic-editor";
import type { OpenedWork, SaveAnswer, WorkApp } from "@scholarkit/project-files";
import { beforeEach, describe, expect, it } from "vitest";
import { openWork, saved, workOf } from "./projects";
import { add, change, home, isChanged, shelfNow } from "./shelf";

const project = { id: "p", name: "Essay", app: "polemic" as const };
const answer: SaveAnswer = {
  project,
  path: "figures/a.tex",
  name: "A",
  version: "1".repeat(64),
};
const example = (id: string) => EXAMPLES.find((one) => one.id === id)!.make();
const partsOf = (doc: Doc) => exportsOf(doc, null);
const filesOf = async (doc: Doc, app: WorkApp, part = 0) =>
  (await workOf(doc, partsOf(doc)[part]!).files(app)).map((file) => ({
    ending: file.ending,
    text: "text" in file ? file.text : new TextDecoder().decode(file.bytes),
  }));

describe("what is saved", () => {
  it("opens again from every example, in every app, as the picture it is", async () => {
    for (const { id, make } of EXAMPLES) {
      const own = make();
      for (const [n, part] of partsOf(own).entries()) {
        const [code] = await filesOf(own, "polemic", n);
        expect(fromFile(code!.text)?.kind, `${id} in Polemic`).toBe(own.kind);
        const [picture] = await filesOf(own, "cursive", n);
        expect(picture!.ending).toBe(".logic.svg");
        expect(fromFile(picture!.text)?.kind, `${id} in Cursive`).toBe(own.kind);
        expect(partOf(picture!.text)).toBe(part.id);
      }
    }
  });

  it("puts a truth table in a table, and a proof in a figure", () => {
    const table = { ...example("late-train"), name: "50% & up" };
    const work = workOf(table, partsOf(table)[0]!).figure("figures/up");
    expect(work.code).toContain("\\begin{table}");
    expect(work.code).toContain("\\input{figures/up}");
    expect(work.code).toContain("\\caption{50\\% \\& up}");
    expect(work.code).toContain("\\label{tab:up}");
    const proof = EXAMPLES.map(({ make }) => make()).find(
      ({ kind }) => kind === "proof",
    )!;
    const lines = workOf(proof, partsOf(proof)[0]!).figure("figures/p");
    expect(lines.code).toContain("\\label{fig:p}");
    expect(lines.preamble).toBe("\\usepackage{fitch}");
  });
});

describe("a document's place in a project", () => {
  let doc: Doc;
  beforeEach(() => {
    doc = example("late-train");
  });
  const opened = async (more: Partial<OpenedWork> = {}): Promise<OpenedWork> => ({
    ...answer,
    path: `figures/${Math.random()}.tex`,
    text: (await filesOf(doc, "polemic"))[0]!.text,
    writable: true,
    ...more,
  });

  it("shows whether it changed since", () => {
    add(doc);
    saved(doc, "table", answer);
    expect(home(doc.id)).toMatchObject({ project, part: "table" });
    expect(isChanged(doc)).toBe(false);
    change({ ...doc, name: "Other" });
    expect(isChanged(shelfNow().docs.find(({ id }) => id === doc.id)!)).toBe(true);
  });

  it("is known after opening, and the same file opens once", async () => {
    const work = await opened();
    openWork(work);
    const id = shelfNow().open!;
    expect(home(id)).toMatchObject({ version: work.version, part: "table" });
    const count = shelfNow().docs.length;
    openWork(work);
    expect(shelfNow().docs).toHaveLength(count);
  });

  it("asks before replacing code that was changed by hand", async () => {
    const work = await opened();
    openWork({ ...work, text: work.text.replace("\\hline", "\\midrule") });
    expect(home(shelfNow().open!)?.version).toBe("0".repeat(64));
  });

  it("isn't there in a project that can only be read, or for another file", async () => {
    openWork(await opened({ writable: false }));
    expect(home(shelfNow().open!)).toBeUndefined();
    const count = shelfNow().docs.length;
    openWork(await opened({ text: "% Made in Logic: x" }));
    expect(shelfNow().docs).toHaveLength(count);
  });
});
