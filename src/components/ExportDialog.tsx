import { t } from "@scholarkit/i18n";
import { rich } from "@scholarkit/i18n/react";
import { BUTTON, Dialog, PRIMARY_BUTTON } from "@scholarkit/editor/components/Dialog";
import { toPdf, toSvg, type Doc, type World } from "@scholarkit/logic";
import { download, fileName, toast, toPng } from "@scholarkit/small-app";
import { FileText, Image as ImageIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import cursive from "@/assets/cursive.svg";
import polemic from "@/assets/polemic.svg";
import { exportsOf, type Export } from "@/lib/exports";
import { FILE_END } from "@/lib/open-file";

type Way = "polemic" | "cursive" | "picture" | "file";

const PNG_SCALE = 3;
const WHITE = "#ffffff";

/** A picture with its fonts inside. */
async function svgOf(own: Export, paper?: string, scale = 1): Promise<string> {
  const { css } = await import("@/lib/picture-fonts");
  const picture = own.picture("katex");
  if (!picture) throw new Error("No picture");
  return toSvg(picture, { css, paper, scale });
}
const pngOf = async (own: Export) => toPng(await svgOf(own, WHITE, PNG_SCALE));

export function ExportDialog({
  doc,
  world,
  onClose,
}: {
  doc: Doc;
  /** The counterexample on screen, if there is one. */
  world: World | null;
  onClose: () => void;
}) {
  const parts = exportsOf(doc, world);
  const [way, setWay] = useState<Way>(parts.length ? "polemic" : "file");
  const [name, setName] = useState(
    doc.kind === "proof" && doc.view === "tree" ? t("Tree") : "",
  );
  const own = way === "polemic" ? parts.filter(({ latex }) => latex) : parts;
  const part = own.find((one) => one.name === name) ?? own[0];
  const file = fileName(doc.name, "logic");

  const ways: Array<{ way: Way; name: string; note: string; icon: ReactNode }> = [
    ...(parts.length
      ? [
          {
            way: "polemic" as const,
            name: "Polemic",
            note: t("LaTeX code for your paper"),
            icon: <img src={polemic} alt="" />,
          },
          {
            way: "cursive" as const,
            name: "Cursive",
            note: t("A picture for your page or slides"),
            icon: <img src={cursive} alt="" />,
          },
          {
            way: "picture" as const,
            name: t("Picture"),
            note: t("SVG, PNG or PDF"),
            icon: <ImageIcon aria-hidden />,
          },
        ]
      : []),
    {
      way: "file",
      name: t("Logic file"),
      note: t("To keep, or to open here again"),
      icon: <FileText aria-hidden />,
    },
  ];

  const copy = (text: string) =>
    navigator.clipboard.writeText(text).then(
      () => toast({ text: t("Copied the code") }),
      () =>
        toast({
          text: t("Your browser didn’t allow copying. Select the code instead."),
        }),
    );
  const copyPicture = async (one: Export) => {
    try {
      // Safari wants the promise itself, inside the click.
      await navigator.clipboard.write([new ClipboardItem({ "image/png": pngOf(one) })]);
      toast({ text: t("Copied the picture") });
    } catch {
      toast({
        text: t("Your browser didn’t allow copying. Download the PNG instead."),
      });
    }
  };
  const save = async (kind: "svg" | "png" | "pdf", one: Export) => {
    const to = `${file}.${kind}`;
    if (kind === "svg") download(to, await svgOf(one), "image/svg+xml");
    else if (kind === "png") download(to, await pngOf(one), "image/png");
    else {
      const picture = one.picture("times");
      if (picture) download(to, toPdf(picture) as BlobPart, "application/pdf");
    }
  };

  return (
    <Dialog
      title={t("Export “{name}”", { name: doc.name })}
      onClose={onClose}
      className="export"
    >
      <div className="export-body">
        <div className="export-ways" role="group" aria-label={t("Export to")}>
          {ways.map((one) => (
            <button
              key={one.way}
              type="button"
              aria-pressed={one.way === way}
              onClick={() => setWay(one.way)}
            >
              {one.icon}
              <span>
                <b>{one.name}</b>
                <small>{one.note}</small>
              </span>
            </button>
          ))}
        </div>
        <div className="export-what">
          {way !== "file" && own.length > 1 && (
            <div className="segments" role="group" aria-label={t("What to export")}>
              {own.map((one) => (
                <button
                  key={one.name}
                  type="button"
                  aria-pressed={one === part}
                  onClick={() => setName(one.name)}
                >
                  {one.name}
                </button>
              ))}
            </div>
          )}
          {way === "polemic" && part?.latex && (
            <>
              <pre className="select-text">{part.latex.code}</pre>
              {part.latex.preamble && (
                <p>
                  {rich(
                    "Add this to your preamble: <0>{code}</0>",
                    [(c) => <code className="select-text">{c}</code>],
                    { code: part.latex.preamble },
                  )}
                </p>
              )}
              <Actions onClose={onClose}>
                <button
                  type="button"
                  className={PRIMARY_BUTTON}
                  onClick={() => void copy(part.latex!.code)}
                >
                  {t("Copy LaTeX code")}
                </button>
              </Actions>
            </>
          )}
          {(way === "cursive" || way === "picture") && part && (
            <>
              <Preview key={part.name} part={part} />
              <p>
                {way === "cursive"
                  ? t("Copy the picture, then paste it in a page in Cursive.")
                  : t("SVG and PDF stay sharp at every size.")}
              </p>
              <Actions onClose={onClose}>
                {way === "cursive" ? (
                  <button
                    type="button"
                    className={PRIMARY_BUTTON}
                    onClick={() => void copyPicture(part)}
                  >
                    {t("Copy picture")}
                  </button>
                ) : (
                  (["svg", "png", "pdf"] as const).map((kind) => (
                    <button
                      key={kind}
                      type="button"
                      className={BUTTON}
                      onClick={() => void save(kind, part)}
                    >
                      {t("Download {kind}", { kind: kind.toUpperCase() })}
                    </button>
                  ))
                )}
              </Actions>
            </>
          )}
          {way === "file" && (
            <>
              <p>
                {t(
                  "Your work stays in this browser. A file keeps a copy somewhere else, and opens in Logic on any computer.",
                )}
              </p>
              <Actions onClose={onClose}>
                <button
                  type="button"
                  className={PRIMARY_BUTTON}
                  onClick={() =>
                    download(
                      `${file}${FILE_END}`,
                      JSON.stringify(doc, null, 2),
                      "application/json",
                    )
                  }
                >
                  {t("Download the file")}
                </button>
              </Actions>
            </>
          )}
        </div>
      </div>
    </Dialog>
  );
}

function Actions({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return (
    <div className="mt-auto flex flex-wrap justify-end gap-2 pt-3">
      <button type="button" className={BUTTON} onClick={onClose}>
        {t("Close")}
      </button>
      {children}
    </div>
  );
}

function Preview({ part }: { part: Export }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let here = true;
    void svgOf(part, WHITE).then((svg) => {
      if (here) setSrc(`data:image/svg+xml,${encodeURIComponent(svg)}`);
    });
    return () => {
      here = false;
    };
    // The dialog makes the same parts again whenever it draws.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [part.name]);
  return (
    <div className="preview">{src && <img src={src} alt={t("The picture")} />}</div>
  );
}
