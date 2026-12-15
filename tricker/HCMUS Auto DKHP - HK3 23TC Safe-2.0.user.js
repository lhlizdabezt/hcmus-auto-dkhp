// ==UserScript==
// @name         HCMUS Auto DKHP - HK2 26-27
// @namespace    https://github.com/lhlizdabezt/hcmus-auto-dkhp
// @version      5.9.2
// @description  Review a timetable and register verified Semester 2 classes through the HCMUS portal.
// @author       Luong Hai Long
// @homepageURL  https://github.com/lhlizdabezt/hcmus-auto-dkhp
// @supportURL   https://github.com/lhlizdabezt/hcmus-auto-dkhp/issues
// @downloadURL  https://raw.githubusercontent.com/lhlizdabezt/hcmus-auto-dkhp/main/tricker/HCMUS%20Auto%20DKHP%20-%20HK3%2023TC%20Safe-2.0.user.js
// @updateURL    https://raw.githubusercontent.com/lhlizdabezt/hcmus-auto-dkhp/main/tricker/HCMUS%20Auto%20DKHP%20-%20HK3%2023TC%20Safe-2.0.user.js
// @license      MIT
// @match        https://portal.hcmus.edu.vn/*
// @match        https://new-portal1.hcmus.edu.vn/*
// @match        https://new-portal2.hcmus.edu.vn/*
// @match        https://new-portal3.hcmus.edu.vn/*
// @match        https://new-portal4.hcmus.edu.vn/*
// @match        https://new-portal5.hcmus.edu.vn/*
// @match        https://new-portal6.hcmus.edu.vn/*
// @match        https://new-portal7.hcmus.edu.vn/*
// @match        https://new-portal8.hcmus.edu.vn/*
// @match        https://new-portal9.hcmus.edu.vn/*
// @match        https://new-portal10.hcmus.edu.vn/*
// @match        https://new-portal11.hcmus.edu.vn/*
// @match        https://new-portal12.hcmus.edu.vn/*
// @match        https://new-portal13.hcmus.edu.vn/*
// @match        https://new-portal14.hcmus.edu.vn/*
// @match        https://new-portal15.hcmus.edu.vn/*
// @match        https://new-portal16.hcmus.edu.vn/*
// @match        https://new-portal17.hcmus.edu.vn/*
// @match        https://new-portal18.hcmus.edu.vn/*
// @match        https://new-portal19.hcmus.edu.vn/*
// @match        https://new-portal20.hcmus.edu.vn/*
// @run-at       document-start
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        unsafeWindow
// @sandbox      JavaScript
// ==/UserScript==

(function () {
    "use strict";

    // The portal publishes the student's credit total and limit in page context.
    const pageWindow = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;

    // ==== CONFIG ====
    const ACADEMIC_YEAR = "26-27";
    const SEMESTER = "2";
    // Official notice 299/TB-ĐT. K2022 uses the K2024-and-earlier window.
    const REGISTRATION_WINDOWS = [
        { start: "2026-12-10T09:00:00+07:00", end: "2026-12-11T21:00:00+07:00" },
        { start: "2027-01-07T09:00:00+07:00", end: "2027-01-08T21:00:00+07:00" },
    ];
    const CREDS_KEY = "hcmus-creds-v1";
    const REGISTRATION_INTENT_KEY = "hcmus-dkhp:open-registration";
    const REGISTRATION_INTENT_MS = 5 * 60 * 1000;
    const DASHBOARD_LINK_WAIT_MS = 5000;
    const LOGIN_PATH = "/Login.aspx";
    const REGISTRATION_PATH = "/DangKyHocPhan.aspx";
    const RESULTS_PATH = "/SinhVien.aspx?pid=212";
    const TARGET_CAMPUS = "NVC";

    // Audited exact sections from the Semester 2 catalog. The first section
    // of each course forms a weekday timetable with no gaps between classes.
    const MAIN_TARGET_COURSES = [
        {
            code: "MTH00004",
            name: "Vi tích phân 2B",
            credits: 3,
            catalogCohort: 2026,
            options: [
                { cls: "26DTV_DKD3", time: "T4(1-6)" },
                { cls: "26DTV_DKD1", time: "T2(1-6)" },
                { cls: "26DTV_DKD2", time: "T4(7-12)" },
            ],
        },
        {
            code: "ETC10017",
            name: "Thiết kế logic khả trình",
            credits: 3,
            options: [
                { cls: "24DTV_DKD2", time: "T4(7-12)" },
                { cls: "24DTV_DKD1", time: "T2(7-12)" },
                { cls: "24DTV_DKD3", time: "T3(1-6)" },
            ],
        },
        {
            code: "ETC10124",
            name: "Truyền thông dữ liệu",
            credits: 2,
            options: [
                { cls: "24DTV_DKD2", time: "T3(4-6)" },
                { cls: "24DTV_DKD1", time: "T3(1-3)" },
                { cls: "24DTV_DKD3", time: "T3(7-9)" },
            ],
        },
        {
            code: "ETC10125",
            name: "Thực hành truyền thông số và dữ liệu",
            credits: 1,
            options: [
                { cls: "24DTV_DKD2", time: "T3(7-12)" },
                { cls: "24DTV_DKD3", time: "T6(1-6)" },
                { cls: "24DTV_DKDA", time: "T3(7-9)" },
                { cls: "24DTV_DKDB", time: "T3(10-12)" },
            ],
        },
        {
            code: "ETC10006",
            name: "Thực hành cấu trúc máy tính",
            credits: 1,
            options: [
                { cls: "25DTV_DKD1", time: "T5(1-6)" },
                { cls: "25DTV_DKD2", time: "T5(7-12)" },
                { cls: "25DTV_DKD3", time: "T6(1-6)" },
            ],
        },
        {
            code: "ETC10191",
            name: "Viết báo cáo khoa học và thuyết trình bằng tiếng Anh",
            credits: 2,
            options: [
                { cls: "24DTV_DKD2", time: "T5(7-9)" },
                { cls: "24DTV_DKD1", time: "T2(4-6)" },
                { cls: "24DTV_DKD3", time: "T2(4-6)" },
            ],
        },
        {
            code: "ETC10008",
            name: "Thực hành mạng máy tính cơ bản",
            credits: 1,
            options: [
                { cls: "25DTV_DKD1", time: "T6(1-6)" },
                { cls: "25DTV_DKD2", time: "T4(1-6)" },
                { cls: "25DTV_DKD3", time: "T4(7-12)" },
            ],
        },
        {
            code: "ETC10207",
            name: "Thực hành lập trình hướng đối tượng",
            credits: 1,
            options: [
                { cls: "24DTV_DKD2", time: "T6(7-12)" },
                { cls: "24DTV_DKDB", time: "T3(10-12)" },
                { cls: "24DTV_DKDA", time: "T3(7-9)" },
                { cls: "24DTV_DKD3", time: "T5(7-12)" },
            ],
        },
        {
            code: "ETC10010",
            name: "Thực hành vi điều khiển",
            credits: 1,
            options: [
                { cls: "25DTV_DKD3", time: "T2(1-6)" },
                { cls: "25DTV_DKD1", time: "T7(1-6)" },
                { cls: "25DTV_DKD2", time: "T7(7-12)" },
            ],
        },
        {
            code: "ETC00081",
            name: "Thực hành điện tử căn bản",
            credits: 1,
            catalogCohort: 2026,
            options: [
                { cls: "26DTV_DKD1", time: "T2(7-12)" },
                { cls: "26DTV_DKD2", time: "T7(7-12)" },
                { cls: "26DTV_DKD3", time: "T7(1-6)" },
            ],
        },
    ];

    // These courses have no section in the Semester 2 catalog.
    const NOT_OPEN_YET = [
        { code: "ETC10018", credits: 1 },
        { code: "ETC10190", credits: 4 },
    ];
    const TERM_CREDIT_LIMIT = 25; // Semester announcement.
    // The 9 December 2026 transition guidance sets an 8-credit minimum
    // and retains the 2021 maximum of 22 credits for earlier CLC cohorts.
    const PROGRAM_CREDIT_MINIMUM = 8;
    const PROGRAM_CREDIT_LIMIT = 22;
    const REMAINING_PLAN_CREDITS = 21;
    const AUDITED_SECTION_COUNT = 32;
    const TARGET_TOTAL_CREDITS = MAIN_TARGET_COURSES.reduce((sum, course) => sum + course.credits, 0);
    const ATTEMPT_KEY = "hcmus-dkhp-hk2-2627:submission";

    // ==== UTILS ====
    function norm(s) {
        return String(s || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[\u0111\u0110]/g, "D")
            .replace(/\s+/g, " ")
            .trim()
            .toUpperCase();
    }

    const LIVE_PORTAL_HOST_PATTERN = /^(?:portal|new-portal(?:[1-9]|1\d|20))\.hcmus\.edu\.vn$/i;

    function isLivePortalOrigin() {
        return String(location.protocol || "").toLowerCase() === "https:" &&
            (!location.port || location.port === "443") &&
            LIVE_PORTAL_HOST_PATTERN.test(String(location.hostname || ""));
    }

    function parseTimeSlots(value) {
        const raw = norm(value);
        if (!raw) return [];

        const fragments = raw.split(";").map(fragment => fragment.trim());
        if (!fragments.length || fragments.some(fragment => !fragment)) return [];

        const slots = [];
        const pattern = /^T(2|3|4|5|6|7|8|CN)\(\s*(\d+)\s*-\s*(\d+)\s*\)$/;
        for (const fragment of fragments) {
            const match = pattern.exec(fragment);
            if (!match) return [];
            const start = Number(match[2]);
            const end = Number(match[3]);
            if (start < 1 || end > 12 || start > end) return [];
            slots.push({
                day: match[1] === "CN" ? 8 : Number(match[1]),
                start,
                end,
            });
        }
        return slots.some((slot, index) => slots.slice(0, index).some(other => slotsOverlap(slot, other)))
            ? [] : slots;
    }

    function canonicalSchedule(value) {
        const slots = parseTimeSlots(value);
        if (!slots.length) return null;
        return slots
            .map(slot => `${slot.day}:${slot.start}-${slot.end}`)
            .sort()
            .join(";");
    }

    function slotsOverlap(first, second) {
        return first.day === second.day && first.start <= second.end && second.start <= first.end;
    }

    function schedulesConflict(first, second) {
        const firstSlots = parseTimeSlots(first);
        const secondSlots = parseTimeSlots(second);
        return !firstSlots.length || !secondSlots.length ||
            firstSlots.some(a => secondSlots.some(b => slotsOverlap(a, b)));
    }

    function isRegistrationOpen(nowMs = Date.now()) {
        return REGISTRATION_WINDOWS.some(({ start, end }) =>
            nowMs >= Date.parse(start) && nowMs < Date.parse(end)
        );
    }

    function validateConfig() {
        const errors = [];
        let previousEnd = -Infinity;
        for (const { start, end } of REGISTRATION_WINDOWS) {
            const startMs = Date.parse(start);
            const endMs = Date.parse(end);
            if (!Number.isFinite(startMs) || !Number.isFinite(endMs) ||
                startMs >= endMs || startMs <= previousEnd) {
                errors.push("Invalid or overlapping registration windows.");
            }
            previousEnd = endMs;
        }

        const remainingCodes = new Set();
        let optionCount = 0;
        let remainingCredits = TARGET_TOTAL_CREDITS;
        for (const course of [...MAIN_TARGET_COURSES, ...NOT_OPEN_YET]) {
            if (!/^[A-Z]{3}\d{5}$/.test(course.code) || !Number.isInteger(course.credits) || course.credits <= 0) {
                errors.push(`Invalid course code or credit value for ${course.code}.`);
            }
            if (remainingCodes.has(course.code)) errors.push(`Duplicate course ${course.code}.`);
            remainingCodes.add(course.code);
            if (!course.options) {
                remainingCredits += course.credits;
                continue;
            }

            if (!course.options.length) errors.push(`${course.code} has no sections.`);
            const sections = new Set();
            for (const option of course.options) {
                if (!option.cls || !canonicalSchedule(option.time) || sections.has(norm(option.cls))) {
                    errors.push(`Invalid or duplicate section for ${course.code}.`);
                }
                sections.add(norm(option.cls));
                optionCount += 1;
            }
        }

        if (remainingCredits !== REMAINING_PLAN_CREDITS || optionCount !== AUDITED_SECTION_COUNT ||
            TARGET_TOTAL_CREDITS < PROGRAM_CREDIT_MINIMUM ||
            TARGET_TOTAL_CREDITS > Math.min(TERM_CREDIT_LIMIT, PROGRAM_CREDIT_LIMIT)) {
            errors.push("Course totals differ from the audited HK2 plan.");
        }
        const preferredTimes = MAIN_TARGET_COURSES.map(course => course.options[0]?.time);
        if (preferredTimes.some((time, i) => preferredTimes.slice(0, i).some(other => schedulesConflict(time, other)))) {
            errors.push("The preferred HK2 timetable contains a conflict.");
        }
        return errors;
    }

    const CONFIG_ERRORS = validateConfig();

    // ==== PORTAL CONTEXT AND UI ====
    const REGISTRATION_INFO_ID = "ctl00_ContentPlaceHolder1_ViewThongTinDangKy1_div_ThongTinDK";

    function getPortalTerm() {
        const box = document.getElementById(REGISTRATION_INFO_ID)?.querySelector(".box-info-1");
        const text = norm(box?.textContent);
        const matches = [...text.matchAll(/NAM HOC\s*:\s*(\d{2}-\d{2})\s*,?\s*HOC KY\s*:\s*([1-3])\b/g)];
        if (matches.length !== 1) return null;
        return { year: matches[0][1], semester: matches[0][2] };
    }

    function hasExpectedPortalTerm() {
        const term = getPortalTerm();
        return term?.year === ACADEMIC_YEAR && term.semester === SEMESTER;
    }

    function makeBadge() {
        let panel = document.getElementById("hcmus-auto-dkhp-badge");
        if (panel) return panel;

        panel = document.createElement("aside");
        panel.id = "hcmus-auto-dkhp-badge";
        panel.setAttribute("aria-label", "HCMUS course registration");
        panel.style.cssText = `
            position: fixed; right: 12px; bottom: 12px; z-index: 999999;
            box-sizing: border-box; width: min(450px, calc(100vw - 24px));
            max-height: 65vh; overflow: auto; padding: 14px;
            font: 14px/1.45 system-ui, sans-serif; color: #182436; background: #fff;
            border: 1px solid #bac7d5; border-radius: 10px;
            box-shadow: 0 3px 18px rgba(17, 39, 66, .2);
        `;
        const heading = document.createElement("strong");
        heading.textContent = "HCMUS DKHP · HK2 2026–2027";
        const status = document.createElement("div");
        status.id = "hcmus-auto-dkhp-badge-text";
        status.setAttribute("role", "status");
        status.style.cssText = "margin-top: 8px; white-space: pre-wrap;";
        const controls = document.createElement("div");
        controls.id = "hcmus-auto-dkhp-controls";
        controls.style.cssText = "display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px;";
        panel.append(heading, status, controls);
        document.body.appendChild(panel);
        return panel;
    }

    function setBadge(text) {
        makeBadge();
        const status = document.getElementById("hcmus-auto-dkhp-badge-text");
        if (status) status.textContent = text;
    }

    function setControls(...elements) {
        makeBadge();
        document.getElementById("hcmus-auto-dkhp-controls").replaceChildren(...elements);
    }

    function makeButton(label, onClick, primary = false) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.style.cssText = `
            padding: 6px 10px; min-height: 34px; border-radius: 5px;
            border: 1px solid #234d76; font: inherit; cursor: pointer;
            background: ${primary ? "#234d76" : "#fff"};
            color: ${primary ? "#fff" : "#234d76"};
        `;
        button.addEventListener("click", onClick);
        return button;
    }

    // ==== DOM HELPERS ====
    function getHeaderMap(table) {
        const map = {};
        const headerRow = Array.from(table.querySelectorAll("tr")).find(tr => {
            const text = norm(tr.textContent);
            return text.includes("MA MH") && text.includes("TEN LOP");
        });

        if (!headerRow) return null;

        const cells = Array.from(headerRow.cells);
        cells.forEach((cell, index) => {
            const h = norm(cell.textContent);
            if (h.includes("MA MH")) map.code = index;
            if (h.includes("TEN LOP") || h === "LOP") map.cls = index;
            if (h.includes("SO TC") || h === "TC") map.credits = index;
            if (h.includes("LICH HOC")) map.time = index;
            if (h === "SI SO") map.capacity = index;
            if (h === "DA DK" || h === "DA DANG KY") map.enrolled = index;
            if (h === "DIA DIEM" || h === "CO SO") map.campus = index;
        });

        if (map.code == null || map.cls == null || map.time == null) return null;
        return map;
    }

    function findCourseTables() {
        return Array.from(document.querySelectorAll("table"))
            .map(table => ({ table, map: getHeaderMap(table) }))
            .filter(x => x.map);
    }

    function getRowsFromTable(table) {
        return Array.from(table.querySelectorAll("tbody tr"))
            .filter(row => row.closest("table") === table && row.cells.length >= 4);
    }

    function getRowCredits(row, map) {
        const credits = readCreditNumber(row.cells[map.credits]?.textContent);
        return credits > 0 ? credits : null;
    }

    function readCreditNumber(value) {
        if (typeof value !== "number" && typeof value !== "string") return null;
        const text = String(value).trim().replace(",", ".");
        if (!/^\d+(?:\.\d+)?$/.test(text)) return null;
        const number = Number(text);
        return Number.isFinite(number) ? number : null;
    }

    const TARGET_CREDITS = new Map(MAIN_TARGET_COURSES.map(course => [course.code, course.credits]));

    function getAlreadyRegisteredState() {
        const done = new Set();
        const occupiedSchedules = [];
        let domRegisteredCredits = 0;
        let registeredRows = 0;
        let domCreditsKnown = true;
        let foundRegisteredTable = false;

        for (const { table, map } of findCourseTables()) {
            if (table.id !== "tbDSDaDK" && !table.querySelector("input[name*='cbHuyDK']")) continue;
            foundRegisteredTable = true;

            for (const row of getRowsFromTable(table)) {
                const cells = row.cells;
                const code = norm(cells[map.code]?.textContent);
                const time = norm(cells[map.time]?.textContent);
                registeredRows += 1;
                const credits = getRowCredits(row, map);
                if (credits == null || (TARGET_CREDITS.has(code) && TARGET_CREDITS.get(code) !== credits)) {
                    domCreditsKnown = false;
                } else {
                    domRegisteredCredits += credits;
                }
                const cls = norm(cells[map.cls]?.textContent);
                const schedule = canonicalSchedule(time);
                occupiedSchedules.push({ code, cls, time, credits });
                if (TARGET_CREDITS.get(code) === credits && cls && schedule) done.add(code);
            }
        }

        // Prefer the portal's aggregate values; use the registered-course table as fallback.
        const portalRegisteredCredits = readCreditNumber(pageWindow.dkhpInfo?.SoTCDaDK);
        const portalCreditLimit = readCreditNumber(pageWindow.dkhpInfo?.SoTCToiDa);
        const registeredCreditsKnown = portalRegisteredCredits !== null || (foundRegisteredTable && domCreditsKnown);
        const registeredCredits = portalRegisteredCredits ?? domRegisteredCredits;
        const registeredSchedulesKnown = registeredCredits === 0
            ? registeredRows === 0
            : foundRegisteredTable && domCreditsKnown && domRegisteredCredits === registeredCredits &&
              occupiedSchedules.every(item => item.code && item.cls && canonicalSchedule(item.time));
        const creditLimit = portalCreditLimit === null ? null :
            Math.min(TERM_CREDIT_LIMIT, PROGRAM_CREDIT_LIMIT, portalCreditLimit);
        const creditBudget = creditLimit === null ? 0 : Math.max(0, creditLimit - registeredCredits);

        return {
            done,
            occupiedSchedules,
            registeredCredits,
            creditLimit,
            creditBudget,
            registeredCreditsKnown,
            registeredSchedulesKnown,
        };
    }

    const PORTAL_REGISTER_CHECKBOX_PATTERN =
        /^ctl00(?:_|\$)ContentPlaceHolder1(?:_|\$)ViewThongTinDangKy1(?:_|\$)(?:rptLopMoDKHP|rptLopHocLaiDKHP|rptLopCaiThienDiem)(?:_|\$)ctl\d+(?:_|\$)cbDK$/i;

    function isOfficialRegistrationCheckbox(checkbox) {
        if (!checkbox) return false;
        const id = String(checkbox.id || "");
        const name = String(checkbox.name || checkbox.getAttribute?.("name") || "");
        return PORTAL_REGISTER_CHECKBOX_PATTERN.test(id) || PORTAL_REGISTER_CHECKBOX_PATTERN.test(name);
    }

    function isPlannableCheckbox(checkbox) {
        const id = checkbox?.id ?? "";
        const name = checkbox?.name ?? "";
        return PORTAL_REGISTER_CHECKBOX_PATTERN.test(id) && PORTAL_REGISTER_CHECKBOX_PATTERN.test(name) &&
            id.replaceAll("_", "$").toLowerCase() === name.replaceAll("_", "$").toLowerCase() &&
            !/rptLopCaiThienDiem/i.test(id);
    }

    function checkedRegistrationBoxes() {
        return Array.from(document.querySelectorAll("input[type='checkbox']:checked"))
            .filter(checkbox => isOfficialRegistrationCheckbox(checkbox) ||
                checkbox.closest?.("table.dkhp-lop-dangky"));
    }

    function findAllowedCourseTables() {
        return ["tbDSLopMo", "tbDSLopHocLai"].flatMap(id => {
            const table = document.getElementById(id);
            const map = table?.tagName === "TABLE" ? getHeaderMap(table) : null;
            return map?.credits != null ? [{ table, map }] : [];
        });
    }

    function rowMatchesTarget(row, map, target) {
        const tds = row.cells;
        const code = norm(tds[map.code]?.textContent);
        const cls = norm(tds[map.cls]?.textContent);
        const time = norm(tds[map.time]?.textContent);
        const liveCredits = getRowCredits(row, map);
        const liveSchedule = canonicalSchedule(time);
        const configuredSchedule = canonicalSchedule(target.time);
        const capacity = readCreditNumber(tds[map.capacity]?.textContent);
        const enrolled = readCreditNumber(tds[map.enrolled]?.textContent);
        const groups = row.querySelectorAll("input[name$='$hdfSoLopBT'],input[name$='$hdfSoLopTH']");

        return (
            code === norm(target.code) &&
            cls === norm(target.cls) &&
            liveCredits != null &&
            liveCredits === Number(target.credits) &&
            liveSchedule != null &&
            liveSchedule === configuredSchedule &&
            (map.campus == null || norm(tds[map.campus]?.textContent) === TARGET_CAMPUS) &&
            ((map.capacity == null && map.enrolled == null) ||
                (Number.isInteger(capacity) && Number.isInteger(enrolled) && enrolled < capacity)) &&
            Array.from(groups).every(group => readCreditNumber(group.value) === 0)
        );
    }

    function checkboxEnabled(checkbox) {
        return checkbox && !checkbox.disabled && !checkbox.matches?.(":disabled");
    }

    function isVisible(element) {
        return Boolean(element?.getClientRects().length && window.getComputedStyle(element).visibility === "visible");
    }

    function planScore(choices, credits, schedules, penalty) {
        const days = new Map();
        for (const { day, start, end } of schedules) {
            const periods = ((1 << (end - start + 1)) - 1) << (start - 1);
            days.set(day, (days.get(day) || 0) | periods);
        }
        let gaps = 0;
        for (const periods of days.values()) {
            const last = 32 - Math.clz32(periods);
            const first = 32 - Math.clz32(periods & -periods);
            for (let period = first; period <= last; period++) {
                if (!(periods & (1 << (period - 1)))) gaps++;
            }
        }
        const weekendDays = Number(days.has(7)) + Number(days.has(8));
        return [choices.length, credits, -days.size, -weekendDays, -gaps, -penalty];
    }

    function buildSelectionPlan(courses, availableRows, occupiedSchedules, creditBudget) {
        const rowsBySection = new Map();
        for (const { row, map } of availableRows) {
            const checkbox = row.querySelector("input[type='checkbox']");
            if (!checkboxEnabled(checkbox) || !isPlannableCheckbox(checkbox) || !isVisible(checkbox)) continue;
            const key = `${norm(row.cells[map.code]?.textContent)}|${norm(row.cells[map.cls]?.textContent)}`;
            if (!rowsBySection.has(key)) rowsBySection.set(key, []);
            rowsBySection.get(key).push({ row, map, checkbox });
        }

        const candidatesByCourse = courses.map(course => ({
            course,
            candidates: course.options.flatMap((option, preference) => {
                const target = { code: course.code, name: course.name, credits: course.credits, ...option };
                const matches = rowsBySection.get(`${course.code}|${norm(option.cls)}`) ?? [];
                // Multiple actionable rows with the same published identity are ambiguous.
                if (matches.length !== 1 || !rowMatchesTarget(matches[0].row, matches[0].map, target)) return [];
                return [{
                    ...matches[0],
                    target,
                    slots: parseTimeSlots(target.time),
                    preference,
                }];
            }),
        }));

        const occupied = occupiedSchedules.flatMap(item => parseTimeSlots(item.time));
        const chosen = [];
        let best = { choices: [], score: [-1] };

        function visit(index, credits, penalty) {
            if (chosen.length + courses.length - index < best.choices.length) return;
            if (index === candidatesByCourse.length) {
                const score = planScore(chosen, credits, occupied, penalty);
                const difference = score.findIndex((value, i) => value !== best.score[i]);
                if (difference !== -1 && score[difference] > best.score[difference]) {
                    best = { choices: [...chosen], score };
                }
                return;
            }

            const { course, candidates } = candidatesByCourse[index];
            if (credits + course.credits <= creditBudget) {
                for (const candidate of candidates) {
                    if (candidate.slots.some(slot => occupied.some(other => slotsOverlap(slot, other)))) continue;
                    occupied.push(...candidate.slots);
                    chosen.push(candidate);
                    visit(index + 1, credits + course.credits, penalty + candidate.preference);
                    chosen.pop();
                    occupied.length -= candidate.slots.length;
                }
            }
            // Also model omissions so an incomplete preview shows the most feasible courses.
            visit(index + 1, credits, penalty);
        }

        visit(0, 0, 0);
        return best.choices;
    }

    function selectTargets() {
        const state = getAlreadyRegisteredState();
        const leftCourses = MAIN_TARGET_COURSES.filter(course => !state.done.has(course.code));
        const base = { ...state, selected: [], candidates: [] };
        if (!state.registeredCreditsKnown) return { ...base, status: "unknown_registered_credits" };
        if (!state.registeredSchedulesKnown) return { ...base, status: "unknown_registered_schedule" };
        if (!leftCourses.length) return { ...base, status: "all_done" };
        if (state.creditLimit === null) return { ...base, status: "unknown_credit_limit" };

        const tables = findAllowedCourseTables();
        if (!tables.length) return { ...base, status: "no_active_table" };
        const availableRows = tables.flatMap(({ table, map }) =>
            getRowsFromTable(table).map(row => ({ row, map }))
        );
        const listedCodes = new Set(availableRows.map(({ row, map }) => norm(row.cells[map.code]?.textContent)));
        const candidates = buildSelectionPlan(leftCourses, availableRows, state.occupiedSchedules, state.creditBudget);
        const selected = candidates.map(candidate => candidate.target);
        const plannedCredits = selected.reduce((sum, target) => sum + target.credits, 0);
        const selectedCodes = new Set(selected.map(target => target.code));
        const absent = leftCourses.filter(course => !listedCodes.has(course.code));
        const excluded = leftCourses.filter(course => listedCodes.has(course.code) && !selectedCodes.has(course.code));
        let status = selected.length === leftCourses.length ? "ok" : "partial_plan";
        if (checkedRegistrationBoxes().length) status = "manual_selection";
        else if (!selected.length) status = "no_eligible_batch";
        else if (state.registeredCredits + plannedCredits < PROGRAM_CREDIT_MINIMUM) status = "below_credit_minimum";
        return { ...base, candidates, selected, plannedCredits, absent, excluded, status };
    }

    function canApprovePlan(plan) {
        return plan?.status === "ok" || plan?.status === "partial_plan";
    }

    // ==== REGISTRATION AND RECEIPT ====
    const REGISTER_BUTTON_ID = "ctl00_ContentPlaceHolder1_ViewThongTinDangKy1_btnDangKy";
    const REGISTRATION_CONFIRMATION = "Bạn thực sự muốn đăng ký những lớp đã chọn?";

    function findRegisterButton() {
        const button = document.getElementById(REGISTER_BUTTON_ID);
        return checkboxEnabled(button) && button.type === "submit" && button.form && isVisible(button)
            ? button : null;
    }

    function usesNativePortalForm(button, pathname) {
        const form = button.form;
        if (!form) return false;
        const resolvedAction = form.getAttribute("action")?.trim() ? form.action : location.href;
        const action = typeof resolvedAction === "string" && sameOriginPortalUrl(resolvedAction, pathname);
        return Boolean(action) && form.getAttribute("method")?.toLowerCase() === "post" &&
            !form.getAttribute("target") && button.getAttribute("formtarget") === null &&
            button.getAttribute("formaction") === null && button.getAttribute("formmethod") === null;
    }

    function hasNativeRegistrationHandler(button) {
        return usesNativePortalForm(button, REGISTRATION_PATH) &&
            /^return\s+checkBeforeInsert\s*\(\s*\)\s*;?$/.test(button.getAttribute("onclick")?.trim() || "");
    }

    function readRegistrationAttempt() {
        try {
            const shared = typeof GM_getValue === "function" ? GM_getValue(ATTEMPT_KEY, null) : null;
            const raw = shared ?? localStorage.getItem(ATTEMPT_KEY);
            if (!raw) return null;
            const attempt = JSON.parse(raw);
            const sections = attempt?.sections;
            return Array.isArray(sections) && sections.length > 0 && sections.length <= MAIN_TARGET_COURSES.length &&
                new Set(sections).size === sections.length && sections.every(section => typeof section === "string")
                ? attempt : {};
        } catch {
            return {};
        }
    }

    function saveRegistrationAttempt(sections) {
        const receipt = JSON.stringify({ sections });
        if (typeof GM_getValue === "function" && typeof GM_setValue === "function") {
            GM_setValue(ATTEMPT_KEY, receipt);
        } else {
            localStorage.setItem(ATTEMPT_KEY, receipt);
        }
        if (JSON.stringify(readRegistrationAttempt()) !== receipt) throw new Error("Receipt write could not be verified.");
    }

    function clearRegistrationAttempt(reviewedAttempt) {
        if (JSON.stringify(readRegistrationAttempt()) !== JSON.stringify(reviewedAttempt)) return false;
        localStorage.removeItem(ATTEMPT_KEY);
        if (typeof GM_getValue === "function" && typeof GM_deleteValue === "function") {
            GM_deleteValue(ATTEMPT_KEY);
        }
        if (readRegistrationAttempt()) throw new Error("Receipt clearance could not be verified.");
        return true;
    }

    function sectionKey({ code, cls, time }) {
        return [norm(code), norm(cls), canonicalSchedule(time)].join("|");
    }

    function registrationSnapshot(state) {
        const registered = state.occupiedSchedules.map(row => `${sectionKey(row)}|${row.credits}`).sort();
        return JSON.stringify([state.registeredCredits, state.creditLimit, registered]);
    }

    function approvalSnapshot(plan) {
        return JSON.stringify([plan.status, registrationSnapshot(plan), plan.selected.map(sectionKey)]);
    }

    function registrationBlockReason() {
        if (!isLivePortalOrigin()) return "dry_run";
        if (!matchesPortalPath(location.pathname, REGISTRATION_PATH)) return "register_unavailable";
        if (CONFIG_ERRORS.length) return "invalid_config";
        if (hasDKHPCaptchaGate()) return "captcha_required";
        if (!isRegistrationOpen()) return "window_closed";
        if (!hasExpectedPortalTerm()) return "unverified_term";
        const button = findRegisterButton();
        if (!button) return "register_unavailable";
        if (!hasNativeRegistrationHandler(button)) return "confirmation_unavailable";
        return null;
    }

    function selectionIsIntact(button, candidates) {
        const checked = new Set(checkedRegistrationBoxes());
        if (checked.size !== candidates.length) return false;
        const tables = new Map(findAllowedCourseTables().map(({ table, map }) => [table, map]));
        return candidates.every(({ row, checkbox, target }) => {
            const map = tables.get(row.closest("table"));
            return map && checked.has(checkbox) && checkboxEnabled(checkbox) && isVisible(checkbox) &&
                isPlannableCheckbox(checkbox) && checkbox.closest("tr") === row && checkbox.form === button.form &&
                rowMatchesTarget(row, map, target);
        });
    }

    function submitSelected(button, plan) {
        const { candidates } = plan;
        const approvedRegistrationState = registrationSnapshot(plan);
        const credits = plan.plannedCredits;
        let status = "portal_declined";
        let confirmations = 0;
        let accepted = false;
        let submitEvent;
        const form = button.form;
        const confirm = pageWindow.confirm;
        if (typeof confirm !== "function") return "confirmation_unavailable";

        const canSubmit = () => {
            const state = getAlreadyRegisteredState();
            return findRegisterButton() === button && button.form === form &&
                selectionIsIntact(button, candidates) && state.registeredSchedulesKnown && state.registeredCreditsKnown &&
                registrationSnapshot(state) === approvedRegistrationState && credits <= state.creditBudget &&
                state.registeredCredits + credits >= PROGRAM_CREDIT_MINIMUM;
        };
        // Answer only the known question synchronously raised by the native Register click.
        // The student has already reviewed and explicitly approved the displayed batch.
        const confirmRegistration = message => {
            if (++confirmations !== 1 || message !== REGISTRATION_CONFIRMATION) {
                status = accepted ? "ambiguous_submit" : "confirmation_unavailable";
                return false;
            }
            const reason = registrationBlockReason();
            if (reason || readRegistrationAttempt() || !canSubmit()) {
                status = reason || "selection_changed";
                return false;
            }
            try {
                saveRegistrationAttempt(candidates.map(({ target }) => sectionKey(target)));
            } catch {
                status = "receipt_storage_unavailable";
                return false;
            }
            accepted = true;
            // Any path that continues without a verified submit event still has a pending receipt.
            status = "ambiguous_submit";
            return true;
        };
        const onSubmit = event => {
            if (accepted && confirmations === 1 && !submitEvent && event.submitter === button &&
                !event.defaultPrevented && !registrationBlockReason() && canSubmit()) {
                submitEvent = event;
                return;
            }
            event.preventDefault();
        };
        try {
            pageWindow.confirm = confirmRegistration;
            if (pageWindow.confirm !== confirmRegistration) return "confirmation_unavailable";
            form.addEventListener("submit", onSubmit, true);
            button.click();
            if (submitEvent && !submitEvent.defaultPrevented) status = "submission_requested";
        } catch {
            if (!accepted && status === "portal_declined") status = "confirmation_unavailable";
        } finally {
            form.removeEventListener("submit", onSubmit, true);
            if (pageWindow.confirm === confirmRegistration) pageWindow.confirm = confirm;
        }
        return status;
    }

    function registerPlannedCourses(approvedPlan) {
        const blocked = registrationBlockReason();
        if (blocked) return { status: blocked };
        if (readRegistrationAttempt()) return { status: "awaiting_receipt" };

        const plan = selectTargets();
        if (!canApprovePlan(plan)) return plan;
        if (approvalSnapshot(plan) !== approvedPlan) {
            return { ...plan, status: "selection_changed" };
        }

        const button = findRegisterButton();
        if (!button) return { ...plan, status: "register_unavailable" };
        const clicked = [];
        let status = "portal_rejected";
        try {
            for (const { checkbox } of plan.candidates) {
                if (checkbox.checked || !checkboxEnabled(checkbox) || checkbox.form !== button.form) break;
                clicked.push(checkbox);
                checkbox.click();
                if (!checkbox.checked) break;
            }
            if (selectionIsIntact(button, plan.candidates)) {
                status = registrationBlockReason() || submitSelected(button, plan);
            }
        } finally {
            if (!["submission_requested", "ambiguous_submit"].includes(status)) {
                for (const checkbox of clicked.reverse()) {
                    if (!checkbox.checked) continue;
                    try { checkbox.click(); } catch { /* Verify the resulting selection below. */ }
                }
                if (clicked.some(checkbox => checkbox.checked)) status = "rollback_failed";
            }
        }
        return { ...plan, status };
    }

    const REGISTRATION_MESSAGES = {
        dry_run: "Open the official HCMUS portal to register.",
        invalid_config: "The HK2 configuration failed validation.",
        captcha_required: "Nhập CAPTCHA trên Portal và chọn Tiếp Tục.",
        window_closed: "Initial window: 10 Dec 09:00 to 11 Dec 21:00. Adjustment: 7 Jan 09:00 to 8 Jan 21:00 (Vietnam time).",
        unverified_term: "The active registration page must show academic year 26-27 and Semester 2.",
        register_unavailable: "The university’s Register button is unavailable. Re-enter the module if its session expired.",
        confirmation_unavailable: "The Portal’s registration confirmation could not be verified. Review the native registration controls.",
        awaiting_receipt: "Use Official results to check the previous attempt for 26-27 / 2.",
        submission_requested: "Registration was sent through the Portal form. Check Kết quả ĐKHP for the outcome.",
        ambiguous_submit: "Check Kết quả ĐKHP before repeating the submission.",
        portal_declined: "The portal canceled or declined the submission. Review its message.",
        receipt_storage_unavailable: "Browser storage could not record the attempt. The form was stopped.",
        unknown_registered_credits: "The registered-credit total could not be verified.",
        unknown_registered_schedule: "The full timetable of existing registrations could not be verified.",
        unknown_credit_limit: "Review the live plan once the Portal shows this account’s maximum credits.",
        no_active_table: "The Portal’s eligible-class tables could not be verified.",
        no_eligible_batch: "The Portal currently offers no verified batch for the remaining courses.",
        partial_plan: "Only the sections listed below are available for this batch.",
        below_credit_minimum: "The resulting load falls below the ordinary K2022 CLC minimum of 8 credits.",
        portal_rejected: "A planned class could not be selected. Review the portal’s eligibility message.",
        manual_selection: "Your existing selections were preserved. Clear them to apply the displayed plan.",
        rollback_failed: "Review the checked boxes in the portal before taking another action.",
        selection_changed: "The displayed timetable changed. Review the refreshed plan before registering.",
        registration_busy: "A registration action is in progress on this Portal host. Check its result before continuing.",
        all_done: "The portal lists every configured course as registered.",
    };

    function describeCourses(options) {
        return [...options].sort((a, b) => {
            const first = parseTimeSlots(a.time)[0];
            const second = parseTimeSlots(b.time)[0];
            return first.day - second.day || first.start - second.start;
        }).map(item => [item.code, item.cls, item.time, `${item.credits} TC`, item.name].join(" · ")).join("\n");
    }

    function renderOfficialResults() {
        const attempt = readRegistrationAttempt();

        // The server-rendered heading identifies the results already loaded. The
        // term picker can display a different term before the student presses Xem.
        const expectedHeading = `KET QUA DANG KY HOC PHAN ${ACADEMIC_YEAR}/HK${SEMESTER}`;
        const headings = Array.from(document.querySelectorAll("h1"))
            .filter(heading => norm(heading.textContent).startsWith("KET QUA DANG KY HOC PHAN "));
        if (headings.length !== 1 || norm(headings[0].textContent) !== expectedHeading) {
            setBadge("Choose 26-27 and semester 2, then use the Portal’s Xem button to view the official results.");
            setControls();
            return;
        }

        const table = document.getElementById("tbSVKQ");
        const headingsRow = Array.from(table?.querySelector("tr")?.cells ?? [], cell => norm(cell.textContent));
        const columns = ["MA MH", "LOP/NHOM", "LICH HOC"].map(label => headingsRow.indexOf(label));
        if (columns.some(index => index < 0 || headingsRow.lastIndexOf(headingsRow[index]) !== index)) {
            setBadge("Verify the course, section and full schedule in the Portal’s official results.");
            setControls();
            return;
        }

        const recorded = new Set(getRowsFromTable(table).map(row => {
            const [code, cls, time] = columns.map(index => row.cells[index]?.textContent);
            return sectionKey({ code, cls, time });
        }));
        if (!attempt) {
            const confirmed = MAIN_TARGET_COURSES.filter(course => course.options.some(option =>
                recorded.has(sectionKey({ code: course.code, ...option }))));
            const credits = confirmed.reduce((sum, course) => sum + course.credits, 0);
            setBadge(`Official results for 26-27 / 2 confirm ${confirmed.length}/${MAIN_TARGET_COURSES.length} ` +
                `planned courses with matching sections and schedules · ${credits} credits.`);
            setControls();
            return;
        }
        const matched = attempt.sections?.filter(section => recorded.has(section)).length;
        if (matched > 0 && matched === attempt.sections.length) {
            const sections = matched === 1 ? "the submitted section" : `all ${matched} submitted sections`;
            const notice = `Official results for 26-27 / 2 confirm ${sections}.`;
            try {
                setBadge(clearRegistrationAttempt(attempt)
                    ? notice : `${notice}\nReview the newer pending attempt separately.`);
            } catch {
                setBadge(`${notice}\nThe pending receipt could not be cleared.`);
            }
            setControls();
            return;
        }

        const clearAttempt = makeButton("Clear attempt after review", event => {
            if (!event.isTrusted || !window.confirm("Have you verified the official Semester 2 results before clearing this attempt?")) return;
            try {
                if (clearRegistrationAttempt(attempt)) {
                    setBadge("Pending attempt cleared. Return to the Portal to review a new registration batch.");
                    setControls();
                } else {
                    setBadge("The pending attempt changed. Open Official results again to review it.");
                    setControls();
                }
            } catch {
                setBadge("The pending receipt could not be cleared.");
            }
        });
        setBadge(attempt.sections
            ? `Official results for 26-27 / 2 match ${matched} of ${attempt.sections.length} submitted sections. Review the Portal list before clearing the pending attempt.`
            : "Review the official results before clearing the unreadable pending attempt.");
        setControls(clearAttempt);
    }

    function renderRegistrationPanel(notice) {
        const resultsButton = makeButton("Official results", () => {
            location.assign(RESULTS_PATH);
        });
        const captchaInput = document.getElementById(DKHP_CAPTCHA_INPUT_ID);
        const portalControls = isVisible(captchaInput)
            ? [makeButton("Go to CAPTCHA", () => captchaInput.focus()), resultsButton]
            : [resultsButton];
        const verifiedTerm = hasExpectedPortalTerm();
        const attempt = readRegistrationAttempt();
        if (attempt) {
            setBadge([notice, REGISTRATION_MESSAGES.awaiting_receipt].filter(Boolean).join("\n"));
            setControls(...portalControls);
            return;
        }

        const blocked = registrationBlockReason();
        const plan = blocked ? null : selectTargets();
        const ready = canApprovePlan(plan);
        const portalState = plan ?? (verifiedTerm ? getAlreadyRegisteredState() : null);
        const summary = `${MAIN_TARGET_COURSES.length} catalog courses · ${TARGET_TOTAL_CREDITS} credits · Nguyễn Văn Cừ. ` +
            `Awaiting an official section for ${NOT_OPEN_YET.map(course => course.code).join(" and ")}.`;
        const details = plan && plan.status !== "all_done"
            ? plan.selected
            : MAIN_TARGET_COURSES.map(({ code, name, credits, options }) => ({ code, name, credits, ...options[0] }));
        const absent = plan?.absent?.map(course => course.catalogCohort
            ? `${course.code} (K${course.catalogCohort} catalog sections)` : course.code);
        const excluded = plan?.excluded?.map(course => course.code);
        const planMessage = REGISTRATION_MESSAGES[blocked || plan?.status];
        const stateText = [
            summary,
            notice === planMessage ? "" : notice,
            planMessage,
            portalState?.registeredCreditsKnown && portalState.creditLimit !== null
                ? `${portalState.done.size}/${MAIN_TARGET_COURSES.length} target courses already on the Portal list · ` +
                    `${portalState.registeredCredits}/${portalState.creditLimit} credits currently registered.` : "",
            ready ? `${details.length} sections in this batch · ${plan.plannedCredits} new credits · ` +
                `${portalState.registeredCredits + plan.plannedCredits}/${portalState.creditLimit} credits after submission.` : "",
            absent?.length ? `Absent from your eligible Portal tables: ${absent.join(", ")}.` : "",
            excluded?.length ? `No section included for ${excluded.join(", ")}. ` +
                "Check seat counts, schedules, required groups and the credit budget." : "",
        ].filter(Boolean).join("\n");

        const preview = makeButton("Preview", () => {
            setBadge([stateText, describeCourses(details)].filter(Boolean).join("\n\n"));
            preview.disabled = true;
        });
        const approvedPlan = ready ? approvalSnapshot(plan) : null;
        const registerLabel = plan?.status === "partial_plan"
            ? "Register available courses and confirm" : "Register planned courses and confirm";
        const register = makeButton(registerLabel, async event => {
            if (!event.isTrusted || register.disabled || !ready) return;
            register.disabled = true;
            const perform = () => register.isConnected
                ? registerPlannedCourses(approvedPlan) : { status: "selection_changed" };
            let result;
            try {
                result = navigator.locks
                    ? await navigator.locks.request(ATTEMPT_KEY, { ifAvailable: true }, lock =>
                        lock ? perform() : { status: "registration_busy" })
                    : perform();
            } catch {
                result = { status: "selection_changed" };
            }
            if (register.isConnected) renderRegistrationPanel(REGISTRATION_MESSAGES[result.status]);
        }, true);
        register.disabled = !ready;
        // Display the exact actionable plan before offering the registration button.
        const contents = ready
            ? [stateText, describeCourses(details), "This button submits these exact sections and answers the Portal’s registration confirmation."]
            : [stateText];
        preview.disabled = ready || !details.length || plan?.status === "all_done";
        setBadge(contents.filter(Boolean).join("\n\n"));
        const review = makeButton("Review live plan", () => renderRegistrationPanel());
        setControls(register, preview, review, ...portalControls);
    }

    // ==== PORTAL PAGES ====
    const USERNAME_ID = "ctl00_ContentPlaceHolder1_txtUsername";
    const PASSWORD_ID = "ctl00_ContentPlaceHolder1_txtPassword";
    const LOGIN_ID = "ctl00_ContentPlaceHolder1_btnLogin";
    const DKHP_CAPTCHA_INPUT_ID = "ctl00_ContentPlaceHolder1_txtCaptcha";
    const observedLoginForms = new WeakSet();
    let captchaObserver;

    function hasDKHPCaptchaGate() {
        return [DKHP_CAPTCHA_INPUT_ID, "ctl00_ContentPlaceHolder1_imgCaptcha", "ctl00_ContentPlaceHolder1_btnVaoDKHP"]
            .some(id => isVisible(document.getElementById(id)));
    }

    function clearLegacyCredentials() {
        let extensionCleared = false;
        let siteCleared = false;
        try {
            if (typeof GM_deleteValue === "function") {
                GM_deleteValue(CREDS_KEY);
                extensionCleared = true;
            }
        } catch { /* The browser page store can still be cleared. */ }
        try {
            localStorage.removeItem(CREDS_KEY);
            siteCleared = true;
        } catch { /* Report any failure without reading the values. */ }
        return extensionCleared && siteCleared;
    }

    function renderLoginPanel(username, password, login) {
        username.setAttribute("autocomplete", "username");
        password.setAttribute("autocomplete", "current-password");
        const status = "Use the Portal’s sign-in form and complete reCAPTCHA. A successful sign-in opens course registration from the authenticated dashboard.";
        const credentials = makeButton("Credentials", () => {
            if (!username.isConnected || !checkboxEnabled(username) || !isVisible(username)) {
                setBadge("The username field is unavailable. Use the Portal’s native sign-in form when it is ready.");
                return;
            }
            setBadge("Enter your student username and password in the portal form or choose a saved account from Edge Password Manager.");
            username.focus();
        });
        const loginForm = makeButton("Log in with Portal", event => {
            if (!event.isTrusted) return;
            if (!login.isConnected || !checkboxEnabled(login) || !isVisible(login) || !usesNativePortalForm(login, LOGIN_PATH)) {
                setBadge("The native Login control is unavailable. Complete reCAPTCHA and check the Portal’s sign-in form.");
                return;
            }
            login.focus();
            login.click();
        }, true);
        const clear = makeButton("Delete legacy credentials", event => {
            if (!event.isTrusted) return;
            setBadge(clearLegacyCredentials()
                ? "Removed the old script’s credentials from Tampermonkey and this portal host."
                : "Legacy credential cleanup could not be verified.");
        });
        setBadge(status);
        setControls(credentials, loginForm, clear);
    }

    function observeNativeLogin(login) {
        if (typeof GM_setValue !== "function" || observedLoginForms.has(login.form)) return;
        observedLoginForms.add(login.form);
        login.form.addEventListener("submit", event => {
            if (event.defaultPrevented || event.submitter !== login || !usesNativePortalForm(login, LOGIN_PATH)) return;
            try {
                // A short-lived timestamp travels across official portal hosts. No form data is read.
                GM_setValue(REGISTRATION_INTENT_KEY, Date.now());
            } catch { /* Native sign-in and the dashboard shortcut remain available. */ }
        });
    }

    function takeRegistrationIntent() {
        if (typeof GM_getValue !== "function" || typeof GM_deleteValue !== "function") return false;
        try {
            const timestamp = GM_getValue(REGISTRATION_INTENT_KEY, null);
            if (timestamp === null) return false;
            GM_deleteValue(REGISTRATION_INTENT_KEY);
            const age = Date.now() - timestamp;
            return Number.isSafeInteger(timestamp) && age >= 0 && age < REGISTRATION_INTENT_MS;
        } catch {
            return false;
        }
    }

    function matchesPortalPath(pathname, expected) {
        // An expired session may redirect to //Login.aspx on a numbered Portal host.
        return pathname.replace(/^\/{2,}/, "/").toLowerCase() === expected.toLowerCase();
    }

    function sameOriginPortalUrl(href, pathname) {
        if (!href) return null;
        try {
            const url = new URL(href, location.href);
            return url.origin === location.origin && matchesPortalPath(url.pathname, pathname) &&
                !url.username && !url.password ? url : null;
        } catch {
            return null;
        }
    }

    function signedInRegistrationGroup() {
        if (!matchesPortalPath(location.pathname, "/Default.aspx")) return null;
        const page = new URL(location.href).searchParams.get("pid");
        if (page !== null && page !== "62") return null;
        const signedIn = Array.from(document.querySelectorAll("#user_tools a[href]"))
            .some(link => sameOriginPortalUrl(link.href, "/Logoff.aspx"));
        if (!signedIn) return null;
        const group = document.querySelector('#ctl00_pnlCenter a[id="13"]');
        return norm(group?.textContent) === "DANG KY HOC PHAN" ? group : null;
    }

    function showDashboardRegistration(group) {
        const content = document.getElementById("ctl00_pnlCenter");
        const open = () => {
            if (shortcut.disabled) return;
            shortcut.disabled = true;
            const navigate = () => {
                const link = content.querySelector('a[id="157"][href]');
                const url = sameOriginPortalUrl(link?.href, REGISTRATION_PATH);
                if (!url || url.search || url.hash || norm(link.textContent) !== "DANG KY HOC PHAN") return false;
                location.assign(url.href);
                return true;
            };
            if (navigate()) return;

            // The dashboard loads the native module link when its registration group opens.
            const observer = new MutationObserver(() => {
                if (!navigate()) return;
                observer.disconnect();
                clearTimeout(timeout);
            });
            const timeout = setTimeout(() => {
                observer.disconnect();
                shortcut.disabled = false;
                setBadge("Open Đăng Ký Học Phần on the Portal dashboard or try the shortcut again.");
            }, DASHBOARD_LINK_WAIT_MS);
            observer.observe(content, { childList: true, subtree: true, attributeFilter: ["href"] });
            setBadge("Opening the Portal’s course registration group.");
            group.click();
            if (navigate()) {
                observer.disconnect();
                clearTimeout(timeout);
            }
        };
        const shortcut = makeButton("Open course registration", event => {
            if (event.isTrusted) open();
        }, true);
        setBadge("Open course registration and complete any CAPTCHA shown by the Portal.");
        setControls(shortcut);
        if (takeRegistrationIntent()) open();
    }

    function watchRegistrationCaptcha() {
        if (captchaObserver || !hasDKHPCaptchaGate()) return;
        // The typical Portal form posts back. Also refresh when a verified gateway updates in place.
        let waitingForRegister = false;
        captchaObserver = new MutationObserver(() => {
            if (hasDKHPCaptchaGate() || !getPortalTerm()) return;
            if (hasExpectedPortalTerm() && isRegistrationOpen() && !findRegisterButton()) {
                if (!waitingForRegister) {
                    waitingForRegister = true;
                    renderRegistrationPanel();
                }
                return;
            }
            captchaObserver.disconnect();
            captchaObserver = null;
            renderRegistrationPanel();
        });
        captchaObserver.observe(document.body, {
            childList: true, subtree: true, attributeFilter: ["hidden", "class", "style", "disabled"],
        });
    }

    function main() {
        if (!isLivePortalOrigin()) return;
        const username = document.getElementById(USERNAME_ID);
        const password = document.getElementById(PASSWORD_ID);
        const login = document.getElementById(LOGIN_ID);
        if (matchesPortalPath(location.pathname, LOGIN_PATH) && username?.type === "text" &&
            password?.type === "password" && login?.type === "submit" && username.form === password.form &&
            username.form === login.form && usesNativePortalForm(login, LOGIN_PATH)) {
            takeRegistrationIntent();
            observeNativeLogin(login);
            renderLoginPanel(username, password, login);
            return;
        }
        const registrationGroup = signedInRegistrationGroup();
        if (registrationGroup) {
            showDashboardRegistration(registrationGroup);
            return;
        }
        if (matchesPortalPath(location.pathname, "/SinhVien.aspx") && new URL(location.href).searchParams.get("pid") === "212") {
            renderOfficialResults();
            return;
        }
        if (matchesPortalPath(location.pathname, REGISTRATION_PATH)) {
            takeRegistrationIntent();
            renderRegistrationPanel();
            watchRegistrationCaptcha();
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", main, { once: true });
    } else {
        main();
    }
    window.addEventListener("pageshow", event => {
        if (event.persisted) main();
    });
})();
