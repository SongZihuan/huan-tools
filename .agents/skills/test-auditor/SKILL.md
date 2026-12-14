---
name: test-auditor
description: Audits existing test suites for brittle change-detector tests, over-mocking, snapshot abuse, and duplicated copy or config. Use when asked to review or audit tests. A review returns a diagnosis only. Edit tests only when the user explicitly asks to clean up or fix them, and then follow AGENTS.md「测试原则」.
---

# Test Suite Fragility Auditor

Audit existing tests for change-detectors that fail during harmless refactoring, copy edits, or config edits, and for tautological tests that pass without catching real bugs.

`AGENTS.md` wins when this skill disagrees with it. A review or audit delivers the diagnosis table and stops. Apply edits only after the user asks to clean up or fix fragile tests. Then remove locks that fail on unrelated edits. Keep assertions that should fail: status codes, error codes, where a price comes from, permissions, and deploy behavior.

## Audit Checklist (Inspect in This Order)

1. **Mock Inspection (First Priority)**
   - Flag any test that mocks the module under test or mocks internal sibling modules just to assert call counts (`toHaveBeenCalledTimes`).
   - Flag tests where the expected value simply mirrors a mocked return value (tautological tests -> recommend deletion).

2. **Fragile Assertion Detection**
   - **Snapshot / Full-Body Lock:** Flag `toMatchSnapshot()` or `toEqual()` asserting 5+ fields on API responses or DB records. The fix is to assert the fields governed by that scenario.
   - **Copywriting Coupling:** Flag a sentence typed again in the test, or a regex on a wording fragment. Comparing to the same `text.ts` constant or `fill(template)` is not a finding. Errors from this service should assert status and `code`. An upstream message passed through may equal the sentence the test supplied.
   - **Config Hardcoding:** Flag a second copy of a price, limit, or title. Reading the injected config or the exported constant is not a finding. Calculator oracles and deploy rate-limit contracts may keep their numbers.
   - **Titles:** Flag a title that does not state the status, code, field, or comparison ("matches expected", "picks the copy", "passes arguments through"). One test should assert one result.
   - **Workflow text:** Flag indentation locks and whole-file line equality. Semantic checks (branch, permission, secret source, whether a deploy runs) stay.

3. **Execution & Flakiness Risks**
   - Flag `new Date()` / `Date.now()`, and a clock or client mutated across `test` blocks.

## Output

Print this diagnosis table. Stop after the table unless the user asked to clean up or fix the tests.

| Test Case | Fragility Pattern | Risk (What harmless change breaks it?) | Action (Refactor / Delete) |
| :--- | :--- | :--- | :--- |

When the user did ask to clean up or fix:

- **Delete** tests that only test mock wiring or library internals.
- **Refactor** behavioral tests onto the public contract. Do not loosen status codes, error codes, price source, permissions, or deploy behavior.
- Run the affected tests. Say which contracts would still fail if that behavior changed.
