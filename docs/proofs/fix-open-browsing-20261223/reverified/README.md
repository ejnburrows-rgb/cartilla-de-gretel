# Demo navigation and student gates

Application source: 39b36f85ee03f39ecf5cb11cb18ed4282d0fecda, based on main cc792b8116eaf790aea849e8b7f25b0ced28a0fb. Assertion runner: a41b5e81aeda9cb9bd536912b8c0eac9617c3c4e. The two commits have identical application code.

TypeScript passed. 112 tests in 13 targeted suites passed. All 14 assertions-backed Chromium scenarios passed on actual local Workbook and Flip Chart routes at 390x844 and 1366x768 across both CRM settings. Signed-in learners used synthetic sessions and mocked backend responses.

Signed-in students could not turn the unfinished first page or open locked Lesson 21. The rejected link preserved session and bookmarks. Unsigned visitors could turn unfinished pages. Lesson 21 work persisted on return and reload. Finishing unfinished Lessons 21 and 24 gave zero completion credit. The default setting also covered the explicit synthetic Demo profile and teacher presentation routes. Recovered instruction audio stayed disabled.

- [Previous failing behavior](../before-signed-in-default-l1-390.png)
- [Signed-in page gate](after-signed-in-default-l1-390.png)
- [Demo page navigation and saved work](after-demo-visitor-l21-390.webm)
- [Default setting results](replay-after-default.json)
- [Alternate setting results](replay-after-gated.json)

This run used local Vite worker servers. Production, actual backend sign-in and physical devices remain unverified. GitHub's previous build attempt shows failure with no recorded steps. This evidence does not replace independent review or production clearance.
