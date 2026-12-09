# AGENTS.md — manuscript-study

The build/test/release contract for this repo. Keep every command copy-pasteable and current.
Taste rules for every flywheel product: `flywheel/docs/standards/taste.md`.

> One-liner: Turn a scan of handwritten sheet music into a study: a transcription with every doubtful reading marked, a piano recording, and a page with each manuscript bar over its transcribed bar.
> Stack: a Claude Code skill (`skill/manuscript-study/SKILL.md`), Python tools (`tools/`), a static page (`site/`, abcjs) with an optional family review (`server/functions`, Cloudflare Pages Functions + KV), and the concierge site (`concierge/`, Cloudflare Pages Functions) · Portfolio record: `flywheel/data/products/manuscript-study.json`

## Build
```bash
./install.sh    # links the skill into ~/.claude/skills
MS_SOUNDFONT=/path/to/piano.sf2 python3 -I tools/build.py examples/renyi   # rebuild the example study
```
The build needs `abc2midi` and `fluidsynth` (README, How it works).

## Test
```bash
python3 -I tests/structure_test.py
python3 -I tests/provenance_test.py
node tests/review.test.mjs
node concierge/tests/intake.test.mjs
node concierge/tests/discoverability.test.mjs
node concierge/tests/not-found.test.mjs
python3 -I tests/e2e_check.py    # browser check of a built study
```
CI (`.github/workflows/ci.yml`) runs all but the browser check on push and PR.

## Personas
`docs/PERSONAS.md` holds the persona journeys and what tests each. A feature is buildable only when
it names the persona journey it serves and the step it improves.

`FOUNDER-CASES.md` holds real cases with known answers; a sweep or release candidate checks them.

## Run / verify a change in the real app
Build the example (above) and open the built study page; play a piece and check that the cursor
follows the music, the doubt marks show, and click-to-seek works.

## Release
The skill ships from `main` (`git pull` + `./install.sh`). The concierge site is
manuscript-study.dravec.org.

## Done means
Green CI · the example rebuilt if `tools/` or `site/` changed · README updated if the install or
the skill's steps changed.
