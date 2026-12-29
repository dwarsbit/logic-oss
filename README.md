<p align="center">
  <img src="assets/app-icon.svg" alt="Logic app icon" height="80">
</p>

<h1 align="center">Logic</h1>

<p align="center">
  <strong>Assume, derive, conclude</strong><br>
  Make truth tables and write proofs that are checked as you go.
</p>

<p align="center">
  <a href="https://github.com/dwarsbit/logic-oss/actions/workflows/ci.yml"><img src="https://github.com/dwarsbit/logic-oss/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/dwarsbit/logic-oss?color=2C7899" alt="License"></a>
  <a href="https://logic.scholarkit.app"><img src="https://img.shields.io/badge/platform-browser-2C7899" alt="Platform: the browser"></a>
</p>

<p align="center">
  <a href="https://scholarkit.app/logic">Website</a> ·
  <a href="https://scholarkit.app/docs/logic/getting-started/">Getting started</a> ·
  <a href="CHANGELOG.md">Changelog</a> ·
  <a href="https://github.com/dwarsbit/polemic-oss">Polemic</a> ·
  <a href="https://github.com/dwarsbit/cursive-oss">Cursive</a>
</p>

<p align="center">
  <img src="assets/readme/proof.png" alt="A proof of nine lines in Logic. Line 7 is red, and a note under it says what is missing." width="800">
</p>

Logic is an app for logic courses. Work out a truth table, or write a proof
and see for every line whether it follows. Then take it to your paper or
homework.

It runs in the browser, at
[logic.scholarkit.app](https://logic.scholarkit.app), and is one of
[the Scholarkit apps](#the-scholarkit-apps).

## Features

- **Truth tables**: for an argument, a formula or two formulas to compare,
  with the counterexamples marked. Or fill in the table yourself.
- **Proofs**: natural deduction with subproofs, for propositional and
  first-order logic. Every line is checked as you type, and a note under a
  wrong one says what is missing.
- **Hints**: the next useful step when you're stuck, never the whole proof.
- **Tree**: the same proof as a tree.
- **Counterexamples**: a small world where the premises are true and the
  conclusion is false, to look at or to make yourself.
- **Your textbook's way**: choose the signs, the rules and their names.
- **Export**: LaTeX code, SVG, PNG and PDF.
- **Save to a project**: with a Scholarkit account, put your work in Cursive,
  Polemic or Binder, and open it from there again.
- **Links**: a link holds a copy of the whole document.

## The Scholarkit apps

Logic is one of eleven open-source apps for students and academics.

| App                                         | What it's for                                                   | Source code                                              |
| ------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------- |
| [Binder](https://scholarkit.app/binder)     | Collect, read and understand your sources                       | [binder-oss](https://github.com/dwarsbit/binder-oss)     |
| [Polemic](https://scholarkit.app/polemic)   | Write, compile and revise your paper in LaTeX                   | [polemic-oss](https://github.com/dwarsbit/polemic-oss)   |
| [Cursive](https://scholarkit.app/cursive)   | Turn your notes into talks, tutorials and sites                 | [cursive-oss](https://github.com/dwarsbit/cursive-oss)   |
| [Waypoint](https://scholarkit.app/waypoint) | Plan your courses, keep up and know what to review              | [waypoint-oss](https://github.com/dwarsbit/waypoint-oss) |
| [Primer](https://scholarkit.app/primer)     | Practice for your exams and keep what you learn on cards        | [primer-oss](https://github.com/dwarsbit/primer-oss)     |
| [Rapport](https://scholarkit.app/rapport)   | Turn an interview recording into a checked transcript           | [rapport-oss](https://github.com/dwarsbit/rapport-oss)   |
| [Automata](https://scholarkit.app/automata) | Build and test automata, parse with grammars and draw L-systems | [automata-oss](https://github.com/dwarsbit/automata-oss) |
| [Figure](https://scholarkit.app/figure)     | Draw diagrams for your paper, slides and notes                  | [figure-oss](https://github.com/dwarsbit/figure-oss)     |
| [Logic](https://scholarkit.app/logic)       | Make truth tables and write proofs that are checked as you go   | [logic-oss](https://github.com/dwarsbit/logic-oss)       |
| [Formula](https://scholarkit.app/formula)   | Solve equations, plot functions and check your own steps        | [formula-oss](https://github.com/dwarsbit/formula-oss)   |
| [Chart](https://scholarkit.app/chart)       | Make charts from your data, with the numbers behind them        | [chart-oss](https://github.com/dwarsbit/chart-oss)       |

## Develop

Logic is a React app in `src/`, on the engine in `packages/logic`.
Documents stay in the browser's local storage. Signing in and saving to a
project go through Scholarkit's server, with the dialogs in
`packages/project-files`. Everything else works without it.

This repository mirrors Logic's folder in the Scholarkit monorepo, where
it is developed, and is updated with every change there. Pull requests are
welcome here: an accepted one is applied in Scholarkit and comes back with
the next update. [CONTRIBUTING.md](CONTRIBUTING.md) says how.

### Requirements

- Node.js 26 or later and pnpm

### Run

```bash
pnpm install
pnpm dev          # at http://localhost:1510
```

### Check

CI runs the same checks on every change.

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

### Build

```bash
pnpm build        # the browser app, into dist-web
```

### More

- `packages/logic`: the engine: formulas, truth tables, the proof checker,
  hints, counterexamples and exports
  ([README](packages/logic/README.md))
- `packages/small-app`: what our small apps share, such as the kept documents
  and links ([README](packages/small-app/README.md))
- `packages/logic-editor`: the screens, which Cursive shows too: tables,
  proofs, trees and counterexamples
  ([README](packages/logic-editor/README.md))
- `src/App.tsx`: the header around the open document
- `src/components`: the start page and the export dialog
- `docker/web`: the image of the browser build, which Scholarkit's
  **Logic web image** workflow pushes to
  `ghcr.io/dwarsbit/scholarkit-logic-web`
- [Releasing](docs/releasing.md): how a version is tagged and published
- [Content style](CONTENT.md): the rules for all public text, from the
  Polemic design system. Change them there first.
- [Interface languages](packages/i18n/README.md): every message goes
  through `t()`; `pnpm i18n` updates the catalogs in `src/locales`

## License

[GPL-3.0](LICENSE)
