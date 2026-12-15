# HCMUS Auto DKHP

This Tampermonkey userscript compares a proposed course schedule with the sections available in the HCMUS student portal. It checks class times, existing registrations, and credit limits before the student approves a selection. The university determines the final result.

![Timetable review, student approval, and result verification](assets/portfolio-motion.svg)

[Download v5.9.2](https://github.com/lhlizdabezt/hcmus-auto-dkhp/releases/tag/v5.9.2) / [Changes](CHANGELOG.md) / [MIT license](LICENSE)

## Semester 2 plan

The example configuration covers 10 courses, 32 possible sections, and 16 credits for Semester 2 of 2026–2027. The table shows the first choice for each course. A section in the catalog may be unavailable to an individual student.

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
| | **Total at the NVC campus** | | | **16** |

The program configuration uses a range of 8 to 22 credits for the K2022 CLC cohort. It also checks the 25-credit term limit and any lower account limit. Two other planned courses, `ETC10018` and `ETC10190`, have no configured sections. Check current eligibility with the university.

| Configured window | Opening time | Closing time |
|---|---|---|
| Initial registration | December 10, 2026, 9 a.m. | December 11, 2026, 9 p.m. |
| Adjustments | January 7, 2027, 9 a.m. | January 8, 2027, 9 p.m. |

All times are in Vietnam time (UTC+7). These values describe the bundled configuration. Check the [semester notice](https://hcmus.edu.vn/thong-bao-dang-ky-hoc-phan-hoc-ky-2-nam-hoc-2026-2027-chuong-trinh-chat-luong-cao-tang-cuong-tieng-anh-va-viet-phap/) and [transition guidance](https://hcmus.edu.vn/huong-dan-ap-dung-quy-che-dao-tao-dai-hoc-nam-2026-doi-voi-sinh-vien-khoa-2025-ve-truoc/) before relying on the schedule.

## Review a plan in Microsoft Edge

1. Review the [userscript](tricker/HCMUS%20Auto%20DKHP%20-%20HK3%2023TC%20Safe-2.0.user.js) and confirm that the cohort and term apply to you. Import it into [Tampermonkey](https://www.tampermonkey.net/). The older semester in the filename preserves existing update links.
2. Keep one registration tab open. Sign in on the [university portal](https://portal.hcmus.edu.vn/) using its native form. Complete the sign-in and registration CAPTCHA challenges yourself.
3. Select **Review live plan**. Check the year, semester, campus, course codes, class sections, periods, and credit total. Compare omitted courses with the portal’s eligible list.
4. **Register planned courses and confirm** approves the complete selection. **Register available courses and confirm** approves only the displayed subset. Either button initiates submission and accepts the recognized confirmation question. Review every row before clicking.
5. Open **Official results** and load the intended term. Check each course, section, and meeting time. If the result is uncertain, check the portal before retrying.

## Run the offline tests

Install Node.js for the regression suite. The optional browser checks require Python, the Playwright package, and Microsoft Edge.

```powershell
node --check "tricker/HCMUS Auto DKHP - HK3 23TC Safe-2.0.user.js"
node --test tests/userscript-regression.cjs
python tests/edge-integration.py
```

Version 5.9.2 passed [82 Node checks](tests/userscript-regression.cjs) and [eight Edge scenarios](tests/edge-integration.py) using synthetic pages. The browser tests intercept requests in an isolated session. They do not verify live course availability.

## Frequently asked questions

**Why is a course missing?** A published section may be unavailable to your cohort, full, or incompatible with a class you already have. Check the portal before changing the plan.

**What data does the helper retain?** The browser handles sign-in. The script uses a short-lived navigation timestamp and stores pending course, section, and schedule identifiers to check uncertain submissions. The repository excludes saved pages, student records, and browser traces.

**Is this an official service?** This is an independent student project. Follow the university’s instructions and use its results page to confirm registration. Submit only synthetic examples in [issue reports](https://github.com/lhlizdabezt/hcmus-auto-dkhp/issues).

[Luong Hai Long](https://github.com/lhlizdabezt) / [LinkedIn](https://www.linkedin.com/in/lhlizdabezt)
