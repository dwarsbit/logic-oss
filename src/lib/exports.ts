import { t } from "@scholarkit/i18n";
import {
  formulaOf,
  premisesOf,
  proofPicture,
  proofTex,
  PROOF_PREAMBLE,
  tablePicture,
  tableTex,
  treePicture,
  treeTex,
  TREE_PREAMBLE,
  worldPicture,
  type Doc,
  type Face,
  type Picture,
  type World,
} from "@scholarkit/logic";

/** One thing a document can leave as. */
export interface Export {
  name: string;
  /** In the fonts of the page, or in the ones every PDF reader has. */
  picture: (face: Face) => Picture | null;
  latex?: { code: string; preamble?: string };
}

export function exportsOf(doc: Doc, world: World | null): Export[] {
  if (doc.kind === "table") {
    const code = tableTex(doc);
    return code === null
      ? []
      : [
          {
            name: t("Truth table"),
            picture: (face) => tablePicture(doc, face),
            latex: { code },
          },
        ];
  }
  const written =
    premisesOf(doc).length > 0 || doc.lines.some(({ text }) => text.trim());
  const tree = treeTex(doc);
  return [
    ...(written
      ? [
          {
            name: t("Lines"),
            picture: (face: Face) => proofPicture(doc, face),
            latex: { code: proofTex(doc), preamble: PROOF_PREAMBLE },
          },
        ]
      : []),
    ...(tree !== null
      ? [
          {
            name: t("Tree"),
            picture: (face: Face) => treePicture(doc, face),
            latex: { code: tree, preamble: TREE_PREAMBLE },
          },
        ]
      : []),
    ...(world && formulaOf(doc.conclusion)
      ? [
          {
            name: t("Counterexample"),
            picture: (face: Face) => worldPicture(world, [], face),
          },
        ]
      : []),
  ];
}
