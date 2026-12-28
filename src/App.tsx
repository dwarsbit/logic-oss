import { signInPage } from "@scholarkit/account-menu/addresses";
import { messageOf } from "@scholarkit/editor/components/Dialog";
import { ServerError } from "@scholarkit/editor/lib/account";
import { t } from "@scholarkit/i18n";
import type { Doc } from "@scholarkit/logic";
import {
  DocView,
  openLogic,
  StoreContext,
  viewOf,
  type View,
} from "@scholarkit/logic-editor";
import { useAccount, type AccountState } from "@scholarkit/project-files";
import { historyKey, toast, Toaster } from "@scholarkit/small-app";
import { useEffect, useState } from "react";
import { ExportDialog } from "./components/ExportDialog";
import { Header } from "./components/Header";
import { SavedIn } from "./components/Save";
import { StartView } from "./components/StartView";
import { openWork, server } from "./lib/projects";
import {
  openLinked,
  redo,
  replace,
  shelf,
  startSaving,
  undo,
  useShelf,
} from "./lib/shelf";

const openLink = () => {
  if (!openLinked())
    toast({ text: t("This link is incomplete. Ask for it again, or copy all of it.") });
};

/** Opens the work a project's page or item leads to: `?project=<id>&file=<path>`. */
async function openAddressed() {
  const url = new URL(window.location.href);
  const project = url.searchParams.get("project");
  const file = url.searchParams.get("file");
  if (!project || !file) return;
  try {
    openWork(await server.openWork("logic", project, file));
  } catch (error) {
    if (error instanceof ServerError && error.status === 401)
      return window.location.assign(signInPage(url.href));
    toast({ text: messageOf(error) });
  }
  window.history.replaceState(null, "", url.pathname);
}

const STORE = { ...shelf, saved: (doc: Doc) => <SavedIn doc={doc} /> };

export function App() {
  const { docs, open } = useShelf();
  const doc = docs.find(({ id }) => id === open);
  const session = useAccount(server);
  const [views, setViews] = useState<Record<string, View>>({});

  useEffect(() => {
    openLink();
    void openAddressed();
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
    <StoreContext value={STORE}>
      <div
        className="app sk-app sk-logic"
        // A file dropped anywhere opens.
        onDragOver={(event) => {
          if (event.dataTransfer.types.includes("Files")) event.preventDefault();
        }}
        onDrop={(event) => {
          const files = [...event.dataTransfer.files];
          if (!files.length) return;
          event.preventDefault();
          void (async () => {
            for (const file of files) await openLogic(file, shelf.add);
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
            <StartView docs={docs} account={session.account} />
          </>
        )}
        <Toaster />
      </div>
    </StoreContext>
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
  const view = viewOf(doc, chosen);
  return (
    <>
      <Header
        docs={docs}
        doc={doc}
        view={view}
        onView={onView}
        onSettings={() => setDialog("settings")}
        onExport={() => setDialog("export")}
        {...session}
      />
      <DocView
        doc={doc}
        view={view}
        onView={onView}
        settings={dialog === "settings"}
        onSettings={(open) => setDialog(open ? "settings" : null)}
      />
      {dialog === "export" && (
        <ExportDialog doc={doc} view={view} onClose={() => setDialog(null)} />
      )}
    </>
  );
}
