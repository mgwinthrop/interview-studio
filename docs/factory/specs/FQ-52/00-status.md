item: FQ-52
scope: delivery numbers across sessions on the History page, filterable by interviewer, with no scores, targets or AI commentary
kind: user-facing
gate_1_product: approved 2026-11-25
gate_2_architecture: approved 2026-11-25
gate_3_design: approved 2026-11-27
gate_4_slices: approved 2026-11-27
slices_completed: 1 / 6 (S0 #180 merged in PR #185)
decisions:
  - "Gate 1 D1 (owner, 2026-11-25): four numbers - pace, typical gap before answering, longest pause, typical answer length. Filler counts appear only when REPORT_FILLER_COUNTS is on, as in reports."
  - "Gate 1 D2 (owner, 2026-11-25): one point per session, using that session's median."
  - "Gate 1 D3 (owner, 2026-11-25): the view opens on all interviewers, with a filter to narrow to one."
  - "Gate 2 Q1 (owner, 2026-11-25): option B - each session's point is the median of its per-answer figures, for all four numbers"
  - "Gate 2 Q2 (owner, 2026-11-25): source the trend from each report's stored delivery.summary, not a recomputation from turns"
  - "Gate 1 success measure reworded (owner, 2026-11-25) to match Q1 and the mock's unmeasurable pace"
  - "Gate 3 (owner, 2026-11-27): the trend is its own /progress page, linked from a one-line summary on the Dashboard (the Usage pattern); gate 1 wording amended"
  - "Gate 3 (owner, 2026-11-27): fillers are shown per 100 words spoken (report fillerCount / totalWords), not as a session total"
  - "Gate 3 (owner, 2026-11-27): even-count medians use stored unrounded values, with an explanatory line under the cards"
  - "Gate 4 (owner, 2026-11-27): four slices approved; issues #180 (S0, ready-to-implement), #181 (S1), #182 (S2), #183 (S3) created as sub-issues of #52; #52 moved from ready-to-spec to wait-to-implement"
  - "S1 split (owner, 2026-11-28): S1 became S1a (#187, pure calculations, not load-bearing, ready-to-implement) and S1b (#181, the load-bearing persistence read, waits on #187). StoredDeliverySummary moves to types.ts. See 04-slices.md"
  - "S2 split (owner, 2026-12-04): S2 became S2a (#190, pure card, filter and sparkline logic plus the formatter move, depends only on S0, ready-to-implement) and S2b (#182, components, page and e2e, waits on #181 and #190). See 04-slices.md"
open_questions: []
