# Addendum 025 · Cloud GPU rendering

Effective Dec 23, 2026, 8:55 AM MT. Brandon’s direction came through Partner under house rule 23. House rules 9 and 26 replace the former choice of render host, including the line of the original opener kept in the log.

## What runs where

- Every new render uses a cloud GPU from this chat: reference frames, tests, stills, recordings, previews, the portfolio loop and both 4K finals. Use a GPU for other requested work whenever it will help, including engine work, simulation and heavy media processing. No permission question is needed for GPU use.
- Never hand rendering to Brandon’s computers or substitute a software render. The name `render:local` refers to the process running on the cloud worker. It does not mean a personal machine. A browser used to play the game is not a request to make the film on that device.
- Treat prior software runs and machine specifications as historical measurements only. The GPU entitlement is STATED. An allocation, the page’s actual renderer, performance, cost and shutdown each need their own evidence.

## Capture commands on hold

The existing `tools/lib/browser.mjs` explicitly selects SwiftShader. The default path through `tools/lib/capture.mjs` uses that launcher. The reference writer can record a software renderer without rejecting it. The separate browser used by `render:local` filters some software names, but that is not proof of hardware. These are findings from code, not a new draw.

Do not use these paths for new output until corrected and verified. First check that neither defaults nor overrides request software. A separately cleared, bounded proof must identify the cloud accelerator, require a live hardware WebGL2 context before opening the world, and confirm the same unmasked renderer in the world before capture. Stop on missing, generic, changed or software identification or a lost context. Check a returned nonblank frame against the intended view. Keep the existing context, hand, comparison and readback checks. Do not loosen the browser sandbox. A matching picture alone proves neither the device nor the path.

## Before scaling up

1. Confirm the managed job can be bounded and stopped. Name the input revision, task, representative frame or short test, timeout and expected output. Keep private files out of public storage. A GPU request alone does not prove a hardware draw.
2. Confirm the accelerator and, for the world, the WebGL2 renderer used by the page. Reject software fallback, loss of context or a missing proof. Verify the returned work, not just the exit code. Report what was sent and what came back in the next status. Distinguish a setup problem before submission from an actual GPU refusal.
3. If a GPU is refused, send Partner the exact refusal once and continue independent work. Fix a failed job before another timed proof, subject to the platform’s instructions and existing stops. Never submit a duplicate to find out what happened to an earlier job.
4. For Phase 7 measure on the frozen build. Check the 3840x2160 film-tier still, detail at actual size, comparison with the matching reference, and a short range. Give load and frame times, frame count, measured peak space, free space, and estimated hours and storage for the full job. The `budget` command measures the heavy test scene, not the frozen build. This report replaces the host question. It is not approval to start the final.

## What does not change

Addendum 019 keeps the whole playable walk first. No film render, look round, quality-clock restart, new sound generation, publication, cleanup or completion is authorized here. Keep the original picture and frame checks, the review stops, Brandon’s supplied music and retimed preview, the private soundtrack, both 4K cuts and reuse of unchanged chunks. Outstanding prompt text holds the With Prompt cut. Keep the ordinary visitor, guided replay, hosted visit and physical headset results separate.

This supersedes conflicting host, software-rendering and handoff language anywhere in the kit, including historical records, `kit/shared/PERPLEXITY-FACTS.md`, earlier openers, and the explanatory `film.note` in `config/showcase.json`. It changes no game setting, asset, test, threshold or frozen input.
