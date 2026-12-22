---
name: coach-tdd
description: Coaching loop for a function the user will implement themselves - agree the contract, scaffold the signature and a test file, prove the tests can fail and pass, then hint in layers and review with refactoring names. Use when the user wants to write the code themselves and asks to "先建立簽名 並完成測試檔案", "建立檔案 & 函數簽名", "完成 tests", asks for a hint ("提示", "提示一下") on such a function, or says "完成了 檢查" / "檢查" after writing one.
---

# Coaching a function test-first

The user writes the implementation; Claude writes the scaffolding, the tests
and the hints. Write the full implementation only when the user explicitly
asks ("你幫我改", "直接完成", "幫我完成…", "直接實作").

## 1. Agree the contract first

Before any file, settle the open design questions with the user: edge cases,
what to return for empty or degenerate input, which errors to raise, whether
it mutates an argument. Offer a recommendation for each and ask only what the
user has not already decided.

- Write into an `out` parameter only for functions on a hot path (called every
  frame, in a tight loop). Other functions may allocate and return fresh values.
- Prefer types that make illegal states unrepresentable (a non-empty tuple
  `readonly [T, ...T[]]` in TypeScript, an `Enum` or `Literal` in Python)
  over a runtime check.

## 2. Scaffold

- Create the module with its exported types and a stub per function that
  fails loudly (`throw new Error("Not implemented")`,
  `raise NotImplementedError`), with a docstring or doc comment stating the
  contract.
- Linters may warn about the stub's unused parameters. That is expected; do
  not silence it.
- Write the test file where the project keeps tests (beside the module, or in
  the app's `tests` package), using the project's test base classes and
  fixtures. Do not leave a commented-out import in it: import sorters trip
  over it.

## 3. Write the tests

- Cover the contract, the edges (empty, zero-length, all zero, exactly on a
  boundary, the very end), and the error cases (the exception type and the
  offending value in its message).
- **Pick boundary values that are exact in binary**: powers of two and their
  fractions (0.25, 0.375, 0.625), not 0.15 or 0.2. `(0.15 - 0) / 0.2` is
  `0.7499999…`, so a correct implementation fails an exact-equality check.
- Every test needs an oracle: assert a concrete value, including a negative
  case, not just "does not crash".
- Type-level guarantees get type tests (`// @ts-expect-error`, a `reveal_type`
  / pyright check). Test runners usually do not type-check, so these only
  count once the type checker passes.
- Where two functions must agree (a lookup and a predicate over the same
  ranges), add a property test that sweeps many inputs and compares them.
- For data modules, test the shipped data too (every id present, weights
  valid, values finite). If the data is still a stub, say that the
  "every item" tests pass vacuously and only bite once the data exists.

## 4. Prove the tests work

Run the suite on the stub: every new test must fail. Then check the tests can
pass:

- Copy the test into a throwaway directory outside the source tree (for
  example `.verify-tmp/` at the repo root, git-ignored) with a throwaway
  reference implementation beside it, and run the test runner on that
  directory only. Rewrite the copies' relative imports so they still reach
  the real modules.
- Build the reference by script edits on a copy of the stub. A formatter may
  have split a line the script expects whole; check the copy is what you meant
  rather than trusting a replace that matched nothing.
- **Never write the reference into the user's source file**, not even
  temporarily: their open editor picks it up and it becomes "their" code.
- Delete the throwaway directory afterwards: while it exists, the type checker
  and linter check it too.

Report how many tests there are and what they cover, without showing the
reference.

## 5. Hint in layers

The direction (what the function has to work out, which edges matter)
belongs in the explanation given when the task starts, not in a hint.
When the user is stuck, give one layer per request and wait:

1. **Key concept or API**: the one idea or call that unlocks it.
2. **Pseudocode**: the shape of the loop or branches, still not real code.

Point at the specific failing test when that is the quickest hint. Do not
skip from the first layer to the second unasked.

## 6. Review

When the user says it is done:

- Run the module's tests, the type checker and the linter, and report the
  results first.
- Check the code against the contract and the tests, then look for what the
  tests miss (sentinel values that collide with valid answers, a fall-through
  with the wrong value, a missing clamp, an off-by-one at the end).
- Name each suggested refactoring from Fowler's *Refactoring* catalogue
  (Extract Function, Slide Statements, Replace Nested Conditional with Guard
  Clauses, Inline Variable…), so the user builds the vocabulary.
- Only fix things when asked; otherwise list them, most important first.
