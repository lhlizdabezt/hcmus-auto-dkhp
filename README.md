# HCMUS Auto DKHP

[![GitHub release](https://img.shields.io/github/v/release/lhlizdabezt/hcmus-auto-dkhp?style=flat-square&label=release)](https://github.com/lhlizdabezt/hcmus-auto-dkhp/releases/latest)
[![JavaScript](https://img.shields.io/badge/JavaScript-Tampermonkey-f7df1e?style=flat-square&logo=javascript&logoColor=111827)](https://www.tampermonkey.net/)
[![License: MIT](https://img.shields.io/badge/license-MIT-2563eb?style=flat-square)](LICENSE)

HCMUS Auto DKHP is a Tampermonkey userscript for the HCMUS student portal. Version 5.8.0 prepares the Semester 2 plan for a K2022 CLC student. After reviewing the exact timetable, the student can click **Register planned courses and confirm** to select those sections, invoke the university's **Đăng Ký** control and answer its verified registration question. HCMUS determines the result.

![Registration review controls](assets/portfolio-motion.svg)

## Semester 2 plan

| Course code | Course | Preferred section | Day and periods | Credits |
| --- | --- | --- | --- | ---: |
| `ETC10010` | Microcontroller Laboratory | `25DTV_DKD3` | Monday 1–6 | 1 |
| `ETC00081` | Fundamentals of Electronics Laboratory | `26DTV_DKD1` | Monday 7–12 | 1 |
| `ETC10124` | Data Communications | `24DTV_DKD2` | Tuesday 4–6 | 2 |
| `ETC10125` | Digital and Data Communications Laboratory | `24DTV_DKD2` | Tuesday 7–12 | 1 |
| `MTH00004` | Calculus 2B | `26DTV_DKD3` | Wednesday 1–6 | 3 |
| `ETC10017` | Programmable Logic Design | `24DTV_DKD2` | Wednesday 7–12 | 3 |
| `ETC10006` | Computer Architecture Laboratory | `25DTV_DKD1` | Thursday 1–6 | 1 |
| `ETC10191` | Scientific Report Writing and Presentation in English | `24DTV_DKD2` | Thursday 7–9 | 2 |
| `ETC10008` | Computer Networking Laboratory | `25DTV_DKD1` | Friday 1–6 | 1 |
| `ETC10207` | Object-Oriented Programming Laboratory | `24DTV_DKD2` | Friday 7–12 | 1 |
| | **Total at Nguyễn Văn Cừ** | | | **16** |

The study plan lists 12 courses for 21 credits. Ten appear in the official Semester 2 catalog, with 32 sections between them. The preferred timetable uses five weekdays, the minimum for a complete selection, with consecutive periods on each day. In an open window, the script may select a different combination based on the signed-in Portal's eligible and registered sections. [Semester 2 class catalog](https://new-portal4.hcmus.edu.vn/SinhVien.aspx?pid=327)

| Additional course in the study plan | Credits | Follow-up |
| --- | ---: | --- |
| `ETC10018` · Programmable Logic Design Laboratory | 1 | Ask Faculty Academic Affairs whether a section or an approved equivalent will be available. |
| `ETC10190` · Graduation Project | 4 | Ask Faculty Academic Affairs about Semester 2 topics, supervisors and the application period for form KLTN-01. [Faculty forms](https://fetel.hcmus.edu.vn/bieu-mau-danh-cho-sinh-vien/) |

Both courses were absent when the official Semester 2 catalog was checked on December 7, 2026. The ETC10190 route requires six TC5 credits beyond the regular three. The 2026 regulation sets a 110-credit capstone threshold and requires students to satisfy faculty conditions. Confirm how the transition rules apply to K2022, the official accumulated credits and the elective allocation before filing KLTN-01. If both missing courses can be registered alongside the 16-credit plan, confirm whether HCMUS permits 21 credits for this account. [Faculty K2022 CLC curriculum](https://fetel.hcmus.edu.vn/wp-content/uploads/2024/10/chuong-trinh-dao-tao-k22_-cap-nhat-21_8_2024.pdf) · [Faculty capstone procedure](https://www.fetel.hcmus.edu.vn/wp-content/uploads/2022/08/quy-trinh-dang-ky-va-danh-gia-khoa-luan-tn-va-do-an-TN.pdf) · [2026 regulation, Articles 12 and 27](https://hcmus.edu.vn/quy-che-dao-tao-trinh-do-dai-hoc-nam-2026/)

### Official windows for K2022

All times are Vietnam time (UTC+07:00).

| Event | Opens | Closes |
| --- | --- | --- |
| Initial registration | December 10, 2026 at 09:00 | December 11, 2026 at 21:00 |
| Registration adjustment | January 7, 2027 at 09:00 | January 8, 2027 at 21:00 |

Classes begin on January 11, 2027. The semester notice caps registration at 25 credits and requires students to meet tuition, prior-course, prerequisite and foreign-language conditions. The 2021 CLC regulation sets an ordinary range of 10–22 credits. The 2026 regulation sets 8–20 counted credits for CLC/TCTA and allows HCMUS to apply more favorable new provisions to earlier cohorts under Article 27. The 16-credit plan fits both ranges. The script applies a conservative 20-counted-credit ceiling and honors the 25-credit semester ceiling and any lower account-specific Portal maximum. Contact `giaovu_clc_fetel@hcmus.edu.vn` from your university email during the registration period for class or eligibility questions. [Semester 2 notice](https://hcmus.edu.vn/thong-bao-dang-ky-hoc-phan-hoc-ky-2-nam-hoc-2026-2027-chuong-trinh-chat-luong-cao-tang-cuong-tieng-anh-va-viet-phap/) · [2021 regulation, Article 7](https://hcmus.edu.vn/wp-content/uploads/2025/04/QD-1175_Quy-che-dao-tao-trinh-do-DH-2021.pdf#page=7) · [2026 regulation, Articles 7 and 27](https://hcmus.edu.vn/quy-che-dao-tao-trinh-do-dai-hoc-nam-2026/)

## Install in Edge

1. Open Tampermonkey in the Edge profile used for the university portal. Install the extension from its official website if needed. [Tampermonkey](https://www.tampermonkey.net/)
2. In Tampermonkey **Utilities → Import from file**, select the workspace [userscript](tricker/HCMUS%20Auto%20DKHP%20-%20HK3%2023TC%20Safe-2.0.user.js). Review the source and confirm version `5.8.0`. The filename remains stable across semesters.
3. Keep one HCMUS registration tab and one enabled copy of this script in the profile.

## Register and verify

1. On the Portal sign-in page, **Credentials** focuses the official username field. Type your credentials or choose an entry offered by Edge Password Manager. Complete Google reCAPTCHA manually. **Log in with Portal** invokes the university's **Login** button. You can also use the university's button directly. [HCMUS student portal](https://portal.hcmus.edu.vn/)
2. **Delete legacy credentials** clears the old credential key for the current userscript and the current Portal host. If the older HK1 script appears as a separate Tampermonkey entry, manage its stored values in that entry. Current credentials are managed in Edge Password Manager or entered directly into the native form.
3. After successful native sign-in, the script follows the same-origin **Đăng Ký Học Phần** link on the authenticated dashboard. An already signed-in dashboard offers **Open course registration**. Use **Go to CAPTCHA** to focus the Portal's field. Enter the HCMUS CAPTCHA and click **Tiếp Tục**. The Portal opens the registration view after it accepts the CAPTCHA. Check that the page shows academic year `26-27` and semester `2`.
4. Review the exact courses, sections, schedules and credits. Use **Review live plan** to recompute after changes. In an official window with a complete plan, click **Register planned courses and confirm** once. That click authorizes the displayed batch. The script selects its checkboxes, calls the verified native **Đăng Ký** control and supplies the affirmative answer only to its known registration question. A changed control, question, credit budget or timetable can stop the workflow. The Portal guide specifies a ten-minute session. Re-enter through the Portal if the session expires.
5. Compare **Danh sách lớp đã đăng ký** and **Kết quả ĐKHP**. The script's **Official results** opens the latter. Select `26-27` and `2` from the Portal's dropdowns and click **Xem**. Verify the displayed academic year and semester, each course and section or group, and the full schedule. Check official results before using **Clear attempt** or repeating an ambiguous submission. [HCMUS portal guide](https://hcmus.edu.vn/wp-content/uploads/2025/09/Huong-dan-DKHP-Portal-V2.pdf)

Tampermonkey shares a one-time navigation timestamp across official Portal hosts for five minutes after the native Login submission. Authentication is verified on the dashboard before the timestamp is used. The script keeps credentials in the browser's native workflow.

The registration control requires an allow-listed HTTPS HCMUS host, an open window, a verified term and a complete conflict-free plan within the credit budget. It skips sections whose displayed enrollment reaches capacity or whose displayed seat counts are unreadable. Timetable changes, unknown registered credits or schedules, and existing manual selections require review. Before approving the Portal prompt, the script records the pending course, section and schedule identifiers. Tampermonkey shares the record across official Portal hosts. Use one registration tab. Page reloads and further attempts are manual. **Preview** shows the preferred timetable before the window. Official eligibility and seats can be checked once the active registration page offers eligible rows.

## Verification

Run from the repository root with Node.js installed.

```powershell
node --check "tricker/HCMUS Auto DKHP - HK3 23TC Safe-2.0.user.js"
node --test tests/userscript-regression.cjs
git diff --check
```

A read-only catalog check on December 7, 2026 matched all 32 configured sections. Registration remained disabled outside the official window.

Version 5.8.0 passed 63 Node regression checks and six isolated integration scenarios in Microsoft Edge. Synthetic coverage includes native login and CAPTCHA navigation, exact confirmation, rejection of changed controls and selections, credit and timetable constraints, and reconciliation of uncertain submissions. Confirm acceptance in the university’s **Kết quả ĐKHP** once registration opens.

## FAQ

**Can this script confirm enrollment?** The university's official results are the source of truth. The local receipt records only the requested section and schedule.

**Why is registration unavailable?** Check the listed term, official window, active session, and the timetable and credit limits shown in the plan. Review unknown or changed controls in the native portal.

## Repository structure

```text
.
|-- assets/
|   `-- portfolio-motion.svg
|-- tests/
|   `-- userscript-regression.cjs
|-- tricker/
|   `-- HCMUS Auto DKHP - HK3 23TC Safe-2.0.user.js
|-- .gitattributes
|-- .gitignore
|-- AGENTS.md
|-- CHANGELOG.md
|-- LICENSE
|-- README.md
`-- RELEASE_NOTES.md
```

Saved portal pages, CAPTCHA images, ASP.NET state, browser traces, test output, temporary files, personal academic records, and unpublished faculty documents are intentionally excluded from the public repository.

## Maintainer and contact

**Luong Hai Long**<br>
Electronics and Telecommunications, University of Science, Vietnam National University Ho Chi Minh City

[GitHub](https://github.com/lhlizdabezt) | [LinkedIn](https://www.linkedin.com/in/lhlizdabezt) | [Facebook](https://www.facebook.com/wageseadrake) | [Instagram](https://www.instagram.com/lhlizdabezt) | [YouTube](https://www.youtube.com/@lhlizdabezt) | [TikTok](https://www.tiktok.com/@wageseadrake)

Work email: [luonghailong.work@gmail.com](mailto:luonghailong.work@gmail.com)<br>

For defects or portal-compatibility reports, use [GitHub Issues](https://github.com/lhlizdabezt/hcmus-auto-dkhp/issues) and remove credentials, student identifiers, CAPTCHA content, session values, and ASP.NET page state before attaching evidence.

## License and responsible use

Released under the [MIT License](LICENSE). This is an independent student engineering project and is not an official HCMUS service. Users are responsible for reviewing the source, following university rules, protecting account data, and verifying every registration result directly on the official portal.
