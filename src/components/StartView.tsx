import { t } from "@scholarkit/i18n";
import type { Doc } from "@scholarkit/logic";
import { PreviewCard } from "@scholarkit/small-app";
import { FolderOpen, X } from "lucide-react";
import { EXAMPLES } from "@/lib/examples";
import { newProof, newTable } from "@/lib/new";
import { openFile } from "@/lib/open-file";
import { add, show } from "@/lib/shelf";
import { ExamplePreview } from "./ExamplePreview";
import { closeDoc } from "./Header";
import { KindIcon } from "./KindIcon";

/** The page to start something new, and the first thing a new reader sees. */
export function StartView({ docs }: { docs: readonly Doc[] }) {
  const first = !docs.length;
  return (
    <main className="start">
      <div>
        <h1>{first ? t("Truth tables and proofs") : t("New")}</h1>
        {first && (
          <p className="start-lead">
            {t(
              "Work out a truth table, or write a proof and see for every line whether it follows. Then take it to your paper or homework. Your work stays in this browser.",
            )}
          </p>
        )}
        <div className="start-kinds">
          <button type="button" onClick={() => add(newTable(docs))}>
            <KindIcon kind="table" />
            <b>{t("Truth table")}</b>
            <small>{t("For an argument, a formula or two to compare")}</small>
          </button>
          <button type="button" onClick={() => add(newProof(docs))}>
            <KindIcon kind="proof" />
            <b>{t("Proof")}</b>
            <small>{t("Natural deduction, in lines or as a tree")}</small>
          </button>
        </div>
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
        <h2>{t("Examples")}</h2>
        <div className="start-examples">
          {EXAMPLES.map(({ id, name, kind, make }) => (
            <PreviewCard key={id} preview={() => <ExamplePreview doc={make()} />}>
              <button type="button" onClick={() => add(make())}>
                <KindIcon kind={kind} />
                {name}
              </button>
            </PreviewCard>
          ))}
        </div>
        <h2>{t("From a file")}</h2>
        <button type="button" className="button" onClick={() => void openFile()}>
          <FolderOpen aria-hidden />
          {t("Open a file…")}
        </button>
      </div>
    </main>
  );
}
