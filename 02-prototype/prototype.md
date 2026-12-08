# Prototype · Juno

_Module 2 · Prototype the Idea Worth Building_

### Prompt used
Build a low-fidelity internal PM screen called “Juno Evidence Brief.”

A product manager selects up to five fictional customer-feedback notes. Juno creates an evidence-backed brief with customer problem, persona, repeated signals, source references, confidence, missing information, possible duplicate requests, and a recommended next action.

Do not invent customer facts. Clearly label assumptions and low-confidence results. The PM can accept, edit, or reject each section. Use synthetic data only.

## Prototype link

[Juno Evidence Brief demo](demo/index.html). Download or clone the repo and open `02-prototype/demo/index.html` in a browser.

## What it demonstrates

I wanted to see if a PM could look at a brief, tell which findings were backed by the notes, and pick a useful question to investigate. I built one screen so the original notes and the draft sit side by side. The PM can change the selection, accept, edit, or reject each section, and export what they approve.

## Debrief

- **What worked.** I saw two themes with all five notes selected. When I kept only FB-1041, the brief narrowed to the reason calls move between queues, cited just that note, and dropped the repeated signal. With no notes selected, it asked me to pick one.
- **What felt like a toy.** I used five made-up notes and a few fixed rules to stand in for the AI. That let me try the review flow. I still have no evidence that a model could produce the same quality of brief.
- **Next pass.** I want a peer to try it without a walkthrough. I’d ask them to point to one supported finding and one assumption, then tell me what they’d investigate. I haven’t collected that feedback yet.
