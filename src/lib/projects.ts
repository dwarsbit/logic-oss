import { t } from "@scholarkit/i18n";
import {
  escapeText,
  fromFile,
  newId,
  partOf,
  toCodeFile,
  toPdf,
  toPictureFile,
  type Doc,
} from "@scholarkit/logic";
import { exportsOf, svgOf, type Export } from "@scholarkit/logic-editor";
import {
  openOnShelf,
  ProjectFilesServer,
  type OpenedWork,
  type SaveAnswer,
  type Work,
  type WorkUpload,
} from "@scholarkit/project-files";
import { linkTo, toast } from "@scholarkit/small-app";
import { setHome, shelf } from "./shelf";

/** Projects are on the Scholarkit server. Only someone who signs in uses it. */
export const server = new ProjectFilesServer();

/** A counterexample has no LaTeX code of its own: a paper shows its picture. */
const AS_PICTURE = {
  code: "\\includegraphics{{{stem}}.pdf}",
  preamble: "\\usepackage{graphicx}",
};

async function filesOf(doc: Doc, own: Export, app: string): Promise<WorkUpload[]> {
  if (app !== "polemic")
    return [
      {
        ending: ".logic.svg",
        bytes: new TextEncoder().encode(
          toPictureFile(await svgOf(own, "#ffffff"), doc, own.id),
        ),
        type: "image/svg+xml",
      },
    ];
  if (own.latex)
    return [{ ending: ".tex", text: toCodeFile(own.latex.code, doc, linkTo) }];
  const picture = own.picture("times");
  if (!picture) throw new Error(t("There is no picture to save yet."));
  return [
    { ending: ".tex", text: toCodeFile(AS_PICTURE.code, doc, linkTo) },
    { ending: ".pdf", bytes: toPdf(picture), type: "application/pdf" },
  ];
}

/** What a paper needs to show a saved file: a truth table is a table, the rest are figures. */
export function figureOf(own: Export, name: string, stem: string): string {
  const [kind, label] = own.id === "table" ? ["table", "tab"] : ["figure", "fig"];
  return [
    `\\begin{${kind}}[htbp]`,
    "  \\centering",
    `  \\input{${stem}}`,
    `  \\caption{${escapeText(name)}}`,
    `  \\label{${label}:${stem.slice(stem.lastIndexOf("/") + 1)}}`,
    `\\end{${kind}}`,
  ].join("\n");
}

/** A document as `SaveWork` takes it, with the picture or the code to save. */
export const workOf = (doc: Doc, own: Export): Work => ({
  kind: "logic",
  appName: "Logic",
  name: doc.name || t("Untitled"),
  files: (app) => filesOf(doc, own, app),
  figure: (stem) => ({
    code: figureOf(own, doc.name, stem),
    preamble: (own.latex ?? AS_PICTURE).preamble,
  }),
});

/** Keeps where a document was saved, so the next save goes to the same file. */
export function saved(doc: Doc, part: string, { project, path, version }: SaveAnswer) {
  setHome(doc, { project, path, version, part });
}

/** Shows work from a project, in its own tab. */
export function openWork(work: OpenedWork) {
  const doc = fromFile(work.text);
  const say = openOnShelf(shelf, work, doc && { ...doc, id: newId() }, {
    appName: "Logic",
    partIn: (own, text) =>
      partOf(text) ??
      exportsOf(own, null).find(({ latex }) => latex && text.includes(latex.code))
        ?.id ??
      (text.includes("\\includegraphics") ? "world" : ""),
    codes: (own) => [
      ...exportsOf(own, null).flatMap(({ latex }) => (latex ? [latex.code] : [])),
      "\\includegraphics{",
    ],
  });
  if (say) toast({ text: say });
}
