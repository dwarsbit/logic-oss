# Notes for agents

- Every piece of user-facing text (interface strings, errors, docs, README, changelog) follows [CONTENT.md](CONTENT.md). It is Polemic's content style; where it says Polemic, read Logic.
- The interface follows the Polemic UI kit, as the other apps do: the editor package's tokens (mauve grays), with lake `#2C7899` as Logic's one tint (`src/index.css`), 28px rows, sentence case. A document is one centered sheet, like a page of a textbook, and what is wrong with a line is said right under it. Formulas are set in KaTeX's fonts (`Logic Math`), also in text fields. Green and red only mean valid and not valid.
- Logic runs in the browser only: documents stay in local storage, never on the server, which is only asked who is signed in, for the avatar, and a link holds the whole document after its `#`. Don't mention accounts in its texts.
- The engine is the workspace package `packages/logic` (`@scholarkit/logic`): no interface and no text in it. What it finds comes back as data, and `src/lib` puts it into words.
- A hint names the next useful step. Logic never writes the whole proof.
- What every small app has (kept documents, links, undo, toasts, the header's look) is in `packages/small-app` (`@scholarkit/small-app`). It holds no text.
- Every change, feature or bug fix adds its line to the `## X.Y.Z (unreleased)` section at the top of [CHANGELOG.md](CHANGELOG.md), in the same pull request. Start that section with the next version if there is none: a minor bump for new features, a patch bump for fixes only. Changes the reader doesn't see (CI, refactors, tests) get no line.
- Releases are cut from that section by the Logic release workflow in Scholarkit; see [docs/releasing.md](docs/releasing.md). A release tags the version and publishes its notes; the browser app itself goes live with Promote.
- Logic is developed in the Scholarkit monorepo, in `apps/logic`, and mirrored to the public `dwarsbit/logic-oss` repository (GPL-3.0) on every change. Change it in Scholarkit: the next mirror overwrites changes made in the public repository. Keep it buildable on its own there: it may use the workspace's shared packages, nothing from other apps.
- The workflows in `.github/` run in the public repository, not in Scholarkit: CI and the release.
- Before you push: `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` for `@scholarkit/logic-app` and `@scholarkit/logic`.
