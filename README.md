# Event Tickets Web — agent setup (client repo)

Drop the contents of this folder at the **root of the client repository**
(`event-tickets-client`) and open it in Antigravity (or any agent that reads `AGENTS.md`).
The final project README replaces this file; use the `readme-writer` skill for that.

```text
AGENTS.md                 main instructions (source of truth)
CHANGELOG.md              change log (Keep a Changelog format)
GEMINI.md                 Antigravity entry point
CLAUDE.md                 Claude Code entry point
.agents/
  rules/                  standing rules
    00-guardrails.md  10-nextjs-structure.md  20-auth-and-routes.md
    30-ui-states-responsive.md  40-forms-and-data.md  45-testing.md
    50-git-and-commits.md  60-explainability.md  70-writing-style.md
    80-changelog.md
  skills/                 task playbooks (SKILL.md per folder)
    unslop/  explain-for-interview/  api-contract-sync/  phase-report/
    readme-writer/  changelog-entry/  ui-states-check/  private-route-reload-test/
  workflows/
    start-phase.md  finish-phase.md  sync-contract.md  pre-submit.md
    update-changelog.md  add-page.md
docs/                     specification (INDEX.md, 01–11, decisions.md)
```

## How to start

Create the two empty repos (`event-tickets-server`, `event-tickets-client`),
copy each setup folder into its repo, then tell the agent:

> Read AGENTS.md, then docs/INDEX.md and docs/09-EXECUTION-PLAN.md.
> Start Phase 0. Use the defaults in docs/decisions.md unless I say otherwise.
> Ask me only for things that block you.

Work the phases in step with the server: finish server phase N, then client phase N.

## Notes

- **No plugin is needed.** Antigravity reads rules from `.agents/rules/`, skills
  from `.agents/skills/` and workflows from `.agents/workflows/`. The `unslop`
  skill is a plain `SKILL.md` in that folder. If a workflow does not show up,
  add it in the Workflows pane of the customization panel (title and description
  are the first two lines of each file).
- Suggested rule activation in the customization panel: `00-guardrails`,
  `45-testing`, `50-git-and-commits`, `60-explainability` and `70-writing-style`
  always on, plus `80-changelog`. `10-nextjs-structure` and `40-forms-and-data` for `src/**`.
  `20-auth-and-routes` for `src/lib/**`, `src/app/dashboard/**` and `src/app/(auth)/**`.
  `30-ui-states-responsive` for `src/components/**` and `src/app/**`.
- `docs/04-API-CONTRACT.md`, `docs/01-BRIEF-AND-SCOPE.md` and
  `docs/11-SUBMISSION-CHECKLIST.md` are identical in the server setup. Keep them identical.
- The agent creates `docs/source-register.md`, `docs/learn/` and `docs/reports/` as it works.
