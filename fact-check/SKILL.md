---
name: fact-check
description: Checks factual claims before they go into data, copy or docs - compares sources, marks inferences and disputes beside the data, looks up numbers, dates, coordinates and names instead of recalling them, and copies quotations only from a text in front of it. Use when writing content that states real-world facts (history, geography, product specs, regulations, statistics), quotations, translated names, or when the user asks to check facts ("查證", "確認一下", "史實", "座標", "這個數字對嗎", "引文").
---

# Fact-checking content

Every fact in data or copy must trace to a source. If the project has a file
that records sources, decisions and banned terms (a copy rules file, a
glossary, a style guide), read it first and follow it.

## 1. Compare at least two sources

- Read the primary source first, then a second for what it leaves out.
  Fetch the pages; do not rely on memory of what they say.
- Note every point where they disagree, and which one the data follows.
- Leave out what no source supports, rather than guessing.

## 2. Label what is not stated outright

In data, add a short comment on the line itself:

- **Inferred**: the source implies it but does not say it, and which source
  the inference rests on.
- **Uncertain**: experts disagree; name the option chosen.
- **A gloss**: a later author's interpretation, not the original's words.

Copy never states an uncertain fact as certain; use hedged wording
("according to…", "he records…") for anything inferred or self-reported.

## 3. Look up numbers; do not recall them

- Search for every coordinate, date, figure, version number and limit.
  Recall is unreliable here: coordinates written from memory have been off by
  a degree of longitude.
- Prefer the specific thing over a nearby or same-named one (the ruin, not
  the modern town; the exact model, not the product line).
- Write the precision the use needs, and mark approximations as
  "Approximate:" in the comment.
- List the sources in the reply.

## 4. Check translated names and terms

- Use the form in common use for the target audience (for Traditional Chinese,
  what is common in Taiwan); check it rather than assume it.
- Where no common form exists, a self-made transliteration may be used in
  data and notes, but record it as barred from user-facing copy and tell the
  user.
- Let the user decide between two common renderings.

## 5. Quotations

Never write a quotation from memory, and never take it from someone else's
recall. Check every line against a text you have in front of you.

- **Get a machine-readable text, not a summary.** A fetch tool that
  summarises pages cannot be trusted for exact wording. Download the raw file
  (`curl` into a temporary directory outside the repo) and search it with grep. A PDF you cannot
  extract is a reason to stop, not to guess.
- **Cite the location** (edition, volume, page or section) in the data
  comment.
- **Check whose words they are**: an editor, translator or later compiler may
  have written or borrowed the passage; say whose voice it is.
- **Take a whole clause.** Cut at a clause boundary and check that pronouns
  still have something to refer to; the translation may need to supply the
  noun.
- **Check number and form against the grammar**, not a gloss (a plural stays
  plural in translation). Keep the source's spelling and diacritics as they
  are: add none, remove none.
- **Copyright**: modern translations are usually protected; paraphrase them
  in your own words, and quote only public-domain originals.
- **Delegated research**: brief the agent to copy only text it fetched, with
  the source and location, and to say when the text is bare. Treat its reply
  as leads and confirm each chosen line yourself.

## 6. Record the decisions

Update the project's record file (or propose one) with the sources followed,
what was left out and why, the inferences, the open disputes and the barred
terms. Mention in the reply what was recorded.
