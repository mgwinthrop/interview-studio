# ADR 0011: Language is data

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decided by:** owner
- **Implementation:** #261, #262

## Context

The product is English-only by construction: speech-to-text is called with `language_code: "en"`, the page declares `lang="en"`, UI strings are inline, the text-to-speech fallback is English-only and delivery metrics are tuned for English. The providers already support Spanish, Polish, French and many more. The client session screens are being rebuilt (#208), so externalising strings now avoids touching them twice.

## Decision

Org, user, interviewer and session carry a BCP 47 locale. The conversation language is separate from the UI locale. Every provider call receives the language explicitly. UI strings go through an i18n library with ICU messages; dates and numbers use `Intl`. Delivery metrics declare the languages they are calibrated for and stay neutral outside them. Reports never comment on accent, fluency or language background.

## Consequences

Only English ships in phase 0. Adding a language becomes translation and calibration work, not a refactor.

## Build now (phase 0)

Locale fields, explicit provider language, string externalisation in #208, per-language filler-word lists, a multilingual text-to-speech fallback.

## Deferred

Translations, non-English presets, right-to-left layouts, language auto-detection.
