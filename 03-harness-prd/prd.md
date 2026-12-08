# AI PRD · Juno

_Module 3 · Write an AI PRD Engineers Can Build from._

## Problem & user

RocketShip PMs need to decide which customer problems to investigate and what to check next. They must trace each finding to its source, judge whether reports describe the same problem, and check for related roadmap work. Juno turns one to five notes selected by the PM into an evidence brief. The PM accepts, edits, or rejects each section before using the brief.

**Harness archetype — Tool-Using Copilot.** A PM starts each run and waits for the result. Juno reads three approved sources and drafts a brief the PM can revise. A machine can verify source IDs and excerpts. The PM judges whether the evidence supports the finding and decides what to investigate next. A single model pass keeps each interactive run short. The course prototype and evaluation use synthetic data.

## The harness

| Surface | Specification |
|---|---|
| 01 Context | Read one to five selected Raw Signals and the approved strategy and roadmap documents at the start of each run. |
| 02 Tools | Three read functions and one draft function. |
| 03 Loop | Read in parallel, draft once, and verify once. Zero automatic retries. Stop after 12 seconds. |
| 04 Memory | Keep the selection, draft, and PM edits in the active session. PM edits take precedence. |
| 05 Permissions | Read and draft automatically within scope. Future writes require confirmation. Sending is blocked. |
| 06 Verification | Check source IDs and excerpts before display. Explain failed checks as gaps for PM review. |

## 01 Context · Data Requirements

**Required sources and exclusions**

| Source | Scope and purpose |
|---|---|
| RocketShip Raw Signals | Read only the one to five note IDs selected for this run, under the current PM's access. These notes are the only evidence for customer findings. |
| Product Strategy One-Pager | Use the approved document to explain whether a supported customer finding aligns with a stated priority. |
| Product Roadmap | Use the approved roadmap to flag possible matches and cite each item's recorded status. A match is a lead for the PM to check. |

Exclude unselected notes to preserve the PM's evidence boundary. Exclude the Engineering Capacity Note and Sales Pipeline Snapshot because this brief does not assess staffing or deal impact.

**How fresh must it be**

Read the current available version of each approved source at the start of every run. Keep the source ID and version with each reference. A change in a source can affect the next run. If a source is unavailable, follow the fallback rules in section 03. Never substitute an older copy or expand the search.

## 02 Tools · System Capabilities

**The verb list**

| Function and input | Class | Output |
|---|---|---|
| `read_raw_signals(selected_note_ids)` | Read | Selected notes the PM can access, with source IDs, versions, text, and known duplicate groups when available. Reject requests outside the current selection. |
| `read_strategy(approved_document_id)` | Read | Current strategy clauses with references from the approved one-pager. |
| `read_roadmap(approved_document_id)` | Read | Current roadmap item IDs, descriptions, and recorded statuses from the approved roadmap. |
| `draft_evidence_brief(raw_signals, strategy, roadmap)` | Draft | A structured brief with findings, source references, confidence, gaps, possible duplicates, and one proposed discovery step. |

The application supplies the approved source IDs from the current PM session. Each read returns a status of `ok`, `partial`, `unavailable`, or `denied`, the record count and records, and an error code and affected IDs when available. The draft returns `ok` or `failed`, with an error code on failure. Each customer finding includes the claim, selected note IDs, exact excerpts, independent report count, confidence, and the reason for that confidence. Give strategy and roadmap statements their own references. Include a persona only if the selected evidence supports it.

**Deliberate omissions**

Juno has no broad feedback search because it could add notes outside the PM's selection. It has no tools to edit sources, change the roadmap, create Jira tickets, update CRM records, or send messages. Those actions could turn a draft finding into a change that another team or customer acts on.

## 03 Loop · AI Costs & Latency

**Turn ceiling and escalation**

Use three steps per run at most. Read the three approved sources in parallel, draft in one model pass, and run one deterministic verification step. Use zero automatic retries.

| Condition | What the PM sees |
|---|---|
| No selected notes are readable | Stop before drafting. Show “I couldn’t read any selected notes. Check access or select other notes and try again.” |
| Some selected notes, strategy, or roadmap are unavailable | Show supported sections and name what is missing. Skip any dependent assessment. For example, when the roadmap is unavailable, show that the roadmap check could not run. |
| Readable sources disagree | Preserve the conflicting accounts and their references. Mark the conclusion as unresolved and ask what the PM should check. |
| The request violates scope or permissions | Stop. Identify the approved input that needs attention without exposing restricted data. |
| Drafting or verification fails, or the run reaches 12 seconds | End the run. Return only sections that already passed the automated checks, if any. Explain where the run stopped and let the PM start a new run. |

**Latency and cost target**

Target p95 under 8 seconds from the PM starting the run to the brief or stop message appearing. End every run by 12 seconds. Bound cost per brief with one model pass, at most three reads, at most five notes, and zero retries. Measure input and output tokens per completed brief during the pilot to set a cost target from observed usage.

## 04 Memory · Data Requirements

**What persists, at what scope**

Keep the selection, retrieved excerpts, source versions, draft, and PM review decisions in the active PM session. A new selection invalidates the previous draft for that selection. Session data never crosses users or teams.

**Expiry and write rules**

Session data expires when the session ends. The PM's correction takes precedence over generated text for the current draft. Juno cannot write the correction back to any source or reuse it as a fact in a later session.

## 05 Permissions · AI Risks & Mitigations

**The permission tier**

| Side-effect class | Tier |
|---|---|
| read | auto |
| draft | auto |
| write | confirm |
| send | blocked |

**Justification**

Reads run automatically within the PM's selection and access. They change no records. Drafts run automatically because they stay private to the PM session and the PM can edit or reject them. The current version exposes no write tool. Any future write requires confirmation because other teams could act on the change before someone reverses it. Sending is blocked because messages and commitments may reach customers and cannot reliably be recalled.

## 06 Verification · AI Testing & Measurement

**The check before output ships**

Run the deterministic check before displaying the brief. Each customer finding must cite at least one selected Raw Signal ID and include an exact excerpt from the version read in that run. A finding fails if any cited ID is outside the selection, the source is missing, or an excerpt does not match. Check strategy references against the retrieved clauses. Check each possible roadmap match against the retrieved item ID and its recorded status.

High confidence requires direct support from at least two independent selected notes and no contradictory evidence. One direct report or uncertain independence is medium confidence. Missing, indirect, or conflicting evidence is a gap. Count known duplicate reports once and keep uncertain duplicates out of the independent count. The check can verify records, excerpts, and counts from known duplicate groups. The PM decides whether the excerpts support the claim and resolves uncertain duplicates before accepting it.

**Failure behaviour**

If a claim fails a check, keep it out of the findings. Show a gap marked **Needs PM review** with the reason and one question that could resolve it. Keep findings that pass the checks. Label assumptions and possible matches. The PM can accept, edit, or reject each section and decides whether to use the brief for discovery.

## Eval plan

Use the [Module 5 human evaluation rubric](../05-evals/human-rubric.md) for the fixed synthetic cases, review cadence, and pass criteria. A brief passes only if evidence fidelity passes and each scored dimension is at least 4 out of 5. A correct stop must pass evidence fidelity and give the PM a recovery step.

## Out of scope

Broad feedback search, persistent memory, automated roadmap changes, ticket creation, and customer communication are outside this version.
