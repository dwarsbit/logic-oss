import { AppSwitcher } from "@scholarkit/account-menu";
import { t } from "@scholarkit/i18n";
import { newId, toLink, type Doc } from "@scholarkit/logic";
import { showMenu, type MenuItem } from "@scholarkit/menu";
import { Avatar, type AccountState } from "@scholarkit/project-files";
import { useTheme } from "@scholarkit/settings";
import { IconButton, linkTo, MOD, SHIFT_MOD, toast } from "@scholarkit/small-app";
import { ChevronDown, Ellipsis, Link, Plus, Redo2, Send, Undo2 } from "lucide-react";
import { server } from "@/lib/account";
import { openFile } from "@/lib/open-file";
import { add, canRedo, canUndo, close, redo, show, undo } from "@/lib/shelf";
import { theme } from "@/lib/theme";
import { viewsOf, type View } from "@/lib/views";
import { Logo } from "./Logo";

/** The same in every language. */
const NAME = "Logic";

const SOURCE = "https://github.com/dwarsbit/logic-oss";
const SCHOLARKIT = "https://scholarkit.app/?ref=logic";
const DOCS = "https://scholarkit.app/docs/logic/";

/** A browser and most chat apps cut a longer link off. */
const LONGEST_LINK = 30_000;

const named = (doc: Doc) => doc.name || t("Untitled");

export function closeDoc(doc: Doc) {
  const back = close(doc.id);
  toast({
    text: t("Closed “{name}”", { name: named(doc) }),
    action: { label: t("Undo"), run: back },
  });
}

async function copyLink(doc: Doc) {
  const link = linkTo(toLink(doc));
  if (link.length > LONGEST_LINK)
    return toast({
      text: t("This one is too large for a link. Export it as a Logic file instead."),
    });
  try {
    await navigator.clipboard.writeText(link);
    toast({
      text: t("Copied a link with a copy of “{name}” in it", { name: named(doc) }),
    });
  } catch {
    toast({ text: t("Your browser didn’t allow copying.") });
  }
}

export function Header({
  docs,
  doc,
  view,
  onView,
  onSettings,
  onExport,
  account,
  signOut,
}: AccountState & {
  docs: readonly Doc[];
  doc: Doc | undefined;
  view: View;
  onView: (view: View) => void;
  onSettings: () => void;
  onExport: () => void;
}) {
  const chosen = useTheme(theme);
  const open = (url: string) => () => void window.open(url, "_blank", "noopener");
  const menu: MenuItem[] = [
    { label: t("Open a file…"), onSelect: () => void openFile() },
    ...(doc ? [{ label: t("Settings…"), onSelect: onSettings }] : []),
    "separator",
    {
      label: t("Theme"),
      items: (
        [
          ["light", t("Light")],
          ["dark", t("Dark")],
          ["system", t("Same as system")],
        ] as const
      ).map(([choice, label]) => ({
        label,
        checked: chosen === choice,
        onSelect: () => theme.set(choice),
      })),
    },
    "separator",
    { label: t("Read the docs"), onSelect: open(DOCS) },
    { label: t("Source code on GitHub"), onSelect: open(SOURCE) },
    { label: t("Go to Scholarkit"), onSelect: open(SCHOLARKIT) },
  ];
  const work = (own: Doc): MenuItem[] => [
    ...docs.map((one) => ({
      label: named(one),
      checked: one.id === own.id,
      onSelect: () => show(one.id),
    })),
    "separator",
    { label: t("Copy link"), onSelect: () => void copyLink(own) },
    {
      label: t("Duplicate"),
      onSelect: () =>
        add({ ...own, id: newId(), name: t("{name}, copy", { name: named(own) }) }),
    },
    { label: t("Close “{name}”", { name: named(own) }), onSelect: () => closeDoc(own) },
  ];
  const below = (
    event: React.MouseEvent<HTMLElement>,
    entries: MenuItem[],
    end = false,
  ) => {
    const { left, right, bottom } = event.currentTarget.getBoundingClientRect();
    showMenu({ x: end ? right : left, y: bottom + 4, end, entries });
  };

  return (
    <header className="bar">
      <AppSwitcher app="logic" place="header">
        <Logo />
      </AppSwitcher>
      <button
        type="button"
        className="bar-home"
        title={t("All your work")}
        onClick={() => show(null)}
      >
        <span className="bar-name">{NAME}</span>
      </button>
      {doc && (
        <>
          <span className="bar-slash" aria-hidden>
            /
          </span>
          <button
            type="button"
            className="bar-switch"
            aria-haspopup="menu"
            onClick={(event) => below(event, work(doc))}
          >
            <span>{named(doc)}</span>
            <ChevronDown aria-hidden />
          </button>
          <button
            type="button"
            className="button is-quiet bar-new"
            onClick={(event) => {
              show(null);
              event.currentTarget.blur();
            }}
          >
            <Plus aria-hidden />
            <span>{t("New")}</span>
          </button>
          <div className="segments bar-views" role="group" aria-label={t("View")}>
            {viewsOf(doc).map(({ view: own, name }) => (
              <button
                key={own}
                type="button"
                aria-pressed={own === view}
                onClick={() => onView(own)}
              >
                {name}
              </button>
            ))}
          </div>
        </>
      )}
      <span className="flex-1" />
      {doc && (
        <>
          <span className="bar-history">
            <IconButton
              label={t("Undo")}
              shortcut={`${MOD}Z`}
              disabled={!canUndo(doc.id)}
              onClick={() => undo(doc.id)}
            >
              <Undo2 aria-hidden />
            </IconButton>
            <IconButton
              label={t("Redo")}
              shortcut={`${SHIFT_MOD}Z`}
              disabled={!canRedo(doc.id)}
              onClick={() => redo(doc.id)}
            >
              <Redo2 aria-hidden />
            </IconButton>
          </span>
          <button
            type="button"
            className="button bar-link"
            onClick={() => void copyLink(doc)}
            aria-label={t("Copy link")}
          >
            <Link aria-hidden />
            <span>{t("Copy link")}</span>
          </button>
          <button
            type="button"
            className="button is-primary"
            onClick={onExport}
            aria-label={t("Export…")}
          >
            <Send aria-hidden />
            <span>{t("Export…")}</span>
          </button>
        </>
      )}
      <IconButton label={t("More")} onClick={(event) => below(event, menu, true)}>
        <Ellipsis aria-hidden />
      </IconButton>
      {/* Logic keeps nothing in an account, so it doesn't ask anyone to sign in. */}
      {account && <Avatar server={server} account={account} signOut={signOut} />}
    </header>
  );
}
