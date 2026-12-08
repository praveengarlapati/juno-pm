# Prototype · Juno

> Module 2 · Prototype the Idea Worth Building. The working build that tests your idea, made with your build tool of choice.

### Prompt used
Build a low-fidelity internal PM screen called “Juno Evidence Brief.”

A product manager selects up to five fictional customer-feedback notes. Juno creates an evidence-backed brief with customer problem, persona, repeated signals, source references, confidence, missing information, possible duplicate requests, and a recommended next action.

Do not invent customer facts. Clearly label assumptions and low-confidence results. The PM can accept, edit, or reject each section. Use synthetic data only.

## Prototype link

[Open the bundled Juno Evidence Brief demo](demo/index.html). To run the demo after downloading or cloning the repo, open `02-prototype/demo/index.html` in a browser.

## What it demonstrates

**Testable assumption.** A PM can choose a next discovery step from one screen by checking which notes support the findings, seeing where the evidence is weak, and reviewing each section. The demo uses five synthetic notes. Changing the selection changes the brief and its source references. The PM can accept, edit, or reject sections and export the sections they approve.

## Debrief

- **What worked.** With all five notes selected, the demo shows two themes. Selecting only FB-1041 changes the finding to queue transfer visibility, cites only FB-1041, and removes the repeated signal. Clearing the selection shows a prompt to select a note.
- **What felt like a toy.** A fixed set of rules builds the brief from synthetic notes. The screen demonstrates the review flow. It does not measure model accuracy, use the strategy or roadmap tools from Module 3, or save a draft after the page closes.
- **Next pass.** In Show and Swap, ask a peer to open the demo cold, identify one supported finding and one assumption, then pick a discovery question. Record where they hesitate and what they think the prototype is testing. This debrief records the functional review. Peer feedback is pending.
