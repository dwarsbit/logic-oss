import { t } from "@scholarkit/i18n";
import type { Doc } from "@scholarkit/logic";
import { useAccount, type AccountState } from "@scholarkit/project-files";
import { historyKey, toast, Toaster } from "@scholarkit/small-app";
import { useEffect, useState } from "react";
import { ExportDialog } from "./components/ExportDialog";
import { Header } from "./components/Header";
import { ProofView } from "./components/ProofView";
import { SettingsDialog } from "./components/SettingsDialog";
import { StartView } from "./components/StartView";
import { TableView } from "./components/TableView";
import { server } from "./lib/account";
import { LookContext } from "./lib/look";
import { openLogic } from "./lib/open-file";
import { useCounterexample } from "./lib/search";
import { openLinked, redo, replace, startSaving, undo, useShelf } from "./lib/shelf";
import { firstView, isFirstOrder, viewsOf, type View } from "./lib/views";

const openLink = () => {
  if (!openLinked())
    toast({ text: t("This link is incomplete. Ask for it again, or copy all of it.") });
};

export function App() {
  const { docs, open } = useShelf();
  const doc = docs.find(({ id }) => id === open);
  const session = useAccount(server);
  const [views, setViews] = useState<Record<string, View>>({});

  useEffect(() => {
    openLink();
    window.addEventListener("hashchange", openLink);
    const stop = startSaving(() =>
      toast({
        text: t(
          "This browser couldn’t keep your work. Export it or copy a link before you leave.",
        ),
      }),
    );
    return () => {
      window.removeEventListener("hashchange", openLink);
      stop();
    };
  }, []);

  useEffect(() => {
    document.title = doc?.name ? `${doc.name} | Logic` : "Logic";
  }, [doc?.name]);

  const id = doc?.id;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      // Every field here is part of the document, so its history is the document's.
      const what = historyKey(event, true);
      if (!what || id === undefined || document.querySelector("dialog[open]")) return;
      event.preventDefault();
      (what === "undo" ? undo : redo)(id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [id]);

  return (
    <div
      className="app"
      // A file dropped anywhere opens.
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes("Files")) event.preventDefault();
      }}
      onDrop={(event) => {
        const files = [...event.dataTransfer.files];
        if (!files.length) return;
        event.preventDefault();
        void (async () => {
          for (const file of files) await openLogic(file);
        })();
      }}
    >
      {doc ? (
        <Open
          key={doc.id}
          docs={docs}
          doc={doc}
          chosen={views[doc.id]}
          session={session}
          onView={(view) => {
            setViews({ ...views, [doc.id]: view });
            if (doc.kind === "proof" && (view === "lines" || view === "tree"))
              replace({ ...doc, view });
          }}
        />
      ) : (
        <>
          <Header
            docs={docs}
            doc={undefined}
            view="table"
            onView={() => {}}
            onSettings={() => {}}
            onExport={() => {}}
            {...session}
          />
          <StartView docs={docs} />
        </>
      )}
      <Toaster />
    </div>
  );
}

/** A document with everything around it. */
function Open({
  docs,
  doc,
  chosen,
  session,
  onView,
}: {
  docs: readonly Doc[];
  doc: Doc;
  chosen: View | undefined;
  session: AccountState;
  onView: (view: View) => void;
}) {
  const [dialog, setDialog] = useState<"settings" | "export" | null>(null);
  // Changing the formulas can change which views there are.
  const all = viewsOf(doc).map(({ view }) => view);
  const view =
    chosen && !all.includes(chosen)
      ? chosen === "table" || chosen === "world"
        ? all.at(-1)!
        : firstView(doc)
      : (chosen ?? firstView(doc));
  const settings = () => setDialog("settings");
  return (
    <LookContext value={doc.look}>
      <Header
        docs={docs}
        doc={doc}
        view={view}
        onView={onView}
        onSettings={settings}
        onExport={() => setDialog("export")}
        {...session}
      />
      {doc.kind === "table" ? (
        <TableView doc={doc} view={view} onSettings={settings} />
      ) : (
        <ProofView doc={doc} view={view} onView={onView} onSettings={settings} />
      )}
      {dialog === "settings" && (
        <SettingsDialog doc={doc} onClose={() => setDialog(null)} />
      )}
      {dialog === "export" && <Export doc={doc} onClose={() => setDialog(null)} />}
    </LookContext>
  );
}

/** Looks for the counterexample first, so that it can be exported too. */
function Export({ doc, onClose }: { doc: Doc; onClose: () => void }) {
  const argument =
    doc.kind === "proof" && isFirstOrder(doc) && !doc.world
      ? {
          premises: doc.premises.filter((text) => text.trim()),
          conclusion: doc.conclusion,
        }
      : null;
  const found = useCounterexample(argument);
  const world = doc.kind === "proof" ? (doc.world ?? found?.world ?? null) : null;
  return <ExportDialog doc={doc} world={world} onClose={onClose} />;
}
