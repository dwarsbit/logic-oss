import { fromLink, readDoc, type Doc } from "@scholarkit/logic";
import { createShelf } from "@scholarkit/small-app";

export const {
  useShelf,
  startSaving,
  show,
  add,
  close,
  change,
  replace,
  canUndo,
  canRedo,
  undo,
  redo,
  openLinked,
} = createShelf<Doc>({ storageKey: "logic.documents", read: readDoc, fromLink });
