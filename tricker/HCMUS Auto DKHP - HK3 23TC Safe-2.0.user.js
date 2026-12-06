// ==UserScript==
// @name         HCMUS Auto DKHP - HK2 26-27
// @namespace    https://github.com/lhlizdabezt/hcmus-auto-dkhp
// @version      5.8.0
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
    const REGISTRATION_PATH = "/DangKyHocPhan.aspx";

    // Audited exact sections from the supplied HK2 offerings. The first section
    // of each course forms a weekday timetable with no gaps between classes.
    const MAIN_TARGET_COURSES = [
        {
            code: "MTH00004",
            name: "Calculus 2B",
            credits: 3,
            options: [
                { cls: "26DTV_DKD3", time: "T4(1-6)" },
                { cls: "26DTV_DKD1", time: "T2(1-6)" },
                { cls: "26DTV_DKD2", time: "T4(7-12)" },
            ],
        },
        {
            code: "ETC10017",
            name: "Programmable Logic Design",
            credits: 3,
            options: [
                { cls: "24DTV_DKD2", time: "T4(7-12)" },
                { cls: "24DTV_DKD1", time: "T2(7-12)" },
                { cls: "24DTV_DKD3", time: "T3(1-6)" },
            ],
        },
        {
            code: "ETC10124",
            name: "Data Communications",
            credits: 2,
            options: [
                { cls: "24DTV_DKD2", time: "T3(4-6)" },
                { cls: "24DTV_DKD1", time: "T3(1-3)" },
                { cls: "24DTV_DKD3", time: "T3(7-9)" },
            ],
        },
        {
            code: "ETC10125",
            name: "Digital and Data Communications Laboratory",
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
            name: "Computer Architecture Laboratory",
            credits: 1,
            options: [
                { cls: "25DTV_DKD1", time: "T5(1-6)" },
                { cls: "25DTV_DKD2", time: "T5(7-12)" },
                { cls: "25DTV_DKD3", time: "T6(1-6)" },
            ],
        },
        {
            code: "ETC10191",
            name: "Scientific Report Writing and Presentation in English",
            credits: 2,
            options: [
                { cls: "24DTV_DKD2", time: "T5(7-9)" },
                { cls: "24DTV_DKD1", time: "T2(4-6)" },
                { cls: "24DTV_DKD3", time: "T2(4-6)" },
            ],
        },
        {
            code: "ETC10008",
            name: "Fundamentals of Computer Networking Laboratory",
            credits: 1,
            options: [
                { cls: "25DTV_DKD1", time: "T6(1-6)" },
                { cls: "25DTV_DKD2", time: "T4(1-6)" },
                { cls: "25DTV_DKD3", time: "T4(7-12)" },
            ],
        },
        {
            code: "ETC10207",
            name: "Object-Oriented Programming Laboratory",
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
            name: "Microcontrollers Laboratory",
            credits: 1,
            options: [
                { cls: "25DTV_DKD3", time: "T2(1-6)" },
                { cls: "25DTV_DKD1", time: "T7(1-6)" },
                { cls: "25DTV_DKD2", time: "T7(7-12)" },
            ],
        },
        {
            code: "ETC00081",
            name: "Fundamentals of Electronics Laboratory",
            credits: 1,
            options: [
                { cls: "26DTV_DKD1", time: "T2(7-12)" },
                { cls: "26DTV_DKD2", time: "T7(7-12)" },
                { cls: "26DTV_DKD3", time: "T7(1-6)" },
            ],
        },
    ];

    // The remaining five credits have no section in the supplied HK2 list.
    const NOT_OPEN_YET = [
        { code: "ETC10018", name: "Programmable Logic Design Laboratory", credits: 1 },
        { code: "ETC10190", name: "Graduation Project", credits: 4 },
    ];
    const PASSED_OPEN_CODES = [
        "BAA00022", "BAA00103", "CSC00003", "ETC00001", "ETC10005",
        "ETC10007", "ETC10009", "ETC10206", "ETC10301", "PHY00002",
    ];
    const SUPPLIED_OFFERING_CODES = [
        "BAA00022", "BAA00103", "CSC00003", "ETC00001", "ETC00081",
        "ETC10005", "ETC10006", "ETC10007", "ETC10008", "ETC10009",
        "ETC10010", "ETC10017", "ETC10124", "ETC10125", "ETC10191",
        "ETC10206", "ETC10207", "ETC10301", "MTH00004", "PHY00002",
    ];
    const TERM_CREDIT_LIMIT = 25; // Semester announcement.
    const PROGRAM_CREDIT_LIMIT = 20; // Conservative CLC ceiling from Decision 3087, Art. 7(6).
    const REMAINING_PLAN_CREDITS = 21;
    const SUPPLIED_TARGET_CLASS_COUNT = 32;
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
        return slots;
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

        const openPartition = [...PASSED_OPEN_CODES, ...MAIN_TARGET_COURSES.map(course => course.code)];
        if (new Set(openPartition).size !== SUPPLIED_OFFERING_CODES.length ||
            openPartition.length !== SUPPLIED_OFFERING_CODES.length ||
            !SUPPLIED_OFFERING_CODES.every(code => openPartition.includes(code))) {
            errors.push("The completed and target codes must match the supplied HK2 offering list.");
        }

        const remainingCodes = new Set(openPartition);
        let optionCount = 0;
        let remainingCredits = TARGET_TOTAL_CREDITS;
        for (const course of [...MAIN_TARGET_COURSES, ...NOT_OPEN_YET]) {
            if (!/^[A-Z]{3}\d{5}$/.test(course.code) || !Number.isInteger(course.credits) || course.credits <= 0) {
                errors.push(`Invalid course code or credit value for ${course.code}.`);
            }
            if (!course.options) {
                if (remainingCodes.has(course.code)) errors.push(`${course.code} is also in the offering list.`);
                remainingCodes.add(course.code);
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

        if (remainingCredits !== REMAINING_PLAN_CREDITS || optionCount !== SUPPLIED_TARGET_CLASS_COUNT ||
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

        const cells = Array.from(headerRow.querySelectorAll("th,td"));
        cells.forEach((cell, index) => {
            const h = norm(cell.textContent);
            if (h.includes("MA MH")) map.code = index;
            if (h.includes("TEN LOP") || h === "LOP") map.cls = index;
            if (h.includes("SO TC") || h === "TC") map.credits = index;
            if (h.includes("LICH HOC")) map.time = index;
            if (h === "SI SO") map.capacity = index;
            if (h === "DA DK" || h === "DA DANG KY") map.enrolled = index;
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
            .filter(row => row.querySelectorAll("td").length >= 4);
    }

    function getRowCourseCode(row, map) {
        const cells = Array.from(row.querySelectorAll("td"));
        return norm(cells[map.code]?.textContent);
    }

    function getRowCredits(row, map) {
        if (map.credits == null) return null;
        const cells = Array.from(row.querySelectorAll("td"));
        const raw = String(cells[map.credits]?.textContent || "").trim().replace(",", ".");
        if (!/^\d+(?:\.\d+)?$/.test(raw)) return null;
        const credits = Number(raw);
        return Number.isFinite(credits) && credits > 0 ? credits : null;
    }

    function readCreditNumber(value) {
        if (typeof value !== "number" && typeof value !== "string") return null;
        const text = String(value).trim().replace(",", ".");
        if (!/^\d+(?:\.\d+)?$/.test(text)) return null;
        const number = Number(text);
        return Number.isFinite(number) ? number : null;
    }

    const NON_GPA_COURSES = new Set(["BAA00021", "BAA00022", "BAA00030"]);

    function getAlreadyRegisteredState() {
        const done = new Set();
        const occupiedSchedules = [];
        const targetCodes = new Set(MAIN_TARGET_COURSES.map(course => norm(course.code)));
        const registeredSections = new Set();
        let domRegisteredCredits = 0;
        let nonGpaRegisteredCredits = 0;
        let registeredRows = 0;
        let domCreditsKnown = true;
        let foundRegisteredTable = false;

        for (const { table, map } of findCourseTables()) {
            if (table.id !== "tbDSDaDK" && !table.querySelector("input[name*='cbHuyDK']")) continue;
            foundRegisteredTable = true;

            for (const row of getRowsFromTable(table)) {
                const cells = Array.from(row.querySelectorAll("td"));
                const code = getRowCourseCode(row, map);
                const time = norm(cells[map.time]?.textContent);
                registeredRows += 1;
                const credits = getRowCredits(row, map);
                if (credits == null) {
                    domCreditsKnown = false;
                } else {
                    domRegisteredCredits += credits;
                    if (NON_GPA_COURSES.has(code)) nonGpaRegisteredCredits += credits;
                }
                const cls = norm(cells[map.cls]?.textContent);
                const schedule = canonicalSchedule(time);
                occupiedSchedules.push({ code, cls, time });
                if (code && cls && schedule) registeredSections.add(`${code}|${cls}|${schedule}`);
                if (targetCodes.has(code) && cls && schedule) done.add(code);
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
        const creditLimit = Math.min(TERM_CREDIT_LIMIT, portalCreditLimit ?? TERM_CREDIT_LIMIT);
        const countedCredits = registeredCredits - nonGpaRegisteredCredits;
        const creditBudget = Math.max(0, Math.min(
            creditLimit - registeredCredits,
            PROGRAM_CREDIT_LIMIT - countedCredits
        ));

        return {
            done,
            occupiedSchedules,
            registeredCredits,
            creditLimit,
            creditBudget,
            registeredCreditsKnown,
            registeredSchedulesKnown,
            registeredSections,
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
        return isOfficialRegistrationCheckbox(checkbox) &&
            !/rptLopCaiThienDiem/i.test(`${checkbox.id}|${checkbox.name}`);
    }

    function checkedRegistrationBoxes() {
        return Array.from(document.querySelectorAll("input[type='checkbox']:checked"))
            .filter(checkbox => isOfficialRegistrationCheckbox(checkbox) ||
                checkbox.closest?.("table.dkhp-lop-dangky"));
    }

    function findAllowedCourseTables() {
        return findCourseTables().filter(({ table, map }) => {
            if (map.credits == null) return false;
            if (!["tbDSLopMo", "tbDSLopHocLai"].includes(table.id)) return false;
            return getRowsFromTable(table).some(row =>
                isPlannableCheckbox(row.querySelector("input[type='checkbox']"))
            );
        });
    }

    function rowMatchesTarget(row, map, target) {
        const tds = Array.from(row.querySelectorAll("td"));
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
            ((map.capacity == null && map.enrolled == null) ||
                (Number.isInteger(capacity) && Number.isInteger(enrolled) && enrolled < capacity)) &&
            Array.from(groups).every(group => readCreditNumber(group.value) === 0)
        );
    }

    function checkboxEnabled(checkbox) {
        return checkbox && !checkbox.disabled && !checkbox.matches?.(":disabled");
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
        const candidatesByCourse = courses.map(course => ({
            course,
            candidates: course.options.flatMap((option, preference) => {
                const target = { code: course.code, credits: course.credits, ...option };
                const matches = availableRows.filter(({ row, map }) =>
                    rowMatchesTarget(row, map, target) &&
                    checkboxEnabled(row.querySelector("input[type='checkbox']")) &&
                    isPlannableCheckbox(row.querySelector("input[type='checkbox']"))
                );
                // Multiple actionable rows with the same published identity are ambiguous.
                if (matches.length !== 1) return [];
                return [{
                    target,
                    row: matches[0].row,
                    map: matches[0].map,
                    checkbox: matches[0].row.querySelector("input[type='checkbox']"),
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
        const base = { ...state, leftCourses, selected: [], candidates: [] };
        if (!state.registeredCreditsKnown) return { ...base, status: "unknown_registered_credits" };
        if (!state.registeredSchedulesKnown) return { ...base, status: "unknown_registered_schedule" };
        if (!leftCourses.length) return { ...base, status: "all_done" };

        const tables = findAllowedCourseTables();
        if (!tables.length) return { ...base, status: "no_active_table" };
        const availableRows = tables.flatMap(({ table, map }) =>
            getRowsFromTable(table).map(row => ({ row, map }))
        );
        const candidates = buildSelectionPlan(leftCourses, availableRows, state.occupiedSchedules, state.creditBudget);
        const selected = candidates.map(candidate => candidate.target);
        const neededCredits = leftCourses.reduce((sum, course) => sum + course.credits, 0);
        const status = checkedRegistrationBoxes().length
            ? "manual_selection"
            : neededCredits > state.creditBudget
                ? "credit_limited"
                : selected.length < leftCourses.length
                    ? "incomplete_main_plan"
                    : "ok";
        return { ...base, candidates, selected, status };
    }

    // ==== REGISTRATION AND RECEIPT ====
    const REGISTER_BUTTON_ID = "ctl00_ContentPlaceHolder1_ViewThongTinDangKy1_btnDangKy";
    const REGISTRATION_CONFIRMATION = "Bạn thực sự muốn đăng ký những lớp đã chọn?";

    function findRegisterButton() {
        const button = document.getElementById(REGISTER_BUTTON_ID);
        return checkboxEnabled(button) && button.type === "submit" && button.form &&
            button.getClientRects().length > 0 && window.getComputedStyle(button).visibility === "visible"
            ? button : null;
    }

    function hasNativeRegistrationHandler(button) {
        const form = button.form;
        const action = sameOriginPortalUrl(form.getAttribute("action") || location.href, REGISTRATION_PATH);
        return Boolean(action) && form.getAttribute("method")?.toLowerCase() === "post" &&
            !form.getAttribute("target") && !button.getAttribute("formtarget") &&
            !button.getAttribute("formaction") && !button.getAttribute("formmethod") &&
            /^return\s+checkBeforeInsert\s*\(\s*\)\s*;?$/.test(button.getAttribute("onclick")?.trim() || "");
    }

    function readRegistrationAttempt() {
        try {
            const shared = typeof GM_getValue === "function" ? GM_getValue(ATTEMPT_KEY, null) : null;
            const raw = shared ?? localStorage.getItem(ATTEMPT_KEY);
            if (!raw) return null;
            const attempt = JSON.parse(raw);
            return Array.isArray(attempt?.sections) && attempt.sections.length &&
                attempt.sections.every(section => typeof section === "string") ? attempt : {};
        } catch {
            return {};
        }
    }

    function saveRegistrationAttempt(sections) {
        const receipt = JSON.stringify({ sections, at: Date.now() });
        if (typeof GM_getValue === "function" && typeof GM_setValue === "function") {
            GM_setValue(ATTEMPT_KEY, receipt);
        } else {
            localStorage.setItem(ATTEMPT_KEY, receipt);
        }
        if (JSON.stringify(readRegistrationAttempt()) !== receipt) throw new Error("Receipt write could not be verified.");
    }

    function clearRegistrationAttempt() {
        if (typeof GM_getValue === "function" && typeof GM_deleteValue === "function") {
            GM_deleteValue(ATTEMPT_KEY);
        }
        localStorage.removeItem(ATTEMPT_KEY);
    }

    function sectionKey({ code, cls, time }) {
        return [norm(code), norm(cls), canonicalSchedule(time)].join("|");
    }

    function registrationBlockReason() {
        if (!isLivePortalOrigin()) return "dry_run";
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
        return checked.size === candidates.length && candidates.every(({ row, map, checkbox, target }) =>
            checked.has(checkbox) && checkboxEnabled(checkbox) &&
            checkbox.form === button.form && rowMatchesTarget(row, map, target)
        );
    }

    function submitSelected(button, candidates) {
        let status = "portal_declined";
        let confirmations = 0;
        let accepted = false;
        let submitEvent;
        const form = button.form;
        const confirm = pageWindow.confirm;
        if (typeof confirm !== "function") return "confirmation_unavailable";

        const canSubmit = () => {
            const state = getAlreadyRegisteredState();
            const credits = candidates.reduce((sum, { target }) => sum + target.credits, 0);
            return findRegisterButton() === button && button.form === form &&
                selectionIsIntact(button, candidates) && state.registeredSchedulesKnown && state.registeredCreditsKnown &&
                credits <= state.creditBudget && candidates.every(({ target }) =>
                    !state.done.has(target.code) && !state.occupiedSchedules.some(({ time }) =>
                        schedulesConflict(time, target.time)));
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

    function registerPlannedCourses(expectedSections) {
        const blocked = registrationBlockReason();
        if (blocked) return { status: blocked };
        if (readRegistrationAttempt()) return { status: "awaiting_receipt" };

        const plan = selectTargets();
        if (plan.status !== "ok") return plan;
        const sections = plan.selected.map(sectionKey);
        if (expectedSections && sections.join("\n") !== expectedSections.join("\n")) {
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
                status = submitSelected(button, plan.candidates);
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
        awaiting_receipt: "Check Kết quả ĐKHP for 26-27 / 2 before clearing this attempt.",
        submission_requested: "Registration was sent through the Portal form. Check Kết quả ĐKHP for the outcome.",
        ambiguous_submit: "Check Kết quả ĐKHP before repeating the submission.",
        portal_declined: "The portal canceled or declined the submission. Review its message.",
        receipt_storage_unavailable: "Browser storage could not record the attempt. The form was stopped.",
        unknown_registered_credits: "The registered-credit total could not be verified.",
        unknown_registered_schedule: "The full timetable of existing registrations could not be verified.",
        no_active_table: "The eligible-class tables have no selectable rows.",
        incomplete_main_plan: "No complete plan is available. Check unlisted or changed sections and required lab/exercise groups in the portal.",
        credit_limited: "The remaining targets exceed the verified credit budget.",
        portal_rejected: "A planned class could not be selected. Review the portal’s eligibility message.",
        manual_selection: "Your existing selections were preserved. Clear them to apply the displayed plan.",
        rollback_failed: "Review the checked boxes in the portal before taking another action.",
        selection_changed: "The displayed timetable changed. Review the refreshed plan before registering.",
        all_done: "The portal lists every configured course as registered.",
    };

    function describeCourses(options) {
        return [...options].sort((a, b) => {
            const first = parseTimeSlots(a.time)[0];
            const second = parseTimeSlots(b.time)[0];
            return first.day - second.day || first.start - second.start;
        }).map(item => [item.code, item.cls, item.time].join(" · ")).join("\n");
    }

    function renderRegistrationPanel(notice) {
        const resultsButton = makeButton("Official results", () => {
            location.assign("/SinhVien.aspx?pid=212");
        });
        const captchaInput = document.getElementById(DKHP_CAPTCHA_INPUT_ID);
        const portalControls = captchaInput
            ? [makeButton("Go to CAPTCHA", () => captchaInput.focus()), resultsButton]
            : [resultsButton];
        const verifiedTerm = hasExpectedPortalTerm();
        const portalState = verifiedTerm ? getAlreadyRegisteredState() : null;
        const attempt = readRegistrationAttempt();
        const attemptConfirmed = attempt?.sections && portalState &&
            attempt.sections.every(section => portalState.registeredSections.has(section));

        if (attemptConfirmed) {
            try { clearRegistrationAttempt(); } catch { /* Results still confirm the sections. */ }
            setBadge("The registered-class table matches the submitted sections. Review the official results.");
            setControls(...portalControls);
            return;
        }

        if (attempt) {
            const clearAttempt = makeButton("Clear attempt", () => {
                if (!window.confirm("Have you checked Kết quả ĐKHP for Semester 2, 2026–2027?")) return;
                try {
                    clearRegistrationAttempt();
                } catch {
                    setBadge(REGISTRATION_MESSAGES.receipt_storage_unavailable);
                    return;
                }
                renderRegistrationPanel();
            });
            setBadge([notice, REGISTRATION_MESSAGES.awaiting_receipt].filter(Boolean).join("\n"));
            setControls(...portalControls, clearAttempt);
            return;
        }

        const blocked = registrationBlockReason();
        const plan = blocked ? null : selectTargets();
        const summary = "10 target courses · 16 credits. ETC10018 and ETC10190 were absent from the Semester 2 catalog.";
        const details = plan && plan.status !== "all_done"
            ? plan.selected
            : MAIN_TARGET_COURSES.map(course => ({ code: course.code, ...course.options[0] }));
        const missing = plan?.leftCourses.filter(course => !plan.selected.some(item => item.code === course.code));
        const stateText = [
            summary,
            notice,
            REGISTRATION_MESSAGES[blocked || plan?.status],
            portalState ? "Portal registrations " + portalState.done.size + "/10 · " +
                portalState.creditBudget + " credits available under the applicable limits." : "",
            missing?.length ? "Outside this preview: " + missing.map(course => course.code).join(", ") : "",
        ].filter(Boolean).join("\n");

        const preview = makeButton("Preview", () => {
            setBadge([stateText, describeCourses(details)].filter(Boolean).join("\n\n"));
            preview.disabled = true;
        });
        const register = makeButton("Register planned courses and confirm", async event => {
            if (!event.isTrusted || register.disabled || plan?.status !== "ok") return;
            register.disabled = true;
            const perform = () => registerPlannedCourses(plan.selected.map(sectionKey));
            let result;
            try {
                result = navigator.locks
                    ? await navigator.locks.request(ATTEMPT_KEY, perform)
                    : perform();
            } catch {
                result = { status: "selection_changed" };
            }
            renderRegistrationPanel(REGISTRATION_MESSAGES[result.status]);
        }, true);
        register.disabled = plan?.status !== "ok";
        // Display the exact actionable plan before offering the registration button.
        const contents = plan?.status === "ok"
            ? [stateText, describeCourses(details), "This button submits these exact sections and answers the Portal’s registration confirmation."]
            : [stateText];
        if (plan?.status === "ok") preview.disabled = true;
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
        return Boolean(
            document.getElementById(DKHP_CAPTCHA_INPUT_ID) ||
            document.getElementById("ctl00_ContentPlaceHolder1_imgCaptcha") ||
            document.getElementById("ctl00_ContentPlaceHolder1_btnVaoDKHP")
        );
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
            setBadge("Enter your student username and password in the portal form or choose a saved account from Edge Password Manager.");
            username.focus();
        });
        const loginForm = makeButton("Log in with Portal", event => {
            if (!event.isTrusted || !checkboxEnabled(login) || !login.getClientRects().length) return;
            login.focus();
            login.click();
        }, true);
        loginForm.disabled = !checkboxEnabled(login);
        const clear = makeButton("Delete legacy credentials", () => {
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
            if (event.defaultPrevented || event.submitter !== login) return;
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

    function sameOriginPortalUrl(href, pathname) {
        if (!href) return null;
        try {
            const url = new URL(href, location.href);
            return url.origin === location.origin && url.pathname.toLowerCase() === pathname.toLowerCase() &&
                !url.username && !url.password ? url : null;
        } catch {
            return null;
        }
    }

    function signedInRegistrationGroup() {
        if (!/^\/Default\.aspx$/i.test(location.pathname)) return null;
        const page = new URL(location.href).searchParams.get("pid");
        if (page !== null && page !== "62") return null;
        const signedIn = Array.from(document.querySelectorAll("#user_tools a[href]"))
            .some(link => sameOriginPortalUrl(link.getAttribute("href"), "/Logoff.aspx"));
        if (!signedIn) return null;
        const group = document.querySelector('#ctl00_pnlCenter a[id="13"]');
        return norm(group?.textContent) === "DANG KY HOC PHAN" ? group : null;
    }

    function showDashboardRegistration(group) {
        const content = document.getElementById("ctl00_pnlCenter");
        const open = () => {
            shortcut.disabled = true;
            const navigate = () => {
                const link = content.querySelector('a[id="157"][href]');
                const url = sameOriginPortalUrl(link?.getAttribute("href"), REGISTRATION_PATH);
                if (!url || url.search || url.hash) return false;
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
            observer.observe(content, { childList: true, subtree: true });
            setBadge("Opening the Portal’s course registration group.");
            group.click();
            if (navigate()) {
                observer.disconnect();
                clearTimeout(timeout);
            }
        };
        const shortcut = makeButton("Open course registration", open, true);
        setBadge("Open course registration and complete any CAPTCHA shown by the Portal.");
        setControls(shortcut);
        if (takeRegistrationIntent()) open();
    }

    function watchRegistrationCaptcha() {
        const content = document.getElementById("content");
        if (captchaObserver || !content || !hasDKHPCaptchaGate()) return;
        // The typical Portal form posts back. Also refresh when a verified gateway updates in place.
        captchaObserver = new MutationObserver(() => {
            if (hasDKHPCaptchaGate() || !getPortalTerm()) return;
            captchaObserver.disconnect();
            captchaObserver = null;
            renderRegistrationPanel();
        });
        captchaObserver.observe(content, { childList: true, subtree: true });
    }

    function main() {
        if (!isLivePortalOrigin()) return;
        const username = document.getElementById(USERNAME_ID);
        const password = document.getElementById(PASSWORD_ID);
        const login = document.getElementById(LOGIN_ID);
        if (username?.type === "text" && password?.type === "password" && login?.type === "submit" &&
            username.form && username.form === password.form && username.form === login.form) {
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
        if (/\/DangKyHocPhan\.aspx$/i.test(location.pathname) ||
            document.getElementById(REGISTRATION_INFO_ID) || hasDKHPCaptchaGate()) {
            if (/^\/DangKyHocPhan\.aspx$/i.test(location.pathname)) takeRegistrationIntent();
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
