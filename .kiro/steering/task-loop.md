---
inclusion: manual
---

# Task Loop: how Kiro builds every task

Include this in a chat with `#task-loop`. When a prompt says "run the task loop", follow every step below **for each task, in order**, and continue to the next task automatically until the requested list is finished. Stop early only for the reasons under "Stop and ask".

All code must follow `AGENTS.md` (loaded via `agents.md` steering).

## The loop (repeat for every task)

### 1. Understand
- Read the task line in the spec's `tasks.md`, the referenced requirement numbers in `requirements.md`, and `design.md`.
- Read every doc the task or requirement points to (usually `docs/04-architecture/data-model.md`).
- Write a **short plan** in the chat (max 8 bullets): files to create or change, functions with signatures, and the test cases you will write. List each acceptance criterion and which test proves it.

### 2. Test first
- Write the Vitest tests before or together with the code.
- Each acceptance criterion gets at least one passing case and one failing case.
- Test names describe behaviour: `it("rejects evidence with an empty visibleTo")`.

### 3. Implement
- Write the smallest code that satisfies the tests and the spec.
- Only touch files in your own area (see `AGENTS.md` §2). Shared areas: make the change minimal and say clearly that it needs both approvals.

### 4. Verify (inner loop, max 5 rounds)
Run, in this order:
```
pnpm -r typecheck
pnpm -r test
pnpm -r lint        (only if a lint script exists)
```
- If anything fails: read the error, fix the **code** (not the test, unless the test itself contradicts the spec), and run again.
- Report each round in one line: `Round 2: 1 failing test (rules.test.ts › rejects missing heldBy) → fixed path string`.
- After 5 failed rounds, **stop** and report what is still failing and why.

### 5. Self-review
Go through this list against your own diff and fix anything that fails, then re-run step 4:
- [ ] Matches `data-model.md` / spec exactly. No invented fields, no renamed fields.
- [ ] No `any`, no `@ts-ignore`, no `console.log`, named exports only.
- [ ] Engine and schema code is pure TypeScript (no React, Three.js, DOM, fetch).
- [ ] Error messages are clear to a human and include a field path.
- [ ] Every acceptance criterion from step 1 has a test.
- [ ] `AGENTS.md` §11 checklist.

### 6. Close the task
- Tick the task in `tasks.md` (`- [x]`).
- Append one row to `docs/06-demo/kiro-usage-log.md`: date, who, Kiro feature (Specs / Steering / Hooks / Vibe), what was done, outcome (for example "12 tests passing, 2 fix rounds").
- Suggest a Conventional Commit message, e.g. `feat(scene-schema): add referential integrity rules`.
- Print a summary: files changed, tests added, test count passing, fix rounds used.

### 7. Next
Move to the next task in the list and start again at step 1. Do not ask for confirmation between tasks unless a "Stop and ask" reason applies.

## Stop and ask (do not guess)
- The spec or `data-model.md` is ambiguous or contradicts itself.
- The task needs a change in the other person's area or a shared area beyond a minimal addition.
- A test can only pass by weakening a rule from the spec.
- Five fix rounds failed.
- A command needs something not installed (Node, pnpm) or needs network access you do not have.

## Never
- Never delete or weaken a test to make it pass.
- Never skip the verify step or claim tests pass without running them.
- Never commit secrets or `.env`.
