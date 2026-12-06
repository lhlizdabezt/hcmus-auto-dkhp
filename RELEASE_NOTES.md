# HCMUS Auto DKHP v5.8.0

## Semester 2 of 2026–2027

Version 5.8.0 covers ten K2022 CLC target courses and 16 credits across 32 sections in the official offering list. The preferred timetable fits Monday through Friday at Nguyễn Văn Cừ. `ETC10018` and `ETC10190` require faculty follow-up because the 7 December catalog check found no sections for them. See the [current plan](README.md#semester-2-plan).

- Initial registration opens on 10 December 2026 at 09:00 and closes on 11 December at 21:00, Vietnam time. Adjustment opens on 7 January 2027 at 09:00 and closes on 8 January at 21:00. The script enforces the semester's 25-credit ceiling, a conservative 20 counted credits and any lower account-specific maximum. The 16-credit plan fits the ordinary CLC credit ranges in both regulations. [Semester 2 announcement](https://hcmus.edu.vn/thong-bao-dang-ky-hoc-phan-hoc-ky-2-nam-hoc-2026-2027-chuong-trinh-chat-luong-cao-tang-cuong-tieng-anh-va-viet-phap/) · [2026 regulation](https://hcmus.edu.vn/quy-che-dao-tao-trinh-do-dai-hoc-nam-2026/)
- **Credentials** focuses the Portal's username field. The native form and Edge Password Manager handle credentials. **Log in with Portal** invokes the university's Login control after the student's click. **Delete legacy credentials** clears the current userscript's old credential key in Tampermonkey and on the current Portal host.
- Successful native sign-in follows the authenticated dashboard's registration link once. An existing session offers **Open course registration**. The student completes both CAPTCHA challenges and uses the Portal's **Tiếp Tục** control at the registration gate.
- One click on **Register planned courses and confirm** applies the reviewed sections, invokes **Đăng Ký** and answers the verified Portal prompt. A different confirmation or an incompatible native control stops the attempt. **Review live plan** recomputes the plan. Page refresh and further submissions are manual.
- The planner skips sections whose displayed enrollment reaches capacity or whose published seat counts are unreadable.
- **Official results** opens **Kết quả ĐKHP**. Pending attempts record the expected course, section and timetable. Tampermonkey shares the receipt across official portal hosts. Review the results for `26-27` / `2` before repeating any pending or ambiguous submission.

This release passed 63 Node regression checks and six isolated Edge scenarios. A read-only portal check displayed a plan with submission disabled outside the official window. See the [installation and operation instructions](README.md#install-in-edge).

## Historical release v5.4.0

### Scope

Version 5.4.0 publishes the audited HK1 2026-2027 workflow for the 20 official HTTPS HCMUS portal hosts. It preserves manual CAPTCHA completion and strengthens the boundaries around credentials, live row evidence, timetable parsing, and repeated submission.

### Changes

- Allow-listed exactly `new-portal1.hcmus.edu.vn` through `new-portal20.hcmus.edu.vn`; HTTP, local files, saved pages, out-of-range hosts, and lookalike domains remain dry-run.
- Updated the current seven-course, 13-credit release plan while retaining 21 ordered class alternatives.
- Shared optional credentials across official hosts through Tampermonkey storage and made failed writes, reads, migrations, and deletions visible.
- Required verified HCMUS checkbox identities plus exact live course, class, timetable, and credit values.
- Made unknown, partial, empty, reversed, and out-of-range timetable fragments fail closed.
- Added global rollback and replanning when a portal option is rejected.
- Retained a 25-credit local ceiling while honoring any lower limit reported by the account's portal state.
- Added staged submit retries at 0, 15, and 45 seconds, followed by a hard stop after three attempts for the same class combination.
- Treated a thrown registration-button click as an ambiguous failure instead of reporting success.
- Expanded the dependency-free regression harness to 29 checks.
- Rebuilt the English README and ASCII-only SVG visual with no connector lines.

### Operating boundary

The release configuration enables automatic login support, navigation, reload, selection, submission, and narrowly scoped confirmation. The user must still complete both CAPTCHA checkpoints manually. Review all release-specific targets and switches before use, and keep only one active portal tab because browser storage does not provide an atomic cross-host submit lock.

This project does not claim privileged portal access, CAPTCHA bypass, guaranteed seat availability, or guaranteed registration success.
