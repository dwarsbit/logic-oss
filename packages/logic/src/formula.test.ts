import { describe, expect, it } from "vitest";
import {
  asTyped,
  FormulaError,
  formulaOf,
  readFormula,
  same,
  show,
  tidy,
} from "./formula";
import { dice, someFormula } from "./testing";

const trouble = (text: string) => {
  try {
    readFormula(text);
  } catch (error) {
    if (error instanceof FormulaError) return error.trouble.why;
    throw error;
  }
  return null;
};

describe("formulas", () => {
  it.each([
    ["P -> Q", "P → Q"],
    ["P => Q", "P → Q"],
    ["~P & Q", "¬P ∧ Q"],
    ["!P /\\ (Q \\/ R)", "¬P ∧ (Q ∨ R)"],
    ["P <-> Q", "P ↔ Q"],
    ["(P ∧ Q)", "(P ∧ Q)"],
  ])("read %s as %s", (typed, written) => {
    expect(tidy(typed)).toBe(written);
  });

  it.each([
    ["", "empty"],
    ["P ∧", "missing"],
    ["(P ∧ Q", "open"],
    ["P ∧ Q)", "close"],
    ["P ∧ Q ∨ R", "mixed"],
    ["P → Q → R", "mixed"],
    ["∀x P(y)", "free"],
  ])("say what is wrong with %j", (text, why) => {
    expect(trouble(text)).toBe(why);
  });

  it("change signs while typing", () => {
    expect(asTyped("P -> Q")).toBe("P → Q");
  });

  it("read back what they write", () => {
    const roll = dice(3);
    for (let i = 0; i < 500; i++) {
      const formula = someFormula(roll, 4);
      const again = formulaOf(show(formula));
      expect(again && same(again, formula), show(formula)).toBe(true);
    }
    for (const text of ["∀x(P(x) → ∃y L(x,y))", "¬∃x(P(x) ∧ x = a)", "⊥"])
      expect(show(formulaOf(text)!)).toBe(text);
  });
});
