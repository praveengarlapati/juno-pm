# Agent Control Panel · Juno

_Module 4 · Decide When an Agent Acts on Its Own._

## What Juno Is Doing

Insight synthesis (Level 2, Semi-Autonomous): Juno turns up to five RocketShip Raw Signals selected by the product manager (PM) into an evidence brief for PM review.

The PM starts a run and Juno performs one bounded ReAct cycle within the [Module 3 PRD](../03-harness-prd/prd.md). The failure to catch is **false corroboration**. If two notes describe the same underlying report, Juno could mistake them for independent evidence and give the PM an overstated finding.

## Four Levers

**Stop Conditions** (Loop):

Maximum 3 workflow steps: (1) read approved sources in parallel, (2) draft in 1 model pass, and (3) run 1 deterministic verification check. Use one bounded ReAct cycle. Abort on the first scope or permission violation, if 0 selected notes are readable, or if draft generation or verification cannot complete. Use 0 automatic retries and a 12-second hard timeout. If an approved context source is unavailable or some selected notes fail to load, continue with the available evidence and flag the gaps.

**Structured Tool Outputs** (Tools):

Read tools (Raw Signals, Product Strategy One-Pager, Product Roadmap) return status (ok, partial, unavailable, or denied), record_count, records, and an error code with any failed IDs. Each record carries source_type, source_id, source_version, and relevant text. Include known duplicate groups for Raw Signals and item status for roadmap records. A zero-record Raw Signals result has status unavailable.

Draft returns status (ok or failed), structured findings and gaps, and an error code on failure. Each finding includes claim, selected Raw Signal IDs, exact excerpts, independent report count, confidence, and reason. Strategy alignment and possible roadmap matches have their own references.

Verification returns pass, needs_review, or error, with a reason per flagged section. It checks required fields, selected source IDs, and exact excerpts against the retrieved text. The PM checks whether the cited evidence supports the claim in context.

**Confidence Thresholds** (Verification):

High applies when at least two independent selected notes directly support the finding and none contradicts it. Juno may include it as a cited repeated signal in the draft.

Medium applies when one note directly supports the finding or the supporting notes may describe the same report. Count known duplicates once and leave uncertain duplicates out of the independent count. For example, if two selected notes share a duplicate group and there is no other report, show one report and medium confidence. The PM checks uncertain independence before using the finding.

Low applies when evidence is missing, indirect, or conflicting, or a citation check fails. Keep the claim out of the findings. Show the reason and one question the PM can answer to resolve the gap.

**North Star** (Context):

Always help the PM choose the next discovery action by citing selected Raw Signals for each customer finding, and never invent customer facts or turn a possible roadmap match into a confirmed commitment.

## Rules of Engagement

**Agency Permission:**

After the PM starts a run, Juno can read approved sources, group feedback, draft findings, assess strategy alignment, and propose possible roadmap matches and a next discovery action. The PM accepts, edits, or rejects each section and decides whether to use or share the brief. Juno has no write or send tools.

**Access Control:**

Run under the current PM’s access. Read only the 1 to 5 items selected from RocketShip Raw Signals plus the approved Product Strategy One-Pager and Product Roadmap. Use selected Raw Signals as the only customer evidence, strategy for priority context, and roadmap for possible matches. Keep unselected notes, the Engineering Capacity Note, the Sales Pipeline Snapshot, Jira, CRM, and messaging out of reach. Keep draft data within the active PM session.

**Fallback Protocols:**

On a scope or permission failure, stop and tell the PM which approved input needs attention without revealing inaccessible data. If evidence is missing or sources conflict, show the supported sections and flag the gaps or conflicting accounts. If a check fails, show the failed check and ask the PM to revise the draft or select better evidence. On timeout or processing error, return only verified sections if available, explain where the run stopped, and let the PM start a new run.

**Checkpoints:**

At the start, the PM confirms scope by selecting the notes and starting the run. Juno checks evidence links before showing the draft. The PM reviews all sections before downstream use and resolves any unsupported claims, conflicts, or uncertain roadmap matches. The PM’s edits override generated text in the current session.
