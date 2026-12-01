# Multi-agent design review (MITL)

Non-trivial design work goes through a documented review loop before
implementation. "Non-trivial" = anything that adds a dependency, changes
architecture, adds an external service, or would be painful to undo.
Small fixes don't need it — use judgment.

## The loop

```
author → ADR (status: proposed) → parallel reviewer agents → verdicts
   ↑                                                              |
   └────────── revise ADR ←─ REQUEST_CHANGES / comments ←──────────┘
                                  ↓ all required lenses approve
                    status: accepted → implement → human gate (owner merge)
```

1. **Author** writes an ADR in `docs/adr/` (context / options / decision /
   consequences), status `proposed`.
2. **Reviewers** — independent agents, each with one lens — review the ADR
   against the actual code. They get the ADR path, `docs/architecture.md`,
   and the source files their lens touches. Read-only.
3. **Verdicts** are one of `APPROVE`, `APPROVE_WITH_CHANGES`,
   `REQUEST_CHANGES`, each with severity-tagged findings.
4. **Author** revises: `REQUEST_CHANGES` or any `high` finding blocks.
   `APPROVE_WITH_CHANGES` means apply the changes, then proceed.
5. **Record** — every pass writes `docs/reviews/<adr>.review.md` with each
   reviewer's verdict, findings, and what was accepted/dismissed (with a
   reason — dismissed findings are still recorded).
6. **Human gate** — the owner reviews the record and gives final approval
   before implementation lands.

## Lenses

Pick the lenses relevant to the ADR; skip ones that obviously don't apply.

| Lens | Looks for |
|---|---|
| Staff engineer | Architectural soundness, does the design match how the code actually works, complexity vs. payoff |
| Product / game UX | Does it deliver the stated goal, interaction coherence, content/UX gaps |
| Performance & platform | Hosting constraints (GitHub Pages = static only), latency, mobile, HiDPI, bundle size |
| Security & reliability | Injection/XSS, external-dependency failure modes, secrets, input validation at boundaries |
| Simplicity (YAGNI) | The smallest version that solves the problem; over-engineering, premature generality |

## Rules

- Reviewers are independent — they don't see each other's verdicts.
- Reviewers verify claims against code, not against the ADR's own wording.
- A review that finds nothing is suspicious, not a pass — reviewers are
  expected to be adversarial and specific (file/line, not vibes).
- The author may reject a finding, but must write down why.
- Re-run only the lenses whose findings changed the design materially.

## Output format for reviewers

```
VERDICT: APPROVE | APPROVE_WITH_CHANGES | REQUEST_CHANGES
FINDINGS:
- [high|med|low] <finding> — <evidence: file:line or behavior>
- ...
SUGGESTED ADR EDITS:
- <concrete change to the doc>
```
