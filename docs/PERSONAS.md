# PERSONAS.md — Manuscript study

Personas with concrete journeys, built by the flywheel recipe
(`flywheel/docs/standards/persona-journeys.md`). Each one is a trigger, a constraint and a
finish line. They are the script for the persona pass and the lens for feature selection: a
change names the journey and the step it improves, or it waits for a new persona with
evidence.

**Evidence.** Case one is real: Pavol and his grandfather Dr. Zoltán Rényi's notebook
(`examples/renyi`, live at renyi.dravec.org). The rest comes from the persona page of
2026-11-20 (me.dravec.org/manuscript-persona.html), built from 64 posts in the demand digest
(me.dravec.org/manuscript-demand.html), the probe in `docs/probe.md` and the portfolio record
(`flywheel/data/products/manuscript-study.json`, stage discovery). The digest found that
families post phone photos and that none of them use Claude Code. No request from outside
the family is recorded in this repo or the record yet, so P1 is still a hypothesis under
test, and P4 to P6 are secondary personas from the digest with no journey this repo can
serve end to end.

**Automation.** CI runs `tests/structure_test.py` (bar counts against the transcription) and
the concierge tests (`concierge/tests/intake.test.mjs`, `discoverability.test.mjs`).
`tests/e2e_check.py` checks a built study in Chrome at iPhone 13 size (lines aligned, cursor
follows audio, click seeks, no horizontal overflow); it needs a served build and is run by
hand. Transcription happens in a Claude Code session and is manual by nature.

---

## P1 · The grandchild who keeps the box (anchor)

Holds a parent's or grandparent's handwritten music after a death, a move or a clear-out.
Reads little or no music, owns a phone, not notation software.

- **Trigger:** an occasion with a date: a funeral, an anniversary, an 80th birthday.
- **Constraint:** cannot read or play it; scanner apps fail on handwriting; afraid "the AI
  will invent notes" and of private papers going public.
- **Journey (partial — concierge intake tested; the rest manual, per request):**
  1. Finds Pavol's post; opens manuscript-study.dravec.org on the phone.
  2. Photographs six pages, adds an email and the occasion ("grandmother's 80th birthday,
     14 June"), sends.
  3. Pavol and Claude make the study (skill + `tools/build.py`); delivered within 7 days.
  4. Opens the link, presses play: each original bar sits over its transcribed bar, the
     cursor moves across both, doubtful bars are yellow with the reason.
  5. Sends the one link round the family before the occasion.
- **Done:** the family hears it at the gathering from one link, and someone who reads music
  says the notes are what was written.
- **Watch for:** the intake takes up to 12 pages as JPEG, PNG, WebP, HEIC or PDF, so a
  longer notebook needs a second request; the occasion field is optional and free text;
  nothing is published without consent; days to delivery (target ≤ 7, `docs/probe.md`).

## P2 · Pavol, case one — building a study himself with the skill

A Claude Code user with a scan of the family notebook, six pages of two-staff piano music.

- **Trigger:** the manuscript in hand and a session open.
- **Constraint:** $0 and no API key; every guess must be visible.
- **Journey (partial — `tests/structure_test.py` in CI, `tests/e2e_check.py` by hand):**
  1. `./install.sh` links the skill.
  2. "make a manuscript study of this PDF" → ABC per system, every unsure reading logged as a
     `% ?` note (97 on the first pass of renyi).
  3. `MS_SOUNDFONT=… python3 -I tools/build.py examples/renyi` → MP3 and FLAC, the bar
     check; a system whose bar count does not match stops the build.
  4. Open the built study; play a piece; click a bar to seek.
- **Done:** a static study folder that plays on a phone and that he can host anywhere.
- **Watch for:** the bar check must stop the build on a dropped bar, not warn; the build
  needs `abc2midi`, `fluidsynth` and a piano soundfont the repo does not ship.

## P3 · The relative who reads music — checking the marked bars

A cousin or aunt who plays. Gets the link from P1 and is asked "are these notes right?"

- **Trigger:** a family message with the study link.
- **Constraint:** on a phone; minutes, not an evening.
- **Journey (manual — on renyi.dravec.org only):**
  1. Opens the comparison page, taps a yellow bar.
  2. Reads the doubt note, compares the original bar above.
  3. Answers ✓ correct, ✗ wrong with the note editor, or ? not sure.
- **Done:** every yellow bar has an answer with who gave it, and the transcription is
  rebuilt with the corrections.
- **Watch for:** this is the probe's riskiest step: nothing in the demand posts shows that
  families check notes rather than only listen. The tap-to-review sheet lives in the renyi
  repo; the template here (`site/study.html`) only shows the doubts and a feedback link, so a
  new family's study cannot do step 3 yet.

## P4 · Choir or church musician (secondary, not served)

A drawer of hand-copied parts; wants to hear the alto line before Sunday.

- **Trigger:** a rehearsal date.
- **Constraint:** needs separate voice parts, not one piano line.
- **Journey:** none yet. The README limits the tool to two-staff piano music; a choir part
  needs the conventions and staff pairing extended. This persona is the evidence line for
  that work, not a journey to test.

## P5 · The volunteer expert (secondary)

Answers "can anyone read this?" on forums, one image at a time, with no record.

- **Trigger:** a forum question with a photo.
- **Constraint:** wants the help to count and be credited.
- **Journey:** would use P3's review sheet with "checked by". Not testable in this repo until
  the review sheet moves into the template.

## P6 · Researcher or archivist (secondary)

Wants marked uncertainty and a record of who checked what, across many manuscripts. Has
Transkribus for text and nothing for music.

- **Trigger:** a collection to catalogue.
- **Constraint:** scale and provenance; MEI `<unclear>` is the format they know.
- **Journey:** none yet. One study per session does not reach their scale; export to MEI is
  not built.

---

## Journey ↔ automation map

| Persona | Journey | Where it runs |
|---------|---------|---------------|
| P1 keeper of the box | photos → study → share | `concierge/tests/intake.test.mjs`; delivery manual |
| P2 skill user | install → transcribe → build → play | `tests/structure_test.py` (CI), `tests/e2e_check.py` (by hand) |
| P3 music-reading relative | tap doubt → ✓ ✗ ? | manual, renyi.dravec.org only |
| P4–P6 | secondary | no journey; gaps below |

## Gaps

- No outside request recorded; P1 is the probe's open question (`docs/probe.md`).
- The review sheet (P3, P5) is not in the template.
- `tests/e2e_check.py` writes its shots to `/tmp`, so a study's look is not kept in the repo.
- Non-piano layouts (P4) and MEI export (P6) are not built.
