# Changelog

All notable changes to this project are documented here.

## v5.9.2

- Recognizes the Portal's `//Login.aspx` redirect after session expiry. The Credentials and Login shortcuts work on that route with the same native form and origin checks.

## v5.9.1

- Applies the 8-credit minimum and 22-credit maximum from the 9 December transition guidance for K2025 and earlier CLC cohorts.
- Names planned courses absent from the signed-in Portal and offers a separately labeled approval button when a verified subset can be registered.
- Reports exact planned-section matches on the official Semester 2 results page, including when there is no pending submission receipt.
- Rechecks the native Login control on each click so the shortcut is usable when the Portal enables Login after page load.

## v5.9.0

- Rechecked the Semester 2 catalog on 8 December. Preserved all 32 audited options for the ten required courses with published sections.
- Applies the ordinary K2022 CLC range of 10–22 credits, the 25-credit semester cap, and the live account maximum. Shows the batch and resulting credit total before approval.
- Rechecks the approved credit ceiling and registered timetable at submission. Requires the selected controls to carry the native submitted names, and skips a second approval while the same-origin lock is held.
- Verifies the destination of the native sign-in form and the authenticated registration link. Refreshes the plan when a completed native CAPTCHA transition exposes Register.
- Reconciles pending attempts using the loaded term and exact sections in **Kết quả ĐKHP**. Stores only the pending section identifiers.
- Added reproducible synthetic Edge integration coverage alongside the Node regression suite.

## v5.8.0

- Added **Register planned courses and confirm**. A deliberate click approves the displayed selection and invokes the native registration control. The script answers only its verified registration question and accepts a normal submit from the verified form.
- Rechecks the window, term, selection and credit budget at confirmation and submit. Saves the pending receipt before confirming. Unexpected controls or questions stop the assisted attempt.
- **Log in with Portal** invokes the native Login control on demand. Successful sign-in uses the authenticated dashboard's same-origin registration link. A direct return to the registration module consumes the short-lived navigation marker.
- Qualified K2022 credit and capstone guidance under the 2026 transition rules.

## v5.7.0

- Opens the official registration page after native sign-in, including sign-in that returns on a different official Portal host. A dashboard shortcut supports existing sessions.
- Keeps credential entry in the native form and Edge Password Manager. Both CAPTCHA steps, Login and final registration confirmation remain native user actions.
- Adds **Review live plan** and a keyboard-accessible shortcut to the Portal CAPTCHA. Refreshes the panel if the verified registration view replaces the CAPTCHA in place.
- Checks the visibility of the native registration button and excludes sections with unreadable published seat counts.

## v5.6.2

- Skips sections whose displayed enrollment reaches capacity, even if their selector remains enabled.
- Shares an unresolved registration receipt across numbered HCMUS hosts through Tampermonkey storage. Retains support for previously recorded site-local attempts.
- Tests both safeguards with synthetic portal data.

## v5.6.1

- Ranked the verified Semester 2 options to prefer the five-day timetable with no Saturday classes or gaps between classes. Rechecks live sections and existing registrations before applying the plan.
- Applied both the semester's 25-credit ceiling and the normal 20 counted credits under Decision 3087/QĐ-KHTN for CLC/TCTA. Honors a lower portal limit.
- Moved credential handling to the native login form and the browser password manager. **Credentials** and **Go to portal Login** focus the corresponding controls. **Delete legacy credentials** removes previously stored userscript credentials. Both CAPTCHA checkpoints and native login require student action.
- Invokes the university's exact registration button after the student approves the displayed plan. The student answers the portal's confirmation. Page reloads and retries remain manual.
- Records the pending sections when the native form submits. Reconciles the exact course, section and schedule with the current term's registered-class table and links to official results. An unresolved attempt blocks a repeat until reviewed.
- Added dependency-free regression coverage for the native confirmation, pending submission, exact receipt matching, denied storage, preview and manual selections. Run `node --test tests/userscript-regression.cjs`.

## v5.6.0

- Prepared the K2022 Semester 2 2026–2027 plan with ten outstanding offered courses, 16 credits and 32 section options. Recorded the two additional planned courses absent from the supplied offering list.
- Enforced the two published registration and adjustment windows in Vietnam time, the live academic year and semester, and the 25-credit ceiling.
- Added a deliberate **Register planned courses** action with complete timetable validation, one submission attempt and a result that can be checked against the official registered-class list. Removed background refresh and automatic submission retries.
- Updated credential management and form filling while keeping the University's sign-in, registration controls and manual CAPTCHA challenges.

## v5.5.0

- Moved all seven K2022 targets to the single K2024-and-earlier opening gate at `2026-09-04T09:00:00+07:00` after the live 25/08 portal admitted the new cohort only.
- Restored all three exact classes for each target: 21 audited class/schedule options across seven courses and 13 credits.
- Converted the former `ETC00020`, `ETC00083`, and `ETC10016` hard locks into ordered preferences with global fallback planning.
- Required a complete conflict-free plan for every remaining main target before any checkbox is clicked or the registration form is submitted.
- Added regression coverage for the single older-cohort window, all 21 options, preferred-class rejection, fallback replanning, and the mathematically unavoidable `ETC00083/25DTV_DKD1` constraint.
- Preserved manual CAPTCHA, exact DOM and credit checks, bounded retries, scoped confirmation, and the HTTPS `new-portal1` through `new-portal20` allow-list.

## v5.4.1

- Split eligibility into two explicit stages: shared class-25 targets open at `2026-08-25T09:00:00+07:00`, while class-24-and-earlier targets retain `2026-09-04T09:00:00+07:00`.
- Added a waiting-between-stages state so completing the class-25 group does not permanently stop the later class-24 group.
- Locked `ETC00020` to `25DTV_DKD2/T6(4-6)`, `ETC00083` to `25DTV_DKD1/T2(7-12)`, and `ETC10016` to `24DTV_DKD3/T4(7-12)` with no fallback substitution.
- Preserved flexible global planning for the other courses; the fixed `ETC10016` laboratory forces `ETC10015` onto a non-conflicting `T4(1-6)` class.
- Required every early-stage plan to remain extendable to a complete, conflict-free later-stage timetable; unsafe fallbacks are omitted instead of creating an impossible future schedule.
- Increased deterministic regression coverage from 29 to 33 checks, including stage isolation, inter-stage waiting, cross-stage schedule reservation, and fail-closed rejection of a fixed class.

## v5.4.0

- Expanded Tampermonkey metadata and the fail-closed runtime origin gate from only `new-portal2` to exactly the official HTTPS hosts `new-portal1` through `new-portal20`; HTTP, out-of-range numbers, lookalike domains and local fixtures remain dry-run.
- Updated the latest published timetable for `BAA00102/25DTV_DKD2` from `T7(7-12)` to `T6(7-12)` while retaining all 21 fallback classes for the seven unfinished targets/13 TC.
- Moved credentials to shared Tampermonkey userscript storage, with automatic migration from the older per-origin `localStorage`, so one saved login works across all 20 Portal nodes; failed shared writes/deletes are surfaced and never reported as a successful per-origin fallback.
- Restricted live class selection to the three verified HCMUS `cbDK` repeater identities and required the live row's credit value to equal the audited target credits.
- Made schedule parsing fail closed for unknown, partial, empty, reversed, or out-of-range meeting fragments instead of silently accepting a recognized substring.
- Made a thrown registration-button click report an ambiguous failure/backoff state rather than the success message used after a completed click.
- Added regression coverage for all 20 allowed hosts, rejected lookalike/out-of-range hosts, HTTP dry-run, exact userscript metadata, shared credentials/migration, decoy tables, malformed schedules, and live-credit mismatch.
- Documented the one-active-portal-tab operating rule; shared storage does not provide an atomic cross-host submit lock.

## v5.3.2

- Reconciled the active configuration against the Faculty's official `CT Dao tao CLC_HK1_2026-2027_gui SV (1).pdf`: all 24 offered course codes are represented exactly once as passed, active target, deferred project, or excluded graduation alternative.
- Confirmed that the revised `ETC10128/23DTV_CLC2` timetable belongs to an already-passed course and therefore does not change the seven active targets/13 TC or their 21 class options.
- Added a runtime configuration gate and regression assertion for exact official-offering code coverage, preventing a future same-count/wrong-code configuration from running.
- Replaced partial timetable matching with exact canonical meeting-slot equality (including `TCN`), so an added or changed live Portal meeting cannot be hidden from conflict detection.
- Removed the broad registration-button fallback; full-auto now clicks only the verified official button ID and fails closed after an unrecognized Portal DOM change.

## v5.3.1

- Restricted the userscript to the official HTTPS Portal origin and made local/saved HTML fixtures dry-run only.
- Added persisted submit retry protection for a failed postback: immediate first attempt, 15-second and 45-second backoff, then a hard stop after three attempts of the same class combination.
- Extended `Dừng` so queued login, DKHP CAPTCHA continuation, navigation and reload callbacks cannot perform an action afterward.
- Expanded regression coverage for the official-origin gate, submit backoff/attempt cap, and stopped queued actions.

## v5.3.0

- Enabled the requested full-auto path: login, navigation, controlled reload, target selection, registration submit, and a narrowly scoped automatic confirmation for the official registration prompt.
- Added idle-debounced automatic `Tiếp Tục` after the user manually types the DKHP image CAPTCHA; CAPTCHA solving/bypass remains out of scope.
- Added automatic navigation from an already-authenticated Portal page, without depending on the short-lived post-login flag.
- Corrected the remaining-degree accounting from 31 to 34 TC: the current 14-course HK3 plan totals 25 rather than 27 TC, and mandatory `MTH00004` (3 TC) was missing from the future-course ledger.
- Kept the active Portal target unchanged at all seven unpassed/open courses (13 TC, 21 class options); `MTH00004` is recorded as not open and `ETC10190` remains deferred.
- Expanded the dependency-free regression harness to cover the 34-TC invariant, DKHP CAPTCHA continuation, scoped confirmation, and authenticated-Portal redirect.

## v5.2.1

- Revalidated the seven required targets/13 TC and all 21 Portal class options directly against `CTDT_K2022_CLC.pdf`, the updated GPA export, and non-GPA completion history; no target changes were needed.
- Cancelled the CAPTCHA poller and queued 200 ms automatic Login click when the user clicks Login manually, preventing a double-submit race.
- Added regression coverage for manual Login during both the CAPTCHA polling phase and the queued auto-click window.

## v5.2.0

- Reconciled the 20/08/2026 Portal open-class list against the updated `GPA.csv` and the existing non-GPA completion evidence.
- Kept the same seven unpassed targets/13 TC; the supplied list still contains the same 24 unique course codes.
- Added every newly published fallback class for unpassed targets: `BAA00102` DKD1/DKD3 and `ETC10021` DKD2.
- Locked all 21 class/time options across the seven targets into the dependency-free regression check.

## v5.1.1

- Enabled the stored-credentials login flow so completing Google reCAPTCHA manually now triggers the Portal login button.
- Made reCAPTCHA token detection resilient to both `window.grecaptcha` and the standard hidden response textarea, including when the API returns an empty response for its default widget.
- Supported manually typed credentials too, while refusing to click Login when either credential field is empty.
- Added a one-watcher guard to prevent duplicate CAPTCHA pollers and duplicate login attempts.
- Corrected the login badge/documentation so they reflect the actual `AUTO_LOGIN` state.
- Added a regression scenario covering credential fill, manual CAPTCHA completion, and the single automatic login click.

## v5.1.0

- Scanned all 24 course codes in the supplied HK1/2026-2027 open-class list against `GPA.csv`, the K2022 CLC curriculum, and `KeHoach_HK_TiepTheo.typ`.
- Expanded the main target from four courses/7 TC to all seven relevant unpassed courses/13 TC, including the three HK2-plan courses currently offered in HK1: `ETC00020`, `ETC10015`, and `ETC10016`.
- Added a complete safety partition: 15 passed courses excluded, `ETC10190` deferred to the planned graduation term, and alternative `ETC10295` excluded.
- Replaced greedy per-course selection with a global timetable planner that maximizes main-course coverage; a Portal rejection rolls back script-selected, unsubmitted checkboxes and triggers a full replan.
- Read current/maximum credits from Portal state (with registered-table fallback), enforce the remaining credit budget, and fail closed when credit totals are unavailable.
- Stop automatic reload after an unresolved Portal rejection, a credit-limit conflict, or a manual checkbox selection; the `Dừng` control now also cancels queued pre-opening reloads.
- Added a dependency-free Node regression harness covering eight configuration, planning, credit, rejection, manual-selection, and reload-safety scenarios.
- Configured the official K2022 opening gate at `2026-09-04T09:00:00+07:00`; did not infer a closing gate from the HCMUS notice's two incorrect `2025` end dates.
- Added validation for the 25-credit term cap, the 31-credit remaining plan, and the complete 24-code open-course partition.
- Reduced far-future reload frequency while preserving the near-opening retry cadence.

## v5.0.0

- Replaced sample targets with the HK1 2026-2027 plan derived from `KeHoach_HK_TiepTheo.typ` and the supplied open-class list.
- Added ordered class fallbacks with timetable-conflict checks; only one class can be selected per course.
- Accounted for four currently open main-plan courses (7 TC), seven not-yet-open courses (8 TC), and an opt-in `ETC00015` retake.
- Fixed registered-course detection for HCMUS `cbHuyDK` tables.
- Stopped manual review mode from losing checked rows to the heartbeat reload.
- Removed forced checkbox state and preserved the portal's official alert/confirm checks.
- Made an empty or invalid `START_AT` fail closed instead of starting immediately.

## v4.3.0

- Added professional userscript metadata for Tampermonkey update/install flow.
- Set public defaults to safer review mode: `AUTO_SUBMIT = false` and `AUTO_LOGIN = false`.
- Replaced personal target courses with sample configuration values.
- Documented install, configuration, safety checklist, troubleshooting, and release workflow.
- Kept portal snapshots, CAPTCHA state, session artifacts, and downloaded portal assets ignored by default.
