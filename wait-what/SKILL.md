---
name: wait-what
description: "Stop. That last message did not land: re-pitch it. Use only when the user invokes this skill by name (/wait-what or $wait-what); never load it on your own."
disable-model-invocation: true
---

<!-- Adapted from Matt Pocock's skills (MIT): https://github.com/mattpocock/skills/blob/main/skills/productivity/wait-what/SKILL.md. Licence: ./LICENSE -->

Wait, I don't understand where you've got to here. Re-pitch that: give me a
little bit of context (what we were trying to do, what you just found or
decided, and what happens next), and keep the reply in the language we are
using. Write the way ASD-STE100 Simplified Technical English asks, in whatever
language: short sentences, one idea per sentence, active voice, no idioms.
If the project has a glossary (`GLOSSARY.md`, `docs/glossary.md` or similar),
use its terms; when the reply is not in English, give the English term beside
the translated one the first time it appears.
