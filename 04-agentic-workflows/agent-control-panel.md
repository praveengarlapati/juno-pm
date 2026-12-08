# Agent Control Panel · Juno

_Module 4 · Decide When an Agent Acts on Its Own._

## What Juno Is Doing

I chose Level 2, Semi-Autonomous, for insight synthesis. The PM picks up to five RocketShip Raw Signals and starts the run. Juno does the reading and drafting in one bounded ReAct cycle, then hands the brief back to the PM.

The mistake I’m most concerned about is counting two copies of the same report as two customer signals. That can make a weak finding look stronger than it is. The source and access rules come from the [PRD](../03-harness-prd/prd.md).

## Four Levers

**Stop Conditions** (Loop):

Three steps per run. Read the approved sources in parallel, draft with one model call, and check the draft once. Stop at 12 seconds, with zero automatic retries. Stop sooner if the request goes outside the PM’s access or selection, no selected note can be read, or the draft or check fails. If some sources are missing, use what is readable and name the gap.

**Structured Tool Outputs** (Tools):

- **Read.** Return `ok`, `partial`, `unavailable`, or `denied`, plus `record_count` and `records`. A failed read includes an error code and any affected IDs. Each record has `source_type`, `source_id`, `source_version`, and the relevant text. Include known duplicate groups for Raw Signals and the recorded status for roadmap items. A read with no Raw Signals returns `unavailable` unless access was denied.

- **Draft.** Return `ok` and the findings and gaps, or `failed` with an error code. For each finding, include the claim, note IDs, exact quotes, independent report count, and the confidence level with a reason. Give strategy and roadmap statements separate references.

- **Check.** Return `pass`, `needs_review`, or `error` and explain each flagged section. Check required fields, note IDs, and exact quotes. The PM reads the quote in context and decides whether it supports the finding.

**Confidence Thresholds** (Verification):

- **High.** At least two independent notes directly support the finding and none contradicts it. Juno can show it as a repeated signal.

- **Medium.** One note supports the finding, or the notes might describe the same report. If two notes share a duplicate group and there is no other report, show one report and medium confidence. Keep uncertain duplicates out of the independent count and flag them for the PM.

- **Low.** Evidence is missing, indirect, or contradictory, or a citation check failed. Show the gap and give the PM one question to resolve it.

**North Star** (Context):

Show the selected notes behind each finding. Use the biggest gap to suggest one thing the PM could investigate. Treat a roadmap match as something to check.

## Rules of Engagement

**Agency Permission:**

Once the PM clicks Run, Juno can read the approved sources, group notes, and draft findings. It can flag strategy alignment and possible roadmap matches. The PM makes the decision to use or share the brief. The workflow ends at a private draft.

**Access Control:**

Use the current PM’s access. Read the selected Raw Signals plus the approved Product Strategy One-Pager and Product Roadmap. Customer findings come only from the selected notes. Keep the draft in the PM’s session.

**Fallback Protocols:**

If a source is unavailable or accounts disagree, show the supported sections and explain the gap. If a citation check fails, leave that claim out and tell the PM what to check. On a timeout or processing error, show only sections that passed the check and say where the run ended. If access is denied, stop and name the approved input that needs attention.

**Checkpoints:**

The PM sets the scope by selecting the notes. Juno checks the draft before it appears. The PM accepts, edits, or rejects each section and resolves any uncertainty before using it. The PM’s edits take precedence in that session.
