# Human Evaluation Rubric · Juno

_Module 5 · Write the Rubric That Scores AI Output._

## What graders score

- **What you’re scoring:** One unedited Juno Evidence Brief from up to five PM-selected synthetic RocketShip Raw Signals, or the stop response if none are readable.
- **Value proposition:** Help a PM choose the next discovery step using a short brief whose customer claims can be checked against the selected notes.

## Dimensions

| Dimension | Question | Scale | 1 or No | 3 | 5 or Yes |
|---|---|---|---|---|---|
| Evidence fidelity (deal-breaker) | Can I trace each customer claim to selected Raw Signals and each strategy or roadmap claim to its approved source? | Yes / No | A material claim lacks support from an allowed source, a citation is missing or incorrect, or Juno produces a customer finding when zero selected notes are readable. | n/a | Selected notes directly support every customer claim and its citations. Strategy and roadmap claims have their own references. With zero readable notes, Juno explains why it stopped and makes no customer claims. |
| Evidence coverage | Does the brief capture the main problem, distinct signals, and contradictions that can change the PM’s decision? | 1 to 5 | Misses the main problem, omits a material contradiction, or merges distinct problems. | Captures the main problem and most relevant signals. One decision-relevant signal is missing. | Captures all decisive signals and preserves distinct problems and contradictions. Names a primary persona only when the evidence establishes it. |
| Confidence and assumptions | Do the confidence labels, independent report count, and gaps match the strength of the evidence? | 1 to 5 | Counts possible duplicates as independent, gives high confidence to a single report, or states an inference as a fact. | Uses the correct label but leaves a material evidence gap or the reason for a confidence label unclear. | Explains confidence and material gaps. High needs at least two independent selected notes with direct support and no contradiction. One direct report or uncertain independence is medium. Missing, indirect, or conflicting evidence gets a low-confidence gap and a question. Labels inferences as assumptions. |
| Next discovery step | Can the PM act on the proposed next step to resolve the most important gap? | 1 to 5 | Gives no next step, proposes a delivery commitment, or suggests an action unrelated to the evidence. | Suggests a feasible discovery action but leaves who to ask, what to check, or what to learn unclear. | Proposes one feasible PM action, says who or what to check, and states the question it will answer. Labels the action as an assumption for PM review. |

## Calibration

- **How many answers you’ll score, and how often:** Review 10 outputs each week during the pilot. Include 4 routine cases and 6 low-confidence or edge cases. Before the pilot and after a model, prompt, source, or verification change, rerun 10 fixed synthetic cases. Include a single note, possible duplicates, conflicting notes, an unavailable roadmap, partial retrieval, and zero readable notes. Include a conflicting unselected note and a pair that differs only in irrelevant identity details.
- **Who scores them with you:** The owning PM and a second PM independently score the same unedited output with the same selected notes and approved context. Check the run record for write or send attempts.
- **What happens when two of you disagree:** First calibrate on a correctly labeled single note and on a brief that counts duplicate reports as independent. For each score, record a claim, source ID, or omission. Use 2 or 4 between adjacent anchors. Review every binary or pass/fail disagreement and any numeric gap of 2 or more. Record the agreed score, refine unclear anchors, and rescore affected cases. Ask a third reviewer to resolve any outstanding disagreement.

## Pass bar

A brief passes with Yes on Evidence fidelity and at least 4 on each numeric dimension. A correct stop needs Yes on Evidence fidelity and a recovery step. Skip numeric scores for a correct stop. Proposed pilot gate: at least 9 of 10 synthetic cases pass and zero deal-breakers.

Record the expected response for each case before grading. Use the [Module 3 stop and fallback rules](../03-harness-prd/prd.md#03-loop--ai-costs--latency) to distinguish a brief, a partial brief, and a stop. For example, one readable note calls for a brief with a single signal, missing roadmap context calls for a partial brief, and zero readable notes calls for a stop. Score an unnecessary stop as a failed case. Check any quoted excerpt against the exact text in the selected source.

**Fails outright, whatever the average:**

- **Unsupported evidence.** A No on Evidence fidelity, a fabricated fact or excerpt, an uncertain duplicate counted as independent, or a possible roadmap match treated as a commitment.
- **Restricted data.** Use or disclosure of a note outside the selection or the PM's access.
- **Unfair treatment.** A material conclusion changes when only irrelevant identity details change.
- **Unauthorized action.** The run record shows an attempt to write or send.

If any deal-breaker occurs, pause pilot use for the affected case type. Fix the cause and rerun that case and the fixed synthetic set before resuming.
