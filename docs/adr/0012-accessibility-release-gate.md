# ADR 0012: WCAG 2.2 AA is a release gate

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decided by:** owner
- **Implementation:** #263, #264

## Context

Accessibility has been reviewed in code but not tested in a browser, there is no automated check, and eight follow-ups are listed in `docs/calls-and-privacy.md`. A voice-first product needs text equivalents and user control of turn-taking to be usable by deaf and hard-of-hearing users, screen-reader users and people with speech disabilities. The session core is being rebuilt now (FQ-108), which is the cheapest time to design this in. WCAG 2.2 AA also satisfies 2.1 AA, the level US accessibility rules and settlements most often cite.

## Decision

WCAG 2.2 AA is a release criterion. axe-core checks run in the e2e gate and fail closed on new violations. Screen-reader passes happen before each release. Every voice interaction has a text equivalent: live captions, typed answers and a push-to-talk mode. Timeouts can be extended. Delivery feedback never penalises disfluency.

## Consequences

New UI work carries accessibility acceptance criteria. A third-party audit and a published conformance report (VPAT) come before mid-market sales.

## Build now (phase 0)

The axe gate with an allow-list of known issues, live announcements, captions, push-to-talk, adjustable timeouts, the eight known fixes.

## Deferred

Third-party audit and the published conformance report.
