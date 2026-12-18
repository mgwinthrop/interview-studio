# FQ-270 - Gate 1: product

## The problem

The factory works while the owner is away. When the owner comes back, often on a phone
between meetings, they want to know four things: is anything waiting on me, is work
moving, did the last runs go well, and is anything stuck.

Today the only way to find out is to open a Claude session and ask for the factory's
status, or to click through issue labels, pull requests and run records by hand. Both take
minutes, cost usage, and are awkward on a phone. So the owner checks less often than they
should, and the one thing that limits the factory (pull requests waiting for the owner's
review) waits longer than it needs to.

There is also no view of how things are trending: whether more runs are being stopped by
environment problems this week, or whether changes are taking longer to get from claimed
to merged. Each run writes a record that could answer this, but nothing adds them up.

## What success looks like

1. **"What needs me?" answered in seconds.** On a phone, the first screen lists every
   pull request awaiting review (with its age), every run that asked for a human, and
   every item waiting on an owner decision, with the review queue shown against its limit
   of 3. Measure: from opening the link to knowing what to do next takes under 10 seconds,
   with no sign-in.
2. **Every number can be checked.** Each count and each item links to the issue, pull
   request or run record behind it. Measure: on a spot check of 10 numbers against
   GitHub, none disagree once the page has refreshed.
3. **It is never silently stale.** The page says when it was last updated. If a refresh
   fails, the page says so rather than showing old numbers as current. Measure: the
   "updated" time is never more than about an hour old while refreshes are working.
4. **It shows the factory's headline measure.** User-facing changes shipped per week sits
   near the top, because the charter says that, not activity, is progress.
5. **It reveals nothing new.** Everything on the page is already public in the
   repository. Measure: a review of the page finds no cost, token, transcript, prompt or
   private text.

## Announcement

> **The factory now has a status page.** Open one link, on any device, and see what is
> waiting on you, how work is flowing, how recent runs ended, and anything that looks
> stuck. Every number links to the issue, pull request or run record behind it, and the
> page says when it was last refreshed. It is read-only: it cannot start, approve or merge
> anything. Cost and usage live in the separate telemetry dashboard, which the page links
> to.

## Screens

One page, designed for a phone first and readable on a laptop. The mockup is
`mockups/status.html`, with illustrative numbers. Sections, top to bottom:

1. **Header:** last updated time, or a clear "refresh failed" banner.
2. **Waiting on you:** review queue against its limit of 3, then the list of items.
3. **Headline:** user-facing changes shipped per week, last few weeks.
4. **Flow:** how many items sit in each queue state, and the oldest in each.
5. **Run outcomes:** how recent runs ended, by stage, including environment failures.
6. **Stuck:** work that was claimed but has not reached a pull request in time.
7. **Quality and guardrails:** verifier rejections, rework after review, reverts, and
   safety checks that fired.
8. **Footer:** link to the telemetry dashboard for cost and usage.

## What we are deliberately not doing

- **No actions.** No buttons to start a routine, apply a label, approve or merge. The
  owner's merge stays the only approval step, and a public page with buttons is an attack
  surface.
- **No cost, tokens or spend.** The page is public (owner decision). Spend lives in the
  telemetry dashboard. This also means the page does not answer the owner's original
  "show me spend" ask on its own; the telemetry setup (Part B of #270) does.
- **No live agent logs.** The page links to each run's record; it does not stream what an
  agent is doing right now. Live activity and API events belong in telemetry.
- **No alerts or notifications.** The page is pulled, not pushed. Alerts can come later
  if the owner finds they are missing review requests anyway.
- **No sign-in and no private view.** One public page, same for everyone.
- **No replacement for `/factory`.** The page is a read-only glance; `/factory` in a
  session stays the place to reason about what to do next.
- **No other repositories.** This repository's factory only, until the machinery is
  extracted.
- **No history beyond what run records already hold.** No new store of past states.

## Should this exist?

Yes, with a caveat worth stating. The case against: `/factory` already answers "what
needs me", and the owner is the only reader. The case for: it answers that on a phone in
seconds with no session or usage, it shows trends that `/factory` does not, and once
contributors join (#239–#244) it is the one place they can see the queue without asking.
The kill signal to watch: if the owner still opens a session to check status after a few
weeks, the page is not earning its place and should be removed rather than extended.
