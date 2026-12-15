const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const scriptPath = path.join(__dirname, "..", "tricker", "HCMUS Auto DKHP - HK3 23TC Safe-2.0.user.js");
const source = fs.readFileSync(scriptPath, "utf8");
const instrumented = source.replace(/\}\)\(\);\s*$/, `
    globalThis.registrationTest = { MAIN_TARGET_COURSES, CONFIG_ERRORS, canonicalSchedule,
        schedulesConflict, isRegistrationOpen, isLivePortalOrigin };
})();`);
assert.notEqual(instrumented, source, "The harness must instrument the userscript's closing scope.");

const portalId = "ctl00_ContentPlaceHolder1";
const registrationId = `${portalId}_ViewThongTinDangKy1`;
const badgeId = "hcmus-auto-dkhp-badge-text";
const nativeRegisterId = `${registrationId}_btnDangKy`;
const nativeLoginId = `${portalId}_btnLogin`;
const officialQuestion = "Bạn thực sự muốn đăng ký những lớp đã chọn?";
const inWindow = "2026-12-10T10:00:00+07:00";
const expectedCourses = {
    ETC00081: 1, ETC10006: 1, ETC10008: 1, ETC10010: 1, ETC10017: 3,
    ETC10124: 2, ETC10125: 1, ETC10191: 2, ETC10207: 1, MTH00004: 3,
};
const offeredSections = {
    ETC00081: { "26DTV_DKD1": "T2(7-12)", "26DTV_DKD2": "T7(7-12)", "26DTV_DKD3": "T7(1-6)" },
    ETC10006: { "25DTV_DKD1": "T5(1-6)", "25DTV_DKD2": "T5(7-12)", "25DTV_DKD3": "T6(1-6)" },
    ETC10008: { "25DTV_DKD1": "T6(1-6)", "25DTV_DKD2": "T4(1-6)", "25DTV_DKD3": "T4(7-12)" },
    ETC10010: { "25DTV_DKD1": "T7(1-6)", "25DTV_DKD2": "T7(7-12)", "25DTV_DKD3": "T2(1-6)" },
    ETC10017: { "24DTV_DKD1": "T2(7-12)", "24DTV_DKD2": "T4(7-12)", "24DTV_DKD3": "T3(1-6)" },
    ETC10124: { "24DTV_DKD1": "T3(1-3)", "24DTV_DKD2": "T3(4-6)", "24DTV_DKD3": "T3(7-9)" },
    ETC10125: { "24DTV_DKD2": "T3(7-12)", "24DTV_DKD3": "T6(1-6)", "24DTV_DKDA": "T3(7-9)", "24DTV_DKDB": "T3(10-12)" },
    ETC10191: { "24DTV_DKD1": "T2(4-6)", "24DTV_DKD2": "T5(7-9)", "24DTV_DKD3": "T2(4-6)" },
    ETC10207: { "24DTV_DKD2": "T6(7-12)", "24DTV_DKD3": "T5(7-12)", "24DTV_DKDA": "T3(7-9)", "24DTV_DKDB": "T3(10-12)" },
    MTH00004: { "26DTV_DKD1": "T2(1-6)", "26DTV_DKD2": "T4(7-12)", "26DTV_DKD3": "T4(1-6)" },
};

function matchesPart(element, selector) {
    const parts = selector.match(/^(\*|[\w-]+)?(?:#([\w-]+))?(?:\.([\w-]+))?((?:\[[^\]]+\])*)(?::(checked|disabled))?$/);
    assert.ok(parts, `Unsupported fixture selector: ${selector}`);
    const [, tag, id, className, attributes, state] = parts;
    if (tag && tag !== "*" && element.tagName.toLowerCase() !== tag.toLowerCase()) return false;
    if (id && element.id !== id) return false;
    if (className && !element.className.split(/\s+/).includes(className)) return false;
    if (state && !element[state]) return false;
    return Array.from(attributes.matchAll(/\[([\w-]+)(?:([*^$]?=)['"]?([^'"\]]*)['"]?)?\]/g))
        .every(([, attribute, operation, expected]) => {
            const actual = element.getAttribute(attribute);
            if (actual == null) return false;
            switch (operation) {
                case "=": return actual === expected;
                case "*=": return actual.includes(expected);
                case "^=": return actual.startsWith(expected);
                case "$=": return actual.endsWith(expected);
                default: return true;
            }
        });
}

function matches(element, selector) {
    const parts = selector.trim().split(/\s+/);
    if (!matchesPart(element, parts.pop())) return false;
    let ancestor = element.parentElement;
    while (parts.length) {
        const part = parts.pop();
        while (ancestor && !matchesPart(ancestor, part)) ancestor = ancestor.parentElement;
        if (!ancestor) return false;
        ancestor = ancestor.parentElement;
    }
    return true;
}

class Element {
    constructor(tag, attrs = {}, text = "") {
        this.tagName = tag.toUpperCase();
        this.children = [];
        this.attributes = new Map();
        this.events = new Map();
        this.style = {};
        this.id = "";
        this.className = "";
        this.value = "";
        this.checked = false;
        this.disabled = false;
        this.hidden = false;
        this.textContent = text;
        Object.assign(this, attrs);
    }

    get textContent() { return this.text + this.children.map(child => child.textContent).join(""); }
    set textContent(value) { this.text = value; this.children = []; }
    get parentNode() { return this.parentElement; }
    get isConnected() { return Boolean(this.closest("body")); }
    get form() { return this.closest("form"); }
    get cells() { return this.children.filter(child => ["TD", "TH"].includes(child.tagName)); }
    getClientRects() {
        return this.isConnected && !this.hidden && !this.parentElement?.closest("[hidden]") ? [{}] : [];
    }

    append(...elements) {
        for (const element of elements) this.appendChild(element);
    }
    appendChild(element) {
        if (typeof element === "string") element = new Element("span", {}, element);
        element.parentElement = this;
        this.children.push(element);
        return element;
    }
    replaceChildren(...elements) {
        for (const child of this.children) child.parentElement = null;
        this.children = [];
        this.append(...elements);
    }
    remove() {
        const parent = this.parentElement;
        if (parent) parent.children.splice(parent.children.indexOf(this), 1);
        this.parentElement = null;
    }

    setAttribute(name, value) { this.attributes.set(name, String(value)); }
    getAttribute(name) {
        if (this.attributes.has(name)) return this.attributes.get(name);
        const key = name === "class" ? "className" : name;
        return Object.hasOwn(this, key) && this[key] !== false && this[key] !== "" ? String(this[key]) : null;
    }
    contains(element) { return this === element || this.children.some(child => child.contains(element)); }
    matches(selector) { return matches(this, selector); }
    closest(selector) {
        return matches(this, selector) ? this : this.parentElement?.closest(selector) ?? null;
    }
    querySelectorAll(selectors) {
        const list = selectors.split(",").map(selector => selector.trim());
        const descendants = [];
        const visit = parent => parent.children.forEach(child => {
            if (list.some(selector => matches(child, selector))) descendants.push(child);
            visit(child);
        });
        visit(this);
        return descendants;
    }
    querySelector(selectors) { return this.querySelectorAll(selectors)[0] ?? null; }

    addEventListener(name, handler) {
        const handlers = this.events.get(name) ?? [];
        this.events.set(name, [...handlers, handler]);
    }
    removeEventListener(name, handler) {
        this.events.set(name, (this.events.get(name) ?? []).filter(item => item !== handler));
    }
    dispatchEvent(event) {
        event.target ||= this;
        event.currentTarget = this;
        const result = [...(this.events.get(event.type) ?? []), this[`on${event.type}`]]
            .filter(Boolean).map(handler => handler.call(this, event));
        return Promise.all(result);
    }
    click() {
        if (this.disabled) return Promise.resolve();
        if (this.type === "checkbox") {
            if (this.rejectCheck && !this.checked) return Promise.resolve();
            this.checked = !this.checked;
        }
        return this.dispatchEvent(new FixtureEvent("click", { isTrusted: true }));
    }
    focus() { this.focused = true; }
    showModal() { this.open = true; }
    close() { this.open = false; this.dispatchEvent(new FixtureEvent("close")); }
}

class FixtureEvent {
    constructor(type, options = {}) { this.type = type; Object.assign(this, options); }
    preventDefault() { this.defaultPrevented = true; }
    stopPropagation() {}
}

function createPage({
    timestamp = inWindow, url = "https://new-portal1.hcmus.edu.vn/DangKyHocPhan.aspx",
    stored = new Map(), shared = new Map(), allowConfirm = true, storageError = false,
    tampermonkey = true, lockAvailable = true,
} = {}) {
    let clock = Date.parse(timestamp);
    const body = new Element("body");
    const document = {
        title: "HCMUS - Đăng Ký Học Phần", readyState: "loading", body,
        documentElement: body,
        addEventListener: body.addEventListener.bind(body),
        querySelectorAll: body.querySelectorAll.bind(body),
        querySelector: body.querySelector.bind(body),
        createElement: tag => new Element(tag),
        createTextNode: text => new Element("span", {}, text),
        getElementById: id => body.querySelector(`#${id}`),
        get forms() { return body.querySelectorAll("form"); },
    };
    const dialogs = [];
    const nativeConfirm = message => { dialogs.push(message); return allowConfirm; };
    const window = {
        addEventListener: () => {}, confirm: nativeConfirm,
        getComputedStyle: element => ({ display: element.hidden ? "none" : "block", visibility: "visible" }),
        dkhpInfo: { SoTCDaDK: 0, SoTCToiDa: 25 },
    };
    let reloads = 0;
    const location = new URL(url);
    location.reload = () => { reloads += 1; };
    const navigations = [];
    location.assign = value => { navigations.push(new URL(value, location).href); };
    const scheduled = [];
    const observers = new Set();
    const navigator = {
        locks: {
            async request(name, options, task) {
                assert.equal(options.ifAvailable, true);
                return task(lockAvailable ? { name } : null);
            },
        },
    };
    Object.assign(window, { document, location, navigator });
    const userscriptStorage = tampermonkey ? {
        GM_getValue: (key, fallback) => shared.has(key) ? shared.get(key) : fallback,
        GM_setValue(key, value) {
            if (storageError) throw new Error("Synthetic storage denial");
            shared.set(key, value);
        },
        GM_deleteValue: key => shared.delete(key),
    } : {};
    const context = vm.createContext({
        console: { log() {}, warn() {}, error() {} }, document, window, unsafeWindow: window,
        navigator, location, URL, URLSearchParams, HTMLElement: Element, HTMLInputElement: Element,
        Date: class extends Date { static now() { return clock; } }, Event: FixtureEvent,
        getComputedStyle: window.getComputedStyle,
        MutationObserver: class {
            constructor(callback) { this.callback = callback; }
            observe() { observers.add(this); }
            disconnect() { observers.delete(this); }
        },
        setTimeout: callback => scheduled.push(callback), clearTimeout() {},
        setInterval: callback => scheduled.push(callback), clearInterval() {},
        localStorage: {
            getItem: key => stored.get(key) ?? null,
            setItem(key, value) {
                if (storageError) throw new Error("Synthetic storage denial");
                stored.set(key, value);
            },
            removeItem: key => stored.delete(key),
        },
        ...userscriptStorage,
    });
    vm.runInContext(instrumented, context, { filename: scriptPath });
    return {
        api: context.registrationTest, body, document, window, location, nativeConfirm, dialogs,
        scheduled, navigations, get reloads() { return reloads; },
        setClock: value => { clock = Date.parse(value); },
        async deliverMutations(records) {
            for (const observer of [...observers]) await observer.callback(records, observer);
        },
        button: fragment => body.querySelectorAll("button").find(button =>
            button.textContent.toLowerCase().includes(fragment.toLowerCase())),
        badge: () => document.getElementById(badgeId)?.textContent ?? "",
        async boot() {
            document.readyState = "complete";
            await body.dispatchEvent(new FixtureEvent("DOMContentLoaded"));
            const startupTasks = scheduled.splice(0);
            for (const callback of startupTasks) await callback();
        },
    };
}

const checkboxIds = {
    tbDSLopMo: "rptLopMoDKHP", tbDSLopHocLai: "rptLopHocLaiDKHP",
    tbDSLopCaiThienDiem: "rptLopCaiThienDiem", tbDSDaDK: "rptLopDaDK",
    tbDSLopDaiCuong: "rptLopDaiCuong",
};

function createSectionTable(id, offerings) {
    const table = new Element("table", { id, className: id === "tbDSDaDK" ? "" : "dkhp-lop-dangky" });
    const header = new Element("tr");
    header.append(...["Chọn", "Mã MH", "Tên Môn Học", "Tên Lớp", "Số TC", "Lịch Học", "Sĩ số", "Đã ĐK", "TH", "BT", "Địa điểm"]
        .map(label => new Element("th", {}, label)));
    const thead = new Element("thead");
    const tbody = new Element("tbody");
    thead.append(header);
    table.append(thead, tbody);
    const fields = offerings.map((offering, index) => {
        const row = new Element("tr");
        const control = `ctl${String(index + 1).padStart(2, "0")}`;
        const repeater = checkboxIds[id];
        const suffix = id === "tbDSDaDK" ? "cbHuyDK" : "cbDK";
        const inputId = `${registrationId}_${repeater}_${control}`;
        const inputName = `ctl00$ContentPlaceHolder1$ViewThongTinDangKy1$${repeater}$${control}`;
        const checkbox = new Element("input", {
            type: "checkbox",
            id: `${inputId}_${suffix}`,
            name: offering.submitName ?? `${inputName}$${suffix}`,
            checked: Boolean(offering.checked), disabled: Boolean(offering.disabled),
            rejectCheck: Boolean(offering.rejected), hidden: Boolean(offering.hidden),
        });
        const cells = ["", offering.code, "Synthetic course", offering.cls, String(offering.credits), offering.time,
            String(offering.capacity ?? 40), String(offering.enrolled ?? 0), "", "", offering.campus ?? "NVC"]
            .map(value => new Element("td", {}, value));
        cells[0].append(checkbox);
        if (id !== "tbDSDaDK") {
            for (const [key, count] of [["hdfSoLopBT", offering.exerciseGroups], ["hdfSoLopTH", offering.labGroups]]) {
                cells[0].append(new Element("input", {
                    type: "hidden", id: `${inputId}_${key}`, name: `${inputName}$${key}`, value: String(count ?? 0),
                }));
            }
        }
        row.append(...cells);
        tbody.append(row);
        return { ...offering, checkbox, row };
    });
    return { table, fields };
}

function setupRegistration(page, {
    choices = course => course.options, modify = row => row, registered = [], registeredCredits,
    creditLimit = 25, year = "26-27", semester = "2", withoutRegister = false,
    hiddenRegister = false, disabledRegister = false, captcha = false, attemptsAreAmbiguous = false,
    formAction = "/DangKyHocPhan.aspx", handler = "return checkBeforeInsert();",
    confirmationQuestions = [officialQuestion], beforeConfirm = () => {}, beforeSubmit = () => {},
    afterSubmit = () => {},
} = {}) {
    const form = new Element("form", { id: "aspnetForm", method: "post", action: formAction });
    const section = new Element("div", { id: `${registrationId}_div_DKHPMain` });
    const context = new Element("div", { id: `${registrationId}_div_ThongTinDK` });
    context.append(new Element("div", { className: "box-info-1" }, `Năm học: ${year}, Học kỳ: ${semester}`));
    const rows = Object.entries(offeredSections).flatMap(([code, sections]) => {
        const credits = expectedCourses[code];
        const options = Object.entries(sections).map(([cls, time]) => ({ cls, time }));
        return choices({ code, credits, options }).map(option => modify({ ...option, code, credits }));
    });
    const available = createSectionTable("tbDSLopMo", rows);
    const prior = createSectionTable("tbDSDaDK", registered);
    const submit = new Element("input", {
        id: nativeRegisterId, type: "submit", name: "ctl00$ContentPlaceHolder1$ViewThongTinDangKy1$btnDangKy",
        hidden: hiddenRegister, disabled: disabledRegister, onclick: handler,
    });
    const state = { calls: 0, submittedBatches: [] };
    submit.click = () => {
        state.calls += 1;
        beforeConfirm();
        if (!confirmationQuestions.every(question => page.window.confirm(question))) return;
        beforeSubmit();
        const event = new FixtureEvent("submit", { submitter: submit, bubbles: true, cancelable: true });
        form.dispatchEvent(event);
        afterSubmit(event);
        if (event.defaultPrevented) return;
        if (attemptsAreAmbiguous) throw new Error("Synthetic failure after the form started submitting");
        state.submittedBatches.push(available.fields.filter(row => row.checkbox.checked)
            .map(({ code, cls, time, credits }) => ({ code, cls, time, credits })));
    };
    section.append(prior.table, available.table);
    if (!withoutRegister) section.append(submit);
    form.append(context, section);
    if (captcha) form.append(
        new Element("input", { id: `${portalId}_txtCaptcha`, value: "FIXTURE" }),
        new Element("img", { id: `${portalId}_imgCaptcha` }),
        new Element("input", { id: `${portalId}_btnVaoDKHP`, type: "submit" }),
    );
    page.body.append(form);
    page.window.dkhpInfo = {
        SoTCDaDK: registeredCredits ?? registered.reduce((sum, item) => sum + item.credits, 0),
        SoTCToiDa: creditLimit,
    };
    return { state, rows: available.fields, submit, form };
}

function getRegistrationButton(page) {
    return page.button("Register planned courses");
}

function setupOfficialResults(page, sections, { headingSemester = "2" } = {}) {
    const table = new Element("table", { id: "tbSVKQ" });
    const header = new Element("tr");
    header.append(...["Mã MH", "Tên Môn Học", "Lớp/Nhóm", "Loại ĐK", "Loại", "Lịch Học", "Tuần bắt đầu"]
        .map(label => new Element("th", {}, label)));
    const thead = new Element("thead");
    const tbody = new Element("tbody");
    thead.append(header);
    for (const { code, cls, time } of sections) {
        const row = new Element("tr");
        row.append(...[code, "Synthetic course", cls, "Mới", "LT", time, "1"]
            .map(value => new Element("td", {}, value)));
        tbody.append(row);
    }
    table.append(thead, tbody);
    page.body.append(new Element("h1", {}, `Kết Quả Đăng Ký Học Phần 26-27/HK${headingSemester}`),
        new Element("input", { type: "text", value: "2" }), table);
}

test("configuration covers the ten outstanding offered courses and all 32 audited sections", () => {
    const { api } = createPage();
    assert.deepEqual([...api.CONFIG_ERRORS], []);
    const actual = Object.fromEntries(api.MAIN_TARGET_COURSES.map(course => [course.code, course.credits]));
    assert.deepEqual(actual, expectedCourses);
    for (const course of api.MAIN_TARGET_COURSES) {
        assert.deepEqual(Object.fromEntries(course.options.map(option => [option.cls, option.time])), offeredSections[course.code]);
    }
    assert.equal(api.MAIN_TARGET_COURSES.flatMap(course => course.options).length, 32);
    assert.equal(Object.values(actual).reduce((sum, credits) => sum + credits, 0), 16);
});

test("opens at 09:00 ICT in both published windows and closes at 21:00", () => {
    const { api } = createPage();
    for (const [start, end] of [["2026-12-10", "2026-12-11"], ["2027-01-07", "2027-01-08"]]) {
        assert.equal(api.isRegistrationOpen(Date.parse(`${start}T08:59:59+07:00`)), false);
        assert.equal(api.isRegistrationOpen(Date.parse(`${start}T09:00:00+07:00`)), true);
        assert.equal(api.isRegistrationOpen(Date.parse(`${end}T20:59:59+07:00`)), true);
        assert.equal(api.isRegistrationOpen(Date.parse(`${end}T21:00:00+07:00`)), false);
    }
});

test("accepts all exact HTTPS portal hosts and rejects lookalikes and HTTP", () => {
    for (let number = 1; number <= 20; number += 1) {
        const page = createPage({ url: `https://new-portal${number}.hcmus.edu.vn/` });
        assert.equal(page.api.isLivePortalOrigin(), true);
    }
    for (const url of ["http://new-portal1.hcmus.edu.vn/", "https://new-portal21.hcmus.edu.vn/",
        "https://new-portal1.hcmus.edu.vn.example.com/", "https://example.com/"]) {
        assert.equal(createPage({ url }).api.isLivePortalOrigin(), false, url);
    }
});

test("checks overlapping periods and rejects a partially unreadable timetable", () => {
    const { api } = createPage();
    assert.equal(api.canonicalSchedule("T3(7-9); T2(1-3)"), api.canonicalSchedule("T2(1-3); T3(7-9)"));
    assert.equal(api.canonicalSchedule("T3(7-9); lịch bổ sung"), null);
    assert.equal(api.schedulesConflict("T3(7-9)", "T3(9-12)"), true);
    assert.equal(api.schedulesConflict("T3(7-9)", "T3(10-12)"), false);
    assert.equal(api.schedulesConflict("T3(7-9)", "T4(7-9)"), false);
});

test("page load and preview leave native controls untouched, then one click submits the full plan", async () => {
    const page = createPage();
    const registration = setupRegistration(page);
    await page.boot();
    assert.equal(registration.state.calls, 0);
    assert.equal(registration.rows.some(row => row.checkbox.checked), false);
    const preview = page.button("Preview");
    assert.ok(preview, "A preview control must be available.");
    await preview.click();
    assert.equal(registration.state.calls, 0);
    assert.equal(registration.rows.some(row => row.checkbox.checked), false);

    const register = getRegistrationButton(page);
    assert.ok(register && !register.disabled);
    await register.click();
    assert.deepEqual(page.dialogs, []);
    assert.equal(page.window.confirm, page.nativeConfirm);
    assert.equal(registration.state.calls, 1);
    const [sections] = registration.state.submittedBatches;
    assert.equal(sections.length, 10);
    assert.deepEqual(Object.fromEntries(sections.map(row => [row.code, row.credits])), expectedCourses);
    for (const [index, section] of sections.entries()) {
        assert.equal(sections.slice(index + 1).some(other => page.api.schedulesConflict(section.time, other.time)), false);
    }
    assert.equal(sections.some(section => section.time.startsWith("T7(")), false);
    for (let day = 2; day <= 6; day += 1) {
        const meetings = sections.filter(section => section.time.startsWith(`T${day}(`));
        assert.ok(meetings.length);
        const ordered = meetings.map(({ time }) => {
            const [, first, last] = /\((\d+)-(\d+)\)$/.exec(time);
            return { first: Number(first), last: Number(last) };
        }).sort((a, b) => a.first - b.first);
        assert.ok(ordered.slice(1).every((meeting, index) => ordered[index].last + 1 === meeting.first));
    }
    await getRegistrationButton(page)?.click();
    assert.equal(registration.state.calls, 1);
    assert.equal(page.reloads, 0);
});

test("an unexpected native question is declined during an assisted attempt", async () => {
    const stored = new Map();
    const shared = new Map();
    const page = createPage({ allowConfirm: false, stored, shared });
    const differentQuestion = "Bạn thực sự muốn hủy đăng ký những lớp đã chọn?";
    const registration = setupRegistration(page, { confirmationQuestions: [differentQuestion] });
    await page.boot();
    const register = getRegistrationButton(page);
    assert.ok(register && !register.disabled);
    await register.click();
    assert.deepEqual(page.dialogs, []);
    assert.equal(registration.state.calls, 1);
    assert.deepEqual(registration.state.submittedBatches, []);
    assert.equal(page.window.confirm, page.nativeConfirm);
    assert.equal(registration.rows.some(row => row.checkbox.checked), false);
    assert.equal(stored.size + shared.size, 0);
    await registration.submit.click();
    assert.deepEqual(page.dialogs, [differentQuestion]);
});

test("registration requires a trusted click and the verified Portal form handler", async t => {
    await t.test("script-dispatched clicks cannot initiate registration", async () => {
        const page = createPage();
        const { state } = setupRegistration(page);
        await page.boot();
        await getRegistrationButton(page).dispatchEvent(new FixtureEvent("click", { isTrusted: false }));
        assert.equal(state.calls, 0);
    });
    for (const options of [
        { handler: "return somethingElse();" },
        { formAction: "https://example.com/DangKyHocPhan.aspx" },
        { formAction: "/SinhVien.aspx" },
    ]) {
        await t.test(JSON.stringify(options), async () => {
            const page = createPage();
            const { state } = setupRegistration(page, options);
            await page.boot();
            assert.equal(getRegistrationButton(page).disabled, true);
            assert.equal(state.calls, 0);
        });
    }
});

test("native validation must reach exactly one matching confirmation before a normal submit", async t => {
    for (const [label, options, pending] of [
        ["unexpected second question", { confirmationQuestions: [officialQuestion, officialQuestion] }, true],
        ["missing confirmation", { confirmationQuestions: [] }, false],
        ["later native validation decline", { afterSubmit: event => event.preventDefault() }, true],
    ]) {
        await t.test(label, async () => {
            const shared = new Map();
            const page = createPage({ shared });
            const { state } = setupRegistration(page, options);
            await page.boot();
            await getRegistrationButton(page).click();
            assert.equal(state.calls, 1);
            assert.deepEqual(state.submittedBatches, []);
            assert.equal(shared.size, Number(pending));
            assert.equal(page.window.confirm, page.nativeConfirm);
        });
    }
});

test("confirmation rechecks local window, selections and the current credit budget", async t => {
    for (const [label, change, pending] of [
        ["window closes before confirmation", page => page.setClock("2026-12-11T21:00:00+07:00"), false],
        ["Portal reduces the credit limit", page => { page.window.dkhpInfo.SoTCToiDa = 15; }, false],
        ["a course is unchecked before confirmation", (page, rows) => { rows.find(row => row.checkbox.checked).checkbox.checked = false; }, false],
        ["a course is unchecked after confirmation", (page, rows) => { rows.find(row => row.checkbox.checked).checkbox.checked = false; }, true],
    ]) {
        await t.test(label, async () => {
            const shared = new Map();
            const page = createPage({ shared });
            const mutate = () => change(page, registration.rows);
            const registration = setupRegistration(page, pending ? { beforeSubmit: mutate } : { beforeConfirm: mutate });
            await page.boot();
            await getRegistrationButton(page).click();
            assert.equal(registration.state.calls, 1);
            assert.deepEqual(registration.state.submittedBatches, []);
            assert.equal(shared.size, Number(pending));
            assert.equal(page.window.confirm, page.nativeConfirm);
        });
    }
});

test("a shared receipt blocks another official host after an ambiguous native button click", async () => {
    const shared = new Map();
    const first = createPage({ shared });
    const registration = setupRegistration(first, { attemptsAreAmbiguous: true });
    await first.boot();
    await getRegistrationButton(first).click();
    assert.equal(registration.state.calls, 1);
    assert.deepEqual(registration.state.submittedBatches, []);
    assert.equal(shared.size, 1);
    const second = createPage({ url: "https://new-portal2.hcmus.edu.vn/DangKyHocPhan.aspx", shared });
    const afterReload = setupRegistration(second);
    await second.boot();
    await getRegistrationButton(second)?.click();
    assert.equal(afterReload.state.calls, 0);
    assert.equal(second.button("Clear attempt"), undefined);
    assert.ok(second.button("Official results"));
});

test("only the official results for the loaded term can reconcile the exact pending batch", async () => {
    const stored = new Map();
    const sourcePage = createPage({ stored, tampermonkey: false });
    const original = setupRegistration(sourcePage);
    await sourcePage.boot();
    await getRegistrationButton(sourcePage).click();
    const [enrolled] = original.state.submittedBatches;
    assert.equal(enrolled.length, 10);
    assert.equal(stored.size, 1);
    const [receipt] = stored.values();
    assert.deepEqual(Object.keys(JSON.parse(receipt)), ["sections"]);

    const registeredView = createPage({ stored, tampermonkey: false });
    setupRegistration(registeredView, { registered: enrolled });
    await registeredView.boot();
    assert.match(registeredView.badge(), /official results/i);
    assert.equal(stored.size, 1);
    assert.equal(getRegistrationButton(registeredView), undefined);

    const resultsUrl = "https://new-portal4.hcmus.edu.vn/SinhVien.aspx?pid=212";
    const wrongTerm = createPage({ url: resultsUrl, stored, tampermonkey: false });
    setupOfficialResults(wrongTerm, enrolled, { headingSemester: "1" });
    await wrongTerm.boot();
    assert.match(wrongTerm.badge(), /use the Portal’s Xem button/);
    assert.equal(wrongTerm.button("Clear attempt"), undefined);
    assert.equal(stored.size, 1);

    const changedSchedule = createPage({ url: resultsUrl, stored, tampermonkey: false });
    setupOfficialResults(changedSchedule, [{ ...enrolled[0], time: "T4(1-2)" }, ...enrolled.slice(1)]);
    await changedSchedule.boot();
    assert.ok(changedSchedule.button("Clear attempt"));
    assert.match(changedSchedule.badge(), /match 9 of 10/);
    assert.equal(stored.size, 1);
    await changedSchedule.button("Clear attempt").dispatchEvent(new FixtureEvent("click", { isTrusted: false }));
    assert.equal(stored.size, 1);
    assert.equal(changedSchedule.dialogs.length, 0);

    const confirmed = createPage({ url: resultsUrl, stored, tampermonkey: false });
    setupOfficialResults(confirmed, enrolled);
    await confirmed.boot();
    assert.match(confirmed.badge(), /Official results for 26-27 \/ 2 confirm all 10/);
    assert.equal(stored.size, 0);
    assert.equal(getRegistrationButton(confirmed), undefined);
});

test("a stale results tab cannot clear a different pending batch", async () => {
    const key = "hcmus-dkhp-hk2-2627:submission";
    const shared = new Map([[key, JSON.stringify({ sections: ["SYN12345|LABA|2:1-2"] })]]);
    const page = createPage({ url: "https://new-portal4.hcmus.edu.vn/SinhVien.aspx?pid=212", shared });
    setupOfficialResults(page, []);
    await page.boot();
    const newerReceipt = JSON.stringify({ sections: ["SYN12345|LABB|2:3-4"] });
    page.window.confirm = () => {
        shared.set(key, newerReceipt);
        return true;
    };
    await page.button("Clear attempt").click();
    assert.equal(shared.get(key), newerReceipt);
    assert.match(page.badge(), /pending attempt changed/i);
});

test("registered credits, schedules, exact target rows and the expected term are required", async t => {
    const inertCases = [
        ["before the initial window", { timestamp: "2026-12-07T10:00:00+07:00" }, {}],
        ["outside an official origin", { url: "https://example.com/DangKyHocPhan.aspx" }, {}],
        ["a different Portal route", { url: "https://new-portal4.hcmus.edu.vn/SinhVien.aspx?pid=327" }, {}],
        ["an unverified term", {}, { semester: "1" }],
        ["visible CAPTCHA gate", {}, { captcha: true }],
        ["no verified register button", {}, { withoutRegister: true }],
        ["native register button is hidden", {}, { hiddenRegister: true }],
        ["native register button is disabled", {}, { disabledRegister: true }],
        ["the account has a lower credit limit", {}, { creditLimit: 15 }],
        ["zero live account credit limit", {}, { creditLimit: 0 }],
        ["the live account credit limit is unknown", {}, { creditLimit: null }],
        ["existing credits lack a schedule", {}, { registeredCredits: 1 }],
        ["an exact target has changed timetable", {}, { modify: row => row.code === "MTH00004" ? { ...row, time: "T7(1-6)" } : row }],
        ["an exact target has changed credits", {}, { modify: row => row.code === "MTH00004" ? { ...row, credits: 2 } : row }],
        ["an exact target is disabled", {}, { modify: row => row.code === "MTH00004" ? { ...row, disabled: true } : row }],
        ["the advertised checkbox is hidden", {}, { modify: row => row.code === "MTH00004" ? { ...row, hidden: true } : row }],
        ["the advertised checkbox has no submitted name", {}, { modify: row => row.code === "MTH00004" ? { ...row, submitName: "" } : row }],
        ["the advertised checkbox name references another row", {}, {
            modify: row => row.code === "MTH00004"
                ? { ...row, submitName: "ctl00$ContentPlaceHolder1$ViewThongTinDangKy1$rptLopMoDKHP$ctl99$cbDK" } : row,
        }],
        ["the advertised campus differs", {}, { modify: row => row.code === "MTH00004" ? { ...row, campus: "Other" } : row }],
        ["all exact sections of a target are already full", {}, { modify: row => row.code === "MTH00004" ? { ...row, capacity: 45, enrolled: 45 } : row }],
        ["all exact sections of a target have an unreadable capacity", {}, { modify: row => row.code === "MTH00004" ? { ...row, capacity: "?" } : row }],
        ["an exact target is absent", {}, { choices: course => course.code === "MTH00004" ? [] : course.options }],
        ["a required native lab group has not been selected", {}, { modify: row => row.code === "MTH00004" ? { ...row, labGroups: 1 } : row }],
        ["a required native exercise group has not been selected", {}, { modify: row => row.code === "MTH00004" ? { ...row, exerciseGroups: 1 } : row }],
    ];
    for (const [label, pageOptions, options] of inertCases) {
        await t.test(label, async () => {
            const page = createPage(pageOptions);
            const registration = setupRegistration(page, options);
            await page.boot();
            await page.button("Preview")?.click();
            await getRegistrationButton(page)?.click();
            assert.equal(registration.state.calls, 0);
            assert.equal(registration.rows.some(row => row.checkbox.checked), false);
        });
    }
});

test("a visible enabled class at capacity is skipped in favor of a verified section with a seat", async () => {
    const page = createPage();
    const registration = setupRegistration(page, {
        modify: row => row.code === "MTH00004" && row.cls === "26DTV_DKD3"
            ? { ...row, capacity: 45, enrolled: 45 } : row,
    });
    await page.boot();
    const register = getRegistrationButton(page);
    assert.ok(register && !register.disabled);
    await register.click();
    const [sections] = registration.state.submittedBatches;
    assert.equal(sections.length, 10);
    assert.notEqual(sections.find(row => row.code === "MTH00004").cls, "26DTV_DKD3");
});

test("credit budgets honor the 22-credit K2022 limit and lower account limits", async t => {
    const regular = { code: "ETC00001", cls: "26DTV_TEST1", time: "T8(1-3)", credits: 3 };
    const general = { code: "BAA00103", cls: "25DTV_TEST1", time: "T8(4-6)", credits: 2 };
    const physicalEducation = { ...general, code: "BAA00022" };
    const cases = [
        ["a total exactly at 22 credits", { ...general, credits: 3 }, 25, 1],
        ["seven prior credits exceed the program limit with the 16-credit batch", { ...general, credits: 4 }, 25, 0],
        ["physical education is included in the total", { ...physicalEducation, credits: 4 }, 25, 0],
        ["lower live account ceiling limits the batch", physicalEducation, 20, 0],
    ];
    for (const [label, secondCourse, creditLimit, expectedSubmissions] of cases) {
        await t.test(label, async () => {
            const page = createPage();
            const registration = setupRegistration(page, { registered: [regular, secondCourse], creditLimit });
            await page.boot();
            await getRegistrationButton(page)?.click();
            assert.equal(registration.state.submittedBatches.length, expectedSubmissions);
        });
    }
});

test("catalog offerings absent from the signed-in eligible tables never trigger registration", async () => {
    const page = createPage();
    const registration = setupRegistration(page, { choices: () => [] });
    await page.boot();
    assert.match(page.badge(), /no verified batch/i);
    assert.match(page.badge(), /Absent from your eligible Portal tables: .*MTH00004 \(K2026 catalog sections\)/);
    assert.match(page.badge(), /ETC00081 \(K2026 catalog sections\)/);
    assert.equal(getRegistrationButton(page).disabled, true);
    assert.equal(page.button("Register available courses"), undefined);
    await getRegistrationButton(page).click();
    assert.equal(registration.state.calls, 0);
});

test("a partial batch requires separate review and honors the updated 8-credit minimum", async t => {
    for (const priorCredits of [6, 7]) {
        await t.test(`${priorCredits} prior credits plus one approved section`, async () => {
            const page = createPage();
            const registration = setupRegistration(page, {
                choices: course => course.code === "ETC00081" ? course.options.slice(0, 1) : [],
                registered: [{ code: "MEM12345", cls: "TEST01", time: "TCN(4-9)", credits: priorCredits }],
            });
            await page.boot();
            const partial = page.button("Register available courses");
            assert.equal(registration.state.calls, 0);
            if (priorCredits === 6) {
                assert.equal(partial, undefined);
                assert.match(page.badge(), /minimum of 8 credits/);
                return;
            }
            assert.ok(partial && !partial.disabled);
            assert.match(page.badge(), /ETC00081 · 26DTV_DKD1 · T2\(7-12\) · 1 TC/);
            assert.match(page.badge(), /8\/22 credits after submission/);
            assert.match(page.badge(), /MTH00004 \(K2026 catalog sections\)/);
            await partial.dispatchEvent(new FixtureEvent("click", { isTrusted: false }));
            assert.equal(registration.state.calls, 0);
            await partial.click();
            assert.equal(registration.state.calls, 1);
            assert.deepEqual(registration.state.submittedBatches, [[
                { code: "ETC00081", cls: "26DTV_DKD1", time: "T2(7-12)", credits: 1 },
            ]]);
        });
    }
});

test("official results count exact audited sections without a local receipt", async () => {
    const page = createPage({ url: "https://new-portal4.hcmus.edu.vn/SinhVien.aspx?pid=212" });
    setupOfficialResults(page, [
        { code: "MTH00004", cls: "26DTV_DKD3", time: "T4(1-6)" },
        { code: "ETC00081", cls: "26DTV_DKD2", time: "T7(4-9)" },
    ]);
    await page.boot();
    assert.match(page.badge(), /Official results for 26-27 \/ 2 confirm 1\/10/);
    assert.match(page.badge(), /3 credits/);
});

test("submission is canceled if an attempt receipt cannot be saved", async () => {
    const page = createPage({ storageError: true });
    const registration = setupRegistration(page);
    await page.boot();
    await getRegistrationButton(page)?.click();
    assert.deepEqual(registration.state.submittedBatches, []);
    assert.equal(registration.rows.some(row => row.checkbox.checked), false);
});

test("native checkbox rejection stops submission and reverses earlier selections", async () => {
    const page = createPage();
    const registration = setupRegistration(page, {
        modify: row => row.code === "ETC10017" ? { ...row, rejected: true } : row,
    });
    await page.boot();
    const register = getRegistrationButton(page);
    assert.ok(register && !register.disabled);
    await register.click();
    assert.deepEqual(registration.state.submittedBatches, []);
    assert.equal(registration.rows.some(row => row.checkbox.checked), false);
    assert.match(page.badge(), /could not be selected/i);
});

test("a revised live timetable requires a fresh review before submission", async () => {
    const page = createPage();
    const registration = setupRegistration(page);
    await page.boot();
    const register = getRegistrationButton(page);
    const initiallyPreferred = registration.rows.find(row => row.code === "ETC10017" &&
        page.badge().includes(`${row.code} · ${row.cls} · ${row.time}`));
    assert.ok(initiallyPreferred);
    initiallyPreferred.checkbox.disabled = true;
    await register.click();
    assert.equal(registration.state.calls, 0);
    assert.equal(registration.rows.some(row => row.checkbox.checked), false);
    assert.match(page.badge(), /timetable changed/i);
    await getRegistrationButton(page).click();
    const [sections] = registration.state.submittedBatches;
    assert.equal(sections.length, 10);
    assert.notEqual(sections.find(row => row.code === "ETC10017").cls, initiallyPreferred.cls);
});

test("approval binds the account credit ceiling and registration snapshot", async () => {
    const page = createPage();
    const registration = setupRegistration(page, {
        creditLimit: 21,
        registered: [{ code: "MEM12345", cls: "TEST01", time: "TCN(4-6)", credits: 2 }],
    });
    await page.boot();
    assert.match(page.badge(), /18\/21 credits after submission/);
    page.document.getElementById("tbDSDaDK").querySelector("tbody tr").cells[5].textContent = "TCN(7-9)";
    page.window.dkhpInfo.SoTCToiDa = 22;
    await getRegistrationButton(page).click();
    assert.equal(registration.state.calls, 0);
    assert.equal(registration.rows.some(row => row.checkbox.checked), false);
    assert.match(page.badge(), /18\/22 credits after submission/);
    await getRegistrationButton(page).click();
    assert.equal(registration.state.submittedBatches.length, 1);
});

test("a busy same-origin registration does not queue a second approval", async () => {
    const page = createPage({ lockAvailable: false });
    const registration = setupRegistration(page);
    await page.boot();
    await getRegistrationButton(page).click();
    assert.equal(registration.state.calls, 0);
    assert.equal(registration.rows.some(row => row.checkbox.checked), false);
    assert.match(page.badge(), /registration action is in progress/);
});

test("an already registered target is preserved and its schedule steers alternative selection", async () => {
    const page = createPage();
    const registration = setupRegistration(page, {
        registered: [{ code: "MTH00004", cls: "26DTV_DKD1", time: "T2(1-6)", credits: 3 }],
        modify: row => row.code === "ETC10017" && row.cls === "24DTV_DKD1" ? { ...row, disabled: true } : row,
    });
    await page.boot();
    const register = getRegistrationButton(page);
    assert.ok(register && !register.disabled);
    await register.click();
    const [sections] = registration.state.submittedBatches;
    assert.equal(sections.length, 9);
    assert.equal(sections.some(item => item.code === "MTH00004"), false);
    assert.equal(sections.some(item => page.api.schedulesConflict(item.time, "T2(1-6)")), false);
    assert.notEqual(sections.find(item => item.code === "ETC10017").cls, "24DTV_DKD1");
});

test("existing manual selections remain untouched by preview or the planned register button", async () => {
    const page = createPage();
    const registration = setupRegistration(page);
    const manual = registration.rows[0];
    await manual.checkbox.click();
    await page.boot();
    await page.button("Preview")?.click();
    await getRegistrationButton(page)?.click();
    assert.equal(registration.state.calls, 0);
    assert.deepEqual(registration.rows.filter(row => row.checkbox.checked), [manual]);
});

test("checked native rows in other registration tables block the planned submission", async () => {
    const page = createPage();
    const registration = setupRegistration(page);
    const other = createSectionTable("tbDSLopDaiCuong", [
        { code: "BAA00022", cls: "26DTV_DKD1", time: "T5(1-6)", credits: 2, checked: true },
    ]);
    registration.form.append(other.table);
    await page.boot();
    await getRegistrationButton(page)?.click();
    assert.equal(other.fields[0].checkbox.checked, true);
    assert.equal(registration.rows.some(row => row.checkbox.checked), false);
    assert.equal(registration.state.calls, 0);
    assert.match(page.badge(), /existing selections were preserved/i);
});

function setupLogin(page) {
    const form = new Element("form", { id: "aspnetForm", method: "post", action: "/Login.aspx" });
    const login = new Element("input", { id: nativeLoginId, type: "submit" });
    const username = new Element("input", { id: `${portalId}_txtUsername`, type: "text" });
    const password = new Element("input", { id: `${portalId}_txtPassword`, type: "password" });
    const submit = (submitter, options = {}) => form.dispatchEvent(new FixtureEvent("submit", {
        submitter, bubbles: true, cancelable: true, ...options,
    }));
    let loginCalls = 0;
    login.addEventListener("click", () => {
        loginCalls += 1;
        return submit(login);
    });
    form.append(
        username, password,
        new Element("textarea", { id: "g-recaptcha-response", value: "synthetic-user-completed-captcha" }),
        login,
    );
    page.body.append(form);
    return { form, login, username, password, submit, get loginCalls() { return loginCalls; } };
}

function setupDashboard(page, { logoutHref = "/Logoff.aspx", moduleHref = "/DangKyHocPhan.aspx", expanded = true } = {}) {
    const center = new Element("div", { id: "ctl00_pnlCenter" });
    const tools = new Element("div", { id: "user_tools" });
    const group = new Element("a", { id: "13", href: "javascript:void(0)" }, "Đăng Ký Học Phần");
    const link = new Element("a", { id: "157", href: moduleHref }, "Đăng Ký Học Phần");
    center.append(group);
    if (expanded) center.append(link);
    group.addEventListener("click", () => { if (!link.isConnected) center.append(link); });
    tools.append(new Element("a", { href: logoutHref }, "Đăng xuất"));
    page.body.append(center, tools);
}

const navigationKey = "hcmus-dkhp:open-registration";
const loginUrl = "https://new-portal1.hcmus.edu.vn/Login.aspx";
const dashboardUrl = "https://new-portal19.hcmus.edu.vn/Default.aspx?pid=62";
const registrationUrl = "https://new-portal19.hcmus.edu.vn/DangKyHocPhan.aspx";

test("Credentials focuses the native form and the Login shortcut invokes native submission only when clicked", async () => {
    const legacyKey = "hcmus-creds-v1";
    const stored = new Map([[legacyKey, "synthetic legacy data"]]);
    const shared = new Map([[legacyKey, "synthetic legacy data"]]);
    const page = createPage({ url: loginUrl, stored, shared });
    const native = setupLogin(page);
    const { login, username, password } = native;
    await page.boot();
    assert.equal(native.loginCalls, 0);
    assert.deepEqual(page.navigations, []);
    assert.equal(shared.has(navigationKey), false);
    assert.equal(page.scheduled.length, 0);
    assert.equal(username.getAttribute("autocomplete"), "username");
    assert.equal(password.getAttribute("autocomplete"), "current-password");
    assert.equal(password.type, "password");
    await page.button("Credentials").click();
    assert.equal(username.focused, true);
    assert.equal(username.value, "");
    assert.equal(password.value, "");
    const shortcut = page.button("Log in with Portal");
    await shortcut.dispatchEvent(new FixtureEvent("click", { isTrusted: false }));
    assert.equal(native.loginCalls, 0);
    assert.equal(stored.has(legacyKey), true);
    assert.equal(shared.has(legacyKey), true);
    await page.button("Delete legacy credentials").dispatchEvent(new FixtureEvent("click", { isTrusted: false }));
    assert.equal(shared.has(legacyKey), true);
    await page.button("Delete legacy credentials").click();
    assert.equal(stored.has(legacyKey), false);
    assert.equal(shared.has(legacyKey), false);
    await shortcut.click();
    assert.equal(login.focused, true);
    assert.equal(native.loginCalls, 1);
    assert.deepEqual(page.navigations, []);
    assert.deepEqual([...shared.keys()], [navigationKey]);
    assert.equal(shared.get(navigationKey), Date.parse(inWindow));
    assert.equal(stored.size, 0);
});

test("login shortcuts and navigation markers require the official native sign-in form", async () => {
    const shared = new Map();
    const page = createPage({ url: loginUrl, shared });
    const native = setupLogin(page);
    await page.boot();
    native.login.setAttribute("formaction", "https://example.com/Login.aspx");
    await page.button("Log in with Portal").click();
    assert.equal(native.loginCalls, 0);
    await native.submit(native.login);
    assert.equal(shared.has(navigationKey), false);
});

test("the Login shortcut follows the native control when it becomes enabled", async () => {
    const page = createPage({ url: loginUrl });
    const native = setupLogin(page);
    native.login.disabled = true;
    await page.boot();
    const shortcut = page.button("Log in with Portal");
    await shortcut.click();
    assert.equal(native.loginCalls, 0);
    assert.match(page.badge(), /native Login control is unavailable/);
    native.login.disabled = false;
    await shortcut.click();
    assert.equal(native.loginCalls, 1);
});

test("the Portal's duplicate-slash login redirect still uses only the official native form", async () => {
    const shared = new Map();
    const page = createPage({ url: "https://new-portal3.hcmus.edu.vn//Login.aspx", shared });
    const native = setupLogin(page);
    native.form.action = "./Login.aspx";
    await page.boot();
    assert.ok(page.button("Credentials"));
    await page.button("Log in with Portal").click();
    assert.equal(native.loginCalls, 1);
    assert.equal(shared.get(navigationKey), Date.parse(inWindow));

    const dashboard = createPage({ url: "https://new-portal19.hcmus.edu.vn//Default.aspx?pid=62", shared });
    setupDashboard(dashboard, { logoutHref: "./Logoff.aspx", moduleHref: "./DangKyHocPhan.aspx" });
    await dashboard.boot();
    assert.deepEqual(dashboard.navigations, ["https://new-portal19.hcmus.edu.vn//DangKyHocPhan.aspx"]);
});

test("a native login submit opens the authenticated dashboard's registration module once across official hosts", async () => {
    const shared = new Map();
    const loginPage = createPage({ url: loginUrl, shared });
    const native = setupLogin(loginPage);
    await loginPage.boot();
    await native.submit(null);
    await native.submit(native.login, { defaultPrevented: true });
    assert.equal(shared.has(navigationKey), false);
    await native.login.click();

    const dashboard = createPage({ url: dashboardUrl, shared });
    setupDashboard(dashboard, { expanded: false });
    await dashboard.boot();
    assert.deepEqual(dashboard.navigations, [registrationUrl]);
    assert.equal(shared.has(navigationKey), false);

    const laterDashboard = createPage({ url: dashboardUrl, shared });
    setupDashboard(laterDashboard);
    await laterDashboard.boot();
    assert.deepEqual(laterDashboard.navigations, []);
    await laterDashboard.button("Open course registration").click();
    assert.deepEqual(laterDashboard.navigations, [registrationUrl]);
});

test("a failed login, stale login intent, or unauthenticated page cannot trigger automatic navigation", async t => {
    async function rememberLogin() {
        const shared = new Map();
        const page = createPage({ url: loginUrl, shared });
        const native = setupLogin(page);
        await page.boot();
        await native.login.click();
        assert.ok(shared.has(navigationKey));
        return shared;
    }

    await t.test("a new login page clears an earlier login attempt", async () => {
        const shared = await rememberLogin();
        const retry = createPage({ url: loginUrl, shared });
        setupLogin(retry);
        await retry.boot();
        assert.equal(shared.has(navigationKey), false);
        assert.deepEqual(retry.navigations, []);
    });

    for (const [label, options, logoutHref, moduleHref] of [
        ["expired intent", { url: dashboardUrl, timestamp: "2026-12-10T10:05:00+07:00" }, undefined],
        ["results page", { url: "https://new-portal19.hcmus.edu.vn/SinhVien.aspx?pid=212" }, undefined],
        ["off-origin logout marker", { url: dashboardUrl }, "https://example.com/Logoff.aspx"],
        ["off-origin registration link", { url: dashboardUrl }, undefined, "https://example.com/DangKyHocPhan.aspx"],
        ["unsafe origin", { url: "https://new-portal19.hcmus.edu.vn.example.com/Default.aspx?pid=62" }, undefined],
    ]) {
        await t.test(label, async () => {
            const shared = await rememberLogin();
            const page = createPage({ ...options, shared });
            setupDashboard(page, { logoutHref, moduleHref });
            await page.boot();
            assert.deepEqual(page.navigations, []);
            if (moduleHref) assert.equal(page.button("Open course registration").disabled, false);
        });
    }
});

test("native sign-in that returns directly to registration consumes the navigation intent", async () => {
    const shared = new Map([[navigationKey, Date.parse(inWindow)]]);
    const page = createPage({ url: registrationUrl, shared });
    setupRegistration(page, { captcha: true });
    await page.boot();
    assert.equal(shared.has(navigationKey), false);
    assert.equal(getRegistrationButton(page).disabled, true);
    assert.deepEqual(page.navigations, []);
});

test("the registration CAPTCHA uses only the native Continue and refreshes the plan after native success", async () => {
    const page = createPage();
    const content = new Element("main", { id: "content" });
    const form = new Element("form", { id: "aspnetForm", method: "post" });
    const captcha = new Element("input", { id: `${portalId}_txtCaptcha`, value: "FIXTURE" });
    const continueButton = new Element("input", { id: `${portalId}_btnVaoDKHP`, type: "submit" });
    let nativeContinueCalls = 0;
    continueButton.addEventListener("click", () => { nativeContinueCalls += 1; });
    form.append(captcha, new Element("img", { id: `${portalId}_imgCaptcha` }), continueButton);
    content.append(form);
    page.body.append(content);
    await page.boot();
    assert.equal(nativeContinueCalls, 0);
    assert.deepEqual(page.navigations, []);
    assert.ok(!getRegistrationButton(page) || getRegistrationButton(page).disabled);
    await captcha.dispatchEvent(new FixtureEvent("input"));
    assert.equal(nativeContinueCalls, 0);

    await continueButton.click();
    assert.equal(nativeContinueCalls, 1);
    form.remove();
    const registration = setupRegistration(page);
    registration.form.remove();
    content.append(registration.form);
    await page.deliverMutations([{
        type: "childList", target: content, addedNodes: [registration.form], removedNodes: [form],
    }]);
    assert.equal(getRegistrationButton(page)?.disabled, false);
    assert.equal(registration.state.calls, 0);
    assert.equal(registration.rows.some(row => row.checkbox.checked), false);
    assert.deepEqual(page.navigations, []);
});

test("a native in-place CAPTCHA transition unlocks review once the gate is hidden", async () => {
    const page = createPage();
    const registration = setupRegistration(page, { captcha: true, disabledRegister: true });
    await page.boot();
    assert.equal(getRegistrationButton(page).disabled, true);
    for (const name of ["txtCaptcha", "imgCaptcha", "btnVaoDKHP"]) {
        page.document.getElementById(`${portalId}_${name}`).hidden = true;
    }
    await page.deliverMutations([{ type: "attributes", attributeName: "hidden" }]);
    assert.equal(getRegistrationButton(page).disabled, true);
    assert.match(page.badge(), /Register button is unavailable/);
    registration.submit.disabled = false;
    await page.deliverMutations([{ type: "attributes", attributeName: "disabled" }]);
    assert.equal(getRegistrationButton(page).disabled, false);
    assert.equal(registration.state.calls, 0);
});
