---
name: contract-testing
description: Writes resilient, behavior-driven unit and integration tests anchored on public contracts rather than internal implementation. Use whenever asked to write, add, or update tests for functions, API routes, or components. Obey AGENTS.md「测试原则」. Do not edit existing tests unless the user asked to change tests.
---

# Contract & Behavior Testing Protocol

Write tests that survive internal refactoring, UI copy tweaks, and default config changes. A test must ONLY fail when an actual business rule or public API contract breaks.

`AGENTS.md` wins when this skill disagrees with it. If the user did not ask to change existing tests, add tests for the new behavior only.

## Core Rules (Strictly Enforced)

1. **One Observable Result, Named in the Title**
   - One test asserts one observable result. The title states the status code, error code, field, and what it is compared to.
   - Do not use titles such as "matches expected", "picks the copy", or "passes arguments through".

2. **Test Black-Box Behavior, Never Implementation**
   - Assert public results: HTTP status, error code, return value, and fields sent on an outbound request.
   - Do not lock call order, private state, a full cartesian snapshot, or `deepEqual` of an entire object.
   - Do not assert private helper invocations or internal execution order (`toHaveBeenCalledBefore`).

3. **Partial Assertions Over Full Object Equality**
   - BANNED: `toMatchSnapshot()`, `toMatchInlineSnapshot()`, and full-object `toEqual(entireResponse)` on complex payloads.
   - REQUIRED: Assert the fields this scenario governs, so a new field (`createdAt`, `requestId`) does not break an unrelated test.

4. **Copy Comes From the Same Constant**
   - Compare UI copy with the same `text.ts` constant or `fill(template)`. Do not type the sentence again, and do not match wording fragments with a regex.
   - Errors produced by this service: assert the status code and `code`.
   - When an upstream message is passed through unchanged, `message` is the sentence this test supplied.

5. **Config Is Read, Not Copied**
   - Read prices, limits, and titles from the config injected into the test, or from the exported constant.
   - Numeric oracles (calculator results) and deploy contracts (rate-limit bindings) may lock specific numbers. Changing those numbers should fail the test.
   - Each test owns its clock and client. Do not use `Date.now()`. Do not mutate one clock or client across `test` blocks.
   - Workflow and config-file tests assert semantics: branch, permission, secret source, whether a deploy runs. Do not lock indentation or whole-file line equality. Do not add a YAML parser for tests.

6. **Mock Only External IO Boundaries**
   - Mock ONLY third-party APIs, the clock passed into the code, and random entropy.
   - Do NOT mock internal services, validation layers, or local/in-memory databases (use real SQLite/D1 local bindings for integration tests).
   - NEVER mock the unit under test.

## Execution Workflow

1. **Identify the Contract:** List the input, expected state transition, and edge cases (empty, invalid, unauthorized, boundary values) BEFORE reading implementation details.
2. **Structure with AAA:** Separate `// Arrange`, `// Act`, and `// Assert` blocks with blank lines.
3. **Invariance Check:** Before finalizing, verify: *"If I edit a sentence in `text.ts`, change a configured price, or split an internal helper, will this test still pass?"* A test may fail when a calculator oracle or a deploy limit changes. If a wording or price edit would fail it, compare against the same constant instead of a second copy.
