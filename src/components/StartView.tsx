import type { Account } from "@scholarkit/editor/lib/account";
import { t } from "@scholarkit/i18n";
import type { Doc } from "@scholarkit/logic";
import {
  KindIcon,
  StartExamples,
  StartFile,
  StartKinds,
} from "@scholarkit/logic-editor";
import { OpenWork } from "@scholarkit/project-files";
import { FolderOpen, X } from "lucide-react";
import { useState } from "react";
import { openWork, server } from "@/lib/projects";
import { show } from "@/lib/shelf";
import { closeDoc } from "./Header";

/** The page to start something new, and the first thing a new reader sees. */
export function StartView({
  docs,
  account,
}: {
  docs: readonly Doc[];
  account: Account | null | undefined;
}) {
  const first = !docs.length;
  const [opening, setOpening] = useState(false);
  return (
    <main className="start">
      <div>
        <h1>{first ? t("Truth tables and proofs") : t("New")}</h1>
        {first && (
          <p className="start-lead">
            {t(
              "Work out a truth table, or write a proof and see for every line whether it follows. Then take it to your paper or homework. Your work stays in this browser until you save it to a project.",
            )}
          </p>
        )}
        <StartKinds />
        {!first && (
          <>
            <h2>{t("Your work")}</h2>
            <div className="start-examples">
              {docs.map((doc) => (
                <span key={doc.id} className="start-own">
                  <button type="button" onClick={() => show(doc.id)}>
                    <KindIcon kind={doc.kind} />
                    <span>{doc.name || t("Untitled")}</span>
                  </button>
                  <button
                    type="button"
                    className="start-close"
                    aria-label={t("Close “{name}”", { name: doc.name })}
                    title={t("Close")}
                    onClick={() => {
                      closeDoc(doc);
                      show(null);
                    }}
                  >
                    <X aria-hidden />
                  </button>
                </span>
              ))}
            </div>
          </>
        )}
        <StartExamples />
        {account && (
          <>
            <h2>{t("From a project")}</h2>
            <button type="button" className="button" onClick={() => setOpening(true)}>
              <FolderOpen aria-hidden />
              {t("Open from a project…")}
            </button>
            {opening && (
              <OpenWork
                server={server}
                kind="logic"
                onOpen={openWork}
                onClose={() => setOpening(false)}
              />
            )}
          </>
        )}
        <StartFile />
      </div>
    </main>
  );
}
