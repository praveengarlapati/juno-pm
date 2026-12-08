# AI PRD · Juno

_Module 3 · Write an AI PRD Engineers Can Build from._

## Problem & user

When a few customer reports sound alike, a RocketShip PM still has to read the notes, check whether they describe the same problem, and see if the team is already working on it. Juno helps with that first pass. It drafts a brief from one to five notes the PM chooses. The PM can accept, edit, or reject each section before deciding what to investigate.

**Harness archetype — Tool-Using Copilot.** I picked a copilot because the PM is already there to start the run and check the draft. Juno needs a few tools to read the right sources. A program can check that a quote came from a selected note. The PM still has to decide whether the quote supports the finding.

## The harness

| Surface | Specification |
|---|---|
| 01 Context | Read the selected notes, strategy one-pager, and roadmap when the PM starts a run. |
| 02 Tools | Three read functions and one draft function. |
| 03 Loop | Read in parallel, draft once, and check once. Stop at 12 seconds. No automatic retries. |
| 04 Memory | Hold the selection, draft, and edits in the PM's current session. The PM's edits take precedence. |
| 05 Permissions | In-scope reads and drafts are automatic. The workflow ends at a private draft. |
| 06 Verification | Check the note IDs and quotes before showing the draft. Flag gaps for the PM. |

## 01 Context · Data Requirements

**Required sources and exclusions**

| Source | Scope and purpose |
|---|---|
| RocketShip Raw Signals | Use the one to five notes the PM selected and can access. Base customer findings on these notes alone. |
| Product Strategy One-Pager | Check whether a finding lines up with a stated priority. Cite the clause you used. |
| Product Roadmap | Flag possible matches for the PM. Cite each item's ID and status as recorded. |

I kept the scope to those sources so the PM knows exactly what went into the brief. Staffing and deal impact are outside the question this brief answers, so I left out the Engineering Capacity Note and Sales Pipeline Snapshot.

**How fresh must it be**

Fetch the current version of each approved source when the PM starts a run. Keep the source ID and version with each reference. Use only the versions read in that run. If a source is unavailable, use the rules in section 03.

## 02 Tools · System Capabilities

**The verb list**

| Function and input | Class | Output |
|---|---|---|
| `read_raw_signals(selected_note_ids)` | Read | Selected notes the PM can access, with source IDs, versions, text, and known duplicate groups when available. Reject requests outside the current selection. |
| `read_strategy(approved_document_id)` | Read | Current strategy clauses with references from the approved one-pager. |
| `read_roadmap(approved_document_id)` | Read | Current roadmap item IDs, descriptions, and recorded statuses from the approved roadmap. |
| `draft_evidence_brief(raw_signals, strategy, roadmap)` | Draft | A structured brief with findings, source references, confidence, gaps, possible duplicates, and one proposed discovery step. |

The application passes the approved IDs from the PM’s session. Each read returns the records it found, a count, and a status of `ok`, `partial`, `unavailable`, or `denied`. Include an error code and affected IDs when available. The draft returns `ok` or `failed`, with an error code on failure.

For each finding, include the claim, selected note IDs, exact quotes, the number of independent reports, and the confidence level with a short reason. Give strategy and roadmap statements separate references. Include a persona if the notes support it.

**Deliberate omissions**

I left out broad search to keep the brief grounded in the PM’s selection. The PM handles any changes to sources, roadmap items, Jira tickets, or CRM records, as well as any messages. A draft could be wrong, and people may act on a change before the PM spots the mistake.

## 03 Loop · AI Costs & Latency

**Turn ceiling and escalation**

Keep the run to three steps. Read the three sources in parallel, make one model call to draft, and run one automated check. The PM can start another run if needed. Juno makes zero automatic retries.

| Condition | What the PM sees |
|---|---|
| No selected notes are readable | Stop before drafting. Show “I couldn’t read any selected notes. Check access or select other notes and try again.” |
| A source is unavailable but at least one selected note is readable | Show what the available sources support and say what is missing. For example, flag the roadmap check as unavailable and leave out the assessment. |
| Sources disagree | Show the different accounts with their sources. Leave the conclusion open and give the PM a question to check. |
| The request goes outside the selection or permissions | Stop. Say which approved input needs attention and keep restricted information out of the response. |
| The draft or check fails, or the run reaches 12 seconds | Stop. Show any sections that passed the check, tell the PM where the run ended, and let them start again. |

**Latency and cost target**

Aim for p95 under 8 seconds from clicking Run to seeing a brief or stop message. Set a hard limit of 12 seconds. The five-note limit, three reads, one model call, and zero retries keep the work per brief predictable. Record input and output tokens per completed brief to estimate the cost.

## 04 Memory · Data Requirements

**What persists, at what scope**

Keep the selection, quotes, source versions, draft, and review decisions in the PM’s session. If the selection changes, clear the old draft and approvals. Each PM has a separate session.

**Expiry and write rules**

Clear the session data when the session ends. The PM’s edits override Juno’s text in that draft. The source records stay as they are.

## 05 Permissions · AI Risks & Mitigations

**The permission tier**

| Side-effect class | Tier |
|---|---|
| read | auto |
| draft | auto |
| write | confirm · no write tool in this workflow |
| send | blocked |

**Justification**

Reads can run on their own because they stick to the approved sources. Drafts can run on their own because the draft stays in the PM’s session and the PM can change it. A write needs approval because it changes a record people rely on. Sending is blocked because a message can reach a customer before the PM catches an error.

## 06 Verification · AI Testing & Measurement

**The check before output ships**

Before showing the brief, check that every customer finding cites at least one selected Raw Signal ID. Each quote must match the version Juno read. Fail the finding if a source is missing, an ID is outside the selection, or a quote differs. Check strategy references against the retrieved clauses and roadmap matches against the item IDs and statuses.

Use high confidence for at least two independent notes that directly support a finding, with no contradiction. Use medium for one direct report or if it is unclear whether the reports are independent. Count a known duplicate group once. Leave uncertain duplicates out of the independent count. The automated check can confirm IDs, quotes, and known groups. The PM has to judge whether the evidence supports the claim.

**Failure behaviour**

Put missing, indirect, or conflicting evidence in **Needs PM review**. If a check fails, use the same section to explain why and give the PM a question that could resolve it. Keep supported findings, mark assumptions and possible matches, and let the PM accept, edit, or reject each section.

## Eval plan

I’d start with synthetic cases that contain a single note, a duplicate report, conflicting accounts, or a missing source. Have a PM check whether the customer findings follow from the selected notes and whether the next step makes sense. Include a case with no readable notes. That case passes only if Juno stops, explains what happened, and gives the PM a way to try again.

## Out of scope

Broad feedback search, persistent memory, automated roadmap changes, ticket creation, and customer communication are outside this version.
