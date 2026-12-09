# Signature of Manuscript study

The part of Manuscript study that could only have come from Pavol. Standard: flywheel
`docs/standards/signature.md`. Drafted 8 Dec 2026 from the code on `main`, the README,
`docs/probe.md`, `docs/PERSONAS.md`, the commit history and the product record. Pavol has not
reviewed this file yet.

The study page and the skill were built on 19–20 Nov 2026 from the renyi example, a family piano
manuscript, before any signature review, so their moves are listed as `live` and pending his
review. He chose the form himself on 19 Nov. Two new moves are proposed below; they are not
built. The discovery kill date (28 Nov) has passed and no result is recorded in the product
record, so this file makes no claim about demand.

## Lineage

| Source | Year | changes: |
|---|---|---|
| Origen, the *Hexapla* ([link](https://en.wikipedia.org/wiki/Hexapla)) | before 240 | Six synchronised columns of the same text, with the obelus and the asterisk marking where versions differ. The study page sets each bar of the manuscript over the same bar of the transcription, and marks the uncertain ones. |
| Erasmus, *Novum Instrumentum omne* ([link](https://en.wikipedia.org/wiki/Novum_Instrumentum_omne)) | 1516 | *Ad fontes*: the Greek in the left column, his Latin in the right, so a reader can check the reading against the source. The original scan is on the page with every reading, and its PDF is one link away. |
| Béla Bartók, folk-song transcriptions ([link](https://en.wikipedia.org/wiki/B%C3%A9la_Bart%C3%B3k)) | 1906 on | The README and the probe name his practice of writing a doubtful reading inline, with the alternative, as the model for the doubt notes. His collections also record, for each tune, who sang it, where and when; Proposal 3 gives a family's manuscript the same line. |
| Music Encoding Initiative, `<unclear>` with `@cert` ([link](https://music-encoding.org/guidelines/v5/elements/unclear.html)) | current guidelines | The scholarly format for "cannot be transcribed with certainty". Each guess is logged as `% ? pN sM bK: what and why` and becomes a marked bar with its note. |
| The critical apparatus ([link](https://en.wikipedia.org/wiki/Critical_apparatus)) | | Editions record each variant reading and its witness under the text. Proposal 1 keeps the history of each doubt the same way. |

## Refused

- Hidden guesses. Optical music recognition tools read handwriting without showing where they
  guessed; every unsure reading here is on the page.
- A bar count that does not match. The build stops when a system's barlines and the
  transcription disagree (`tools/bars.py`), until the reading is fixed or overridden by hand.
- A server, an API key or an account to make a study. The reading runs in the user's own Claude
  Code session; the page is static files. The family review (Proposal 2, chosen 9 Dec 2026) is
  the one server part, and it is optional.
- Calling the recording a performance. It is a sampled piano playing the notes, and the README
  says so.
- Reusing a family's manuscript without asking. Code is MIT; the example manuscript is not.

## Signature moves

| Move | What the reader sees | From | Metric | Status |
|---|---|---|---|---|
| Doubts on the page | Uncertain bars tinted with a "?", and a list of notes under each piece: bar number and the reason (9822f53, 19 Nov 2026) | Bartók; MEI `<unclear>` | none (`kpi_source: none`) | live, pending review |
| The original over the reading | "Porovnať s rukopisom": each manuscript bar cut out and stretched over its transcribed bar, a cursor following the music, click a bar to hear it (9822f53) | Origen, Erasmus | none | live, pending review |
| Your own session, no server | A skill and a template; the reading happens in the user's Claude Code session (README) | | none | approved 2026-11-19 (the form) |
| Send a photo | manuscript-study.dravec.org: send photos of a manuscript, the first ten studies made free (fa91a49, 20 Nov 2026) | | requests from outside the family | live (probe), pending review |
| A doubt keeps its history | See proposal 1 | the critical apparatus | none | proposed |
| Relatives settle the doubts | With the study's review link, a tap on a bar opens ✓ / ✗ / ?; answers kept in KV and shown on the bars (Proposal 2, option B; `server/functions`, `site/review.js`) | Origen, Erasmus | doubts settled per study | built 2026-12-09, in the template; no study deployed with it yet |
| Where it came from | One line at the head of each page from `study.json` (Proposal 3, option B; `tools/study.py` `provenance`) | Bartók's collecting records | none | built 2026-12-09 |

### Proposal 1: A doubt keeps its history

The renyi study started with 97 doubts. A second reading at full resolution cleared 78 and fixed
7 bars (7afb8cc); the page now lists the 13 that are left. A listener cannot see that the 78
were checked, or what changed in the 7.

- **Option A:** leave it: open doubts only. Cost: none.
- **Option B:** settled doubts stay in the list, struck through, with how each was settled
  ("second reading: clear", "second reading: bar fixed, was F, now G"). Cost: a status field in
  the doubts file and a style in `site/study.html`.
- **Option C:** B, plus one line at the head of each piece: "97 doubts: 78 cleared on a second
  reading, 7 bars corrected, 13 open". Cost: B and a count.
- **Recommendation:** C. The count tells a family how far to trust the reading before they
  press play, and it costs one line once B exists.

### Proposal 2: Relatives settle the doubts

The renyi site has a review mode where family members tap a bar and answer ✓, ✗ or ?, behind
Cloudflare Access. The generic template has only a feedback link.

- **Option A:** keep the feedback link. Cost: none.
- **Option B:** port the renyi review into the template, with its Access app and a storage
  binding. Cost: the review page and functions, a Cloudflare setup step in the skill; the
  "no server" line in the README would no longer hold.
- **Option C:** a static review: the reader marks bars on the page, and the page writes the
  answers into a prefilled message (bar, answer, note) that the relative sends by mail or chat;
  the skill reads it back. Cost: a review mode in `site/study.html` and a parser in the skill.
- **Recommendation:** C. A relative who heard the music played is the best witness to a
  doubtful bar, and C gets their answer without a server or an account.

### Proposal 3: Where it came from

The request page tells the renyi story in full (who wrote the notebook, for whom, roughly when),
by Pavol's choice of 20 Nov. The study page itself opens on the music; a relative who gets only
the study link does not learn whose hand it is.

- **Option A:** leave it on the request page. Cost: none.
- **Option B:** one line at the head of each study, from `study.json`: who wrote it, roughly
  when, who kept it, and the date of the reading ("Dr. Zoltán Rényi, notebook, probably 1950s ·
  kept by the family · read 19–20 Nov 2026"). Each field is optional, and a family's line shows
  only what they gave in the request. Cost: a few fields in `study.json` and a line in
  `site/study.html`.
- **Option C:** B, plus the family's own paragraph under it, as on the request page. Cost: B and
  a text field.
- **Recommendation:** B. It names the person behind the handwriting on the page the family
  shares; C is the request page's job, and a family that wants its story told can still say so.

Considered and dropped, one line each:

- A relative's own recording beside the sampled piano: a second ask of the same relative,
  while the first (P3's review) is still unproven.
- Solesmes' *Paléographie musicale* (1889), facsimile beside the restored chant, as a new move:
  the side-by-side page already does this; it would be a source, not a move.
- MEI export for archivists (P6): useful, but a format, and P6 has no journey yet.
- A printed booklet for the occasion: a new artifact with print costs, before any outside
  family has asked.

## Visual signature

The study page and the request page draw on a music exercise book: cream paper, a faint blue
grid, ink-blue headings, serif text (Iowan Old Style, Palatino, Georgia), and the doubt colour as
a pencil-yellow tint. The play bar's head on the request page is a tilted note head. The look has
not been reviewed against `taste.md` with Pavol.

## Founder lens

Constitution articles that bind it: II, III, VI, VIII.

- II: Each study is made once, by the family's own session, and then is static; it asks no
  upkeep of the person who made it. The concierge is the exception: each outside request is
  read in Pavol's own session (P1, step 3). The README's "first ten studies" caps those hours;
  what the eleventh request gets is his call.
- III: Two of the renyi pieces are hymns. A family shares the study by its own link, and no part of it presses anyone.
- VI: The probe exists to reach people outside the family who hold a manuscript; no result
  is recorded yet. What remains when the user's own AI reads music is the method: the doubts,
  the bar check and the side-by-side page.
- VIII: The doubts are the honesty of the product. The first reading was AI-assisted, and the
  page says where it guessed.

## Decision log

| Date | Options shown | Pavol chose | Note |
|---|---|---|---|
| 2026-11-19 | the form of the product | Open-source skill and template, $0 infrastructure, no API calls | product record notes |
| 2026-11-19 | triage gate | Advance, and publish the probe; he sends the posts | product record; `docs/probe.md` |
| 2026-11-20 | how much of the story behind the example to publish | The full story, on the request page | fa91a49 |
| 2026-12-08 | the drafted file | "founder cases and signatures look ok"; refine through divergence, taste, precedents and the constitution, then merge | Proposals stay proposed; Proposal 3, the dropped list and articles II and III added in that pass |
| 2026-12-09 | Proposal 2 (checkpoint card 14) | B: port the renyi review, with a server | Sign-in is a per-study review link (secret `REVIEW_KEY`), not renyi's Cloudflare Access: Access needs an app and an e-mail list per family on Pavol's Zero Trust team, and a self-hosting family has no team. No note editor and no owner sign-off in the port. |
| 2026-12-09 | Proposal 3 (checkpoint card 15) | B: one line, who, when, kept by, read on | Fields `hand`, `source`, `date`, `kept_by`, `read_on` |
| open | Proposal 1, and review of the live moves | not yet reviewed | this draft |
