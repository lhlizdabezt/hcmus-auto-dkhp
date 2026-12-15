"""Exercise the userscript on synthetic forms routed inside a disposable Edge context."""

from datetime import datetime
from hashlib import sha256
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from playwright.sync_api import expect, sync_playwright


SOURCE = Path(__file__).resolve().parents[1] / "tricker" / "HCMUS Auto DKHP - HK3 23TC Safe-2.0.user.js"
HOST_LOGIN = "new-portal1.hcmus.edu.vn"
HOST_DASH = "new-portal4.hcmus.edu.vn"
LOGIN_PATH = "//Login.aspx"
LOGIN = f"https://{HOST_LOGIN}{LOGIN_PATH}"
DASHBOARD = f"https://{HOST_DASH}/Default.aspx?pid=62"
REGISTRATION = f"https://{HOST_DASH}/DangKyHocPhan.aspx"
RESULTS = f"https://{HOST_DASH}/SinhVien.aspx?pid=212"
REGISTER_TEXT = "Register planned courses and confirm"
PARTIAL_TEXT = "Register available courses and confirm"
PREFIX = "ctl00_ContentPlaceHolder1_"
VIEW = f"{PREFIX}ViewThongTinDangKy1_"
BADGE = "#hcmus-auto-dkhp-badge-text"
CONFIRMATION = "Bạn thực sự muốn đăng ký những lớp đã chọn?"
INTENT_KEY = "hcmus-dkhp:open-registration"
RECEIPT_KEY = "hcmus-dkhp-hk2-2627:submission"
CREDS_KEY = "hcmus-creds-v1"
FIXTURE_CAPTCHA = "SYNTHETIC"

OPTIONS = [
    ("ETC10010", "25DTV_DKD3", 1, "T2(1-6)"),
    ("ETC00081", "26DTV_DKD1", 1, "T2(7-12)"),
    ("ETC10124", "24DTV_DKD2", 2, "T3(4-6)"),
    ("ETC10125", "24DTV_DKD2", 1, "T3(7-12)"),
    ("MTH00004", "26DTV_DKD3", 3, "T4(1-6)"),
    ("ETC10017", "24DTV_DKD2", 3, "T4(7-12)"),
    ("ETC10006", "25DTV_DKD1", 1, "T5(1-6)"),
    ("ETC10191", "24DTV_DKD2", 2, "T5(7-9)"),
    ("ETC10008", "25DTV_DKD1", 1, "T6(1-6)"),
    ("ETC10207", "24DTV_DKD2", 1, "T6(7-12)"),
]


def html(body, javascript=""):
    return f'''<!doctype html><html lang="vi"><head>
      <meta charset="UTF-8"><title>Synthetic HCMUS fixture</title>
      <style>body {{margin: 2rem;}} table {{width: 52vw;}}</style>
      <script>{javascript}</script>
    </head><body>{body}</body></html>'''


def login_page():
    return html(f'''<form action="./Login.aspx" method="post">
      <label for="{PREFIX}txtUsername">Username</label>
      <input required name="fixtureUser" type="text" id="{PREFIX}txtUsername">
      <label for="{PREFIX}txtPassword">Password</label>
      <input required name="fixturePassword" type="password" id="{PREFIX}txtPassword">
      <label><input id="mock-recaptcha" type="checkbox"> Simulate reCAPTCHA completion</label>
      <input type="submit" id="{PREFIX}btnLogin" name="fixtureLogin" value="Login"
             onclick="return mockReCAPTCHA();">
    </form>''', '''
    window.nativeLoginClicks = 0;
    function mockReCAPTCHA() {
        window.nativeLoginClicks++;
        return document.getElementById("mock-recaptcha").checked;
    }
    ''')


def dashboard_page():
    return html('''<div id="user_tools"><a href="/Logoff.aspx">Đăng xuất</a></div>
      <section id="ctl00_pnlCenter"><a id="13" href="javascript:void(0)" onclick="revealRegistrationLink()">
        Đăng Ký Học Phần
      </a><div id="fixture-group-items"></div></section>''', '''
      function revealRegistrationLink() {
          setTimeout(() => {
              if (document.getElementById("157")) return;
              const link = document.createElement("a");
              link.id = "157";
              link.href = "/DangKyHocPhan.aspx";
              link.textContent = "Đăng Ký Học Phần";
              document.getElementById("fixture-group-items").append(link);
          }, 50);
      }
    ''')


def captcha_page(invalid=False):
    feedback = "Fixture CAPTCHA rejected" if invalid else "Fixture CAPTCHA required"
    return html(f'''<main id="content"><form action="/DangKyHocPhan.aspx" method="post">
      <h1>{feedback}</h1>
      <label for="{PREFIX}txtCaptcha">Fixture CAPTCHA</label>
      <input type="text" id="{PREFIX}txtCaptcha" name="fixtureCaptcha">
      <input type="submit" id="{PREFIX}btnVaoDKHP" name="fixtureContinue" value="Tiếp Tục">
    </form></main>''')


def course_table(table_id, rows, registered=False):
    content = []
    for index, (code, section, credits, schedule) in enumerate(rows):
        choice = ""
        if not registered:
            suffix = f"rptLopMoDKHP_ctl{index:02d}_cbDK"
            name = (VIEW + suffix).replace("_", "$")
            choice = (
                f'<input type="checkbox" id="{VIEW + suffix}" name="{name}" '
                f'value="{code}|{section}|{credits}|{schedule}">'
            )
        content.append(
            f"<tr><td>{choice}</td><td>{section}</td><td>{code}</td><td>{credits}</td>"
            f"<td>{schedule}</td><td>45</td><td>0</td></tr>"
        )
    return (
        f'<table id="{table_id}" class="{"registered" if registered else "dkhp-lop-dangky"}">'
        "<thead><tr><th>Chọn</th><th>Tên lớp</th><th>Mã MH</th><th>Số TC</th>"
        "<th>Lịch học</th><th>Sỉ số</th><th>Đã ĐK</th></tr></thead><tbody>"
        + "".join(content) + "</tbody></table>"
    )


def registration_page(prompt=CONFIRMATION, accepted=False, late_reject=False, offered=OPTIONS, existing=()):
    registered = [*existing, *(offered if accepted else [])]
    total = sum(credits for _, _, credits, _ in registered)
    script = f'''
    window.dkhpInfo = {{SoTCDaDK: {total}, SoTCToiDa: 25}};
    window.nativeRegisterCalls = 0;
    function checkBeforeInsert() {{
        window.nativeRegisterCalls++;
        const chosen = document.querySelectorAll("#tbDSLopMo input:checked").length;
        return chosen > 0 && chosen === {len(offered)}
            && confirm({prompt!r});
    }}
    '''
    if late_reject:
        script += '''
        window.addEventListener("DOMContentLoaded", () => {
            document.getElementById("aspnetForm").addEventListener("submit", event => {
                event.preventDefault();
            });
        });
        '''
    return html(f'''<main id="content"><form id="aspnetForm" action="/DangKyHocPhan.aspx" method="post">
      <div id="{VIEW}div_ThongTinDK"><div class="box-info-1">Năm học: 26-27, Học kỳ: 2</div></div>
      {course_table("tbDSDaDK", registered, registered=True)}
      {course_table("tbDSLopMo", offered)}
      <input type="submit" id="{VIEW}btnDangKy" onclick="return checkBeforeInsert();"
             name="fixtureRegister" value="Đăng Ký">
    </form></main>''', script)


def results_page(semester, registered):
    rows = [
        f"<tr><td>{code}</td><td>Fixture course</td><td>{section}</td><td>Mới</td><td>LT</td>"
        f"<td>{schedule}</td><td>1</td></tr>"
        for code, section, _, schedule in registered
    ]
    return html(f'''<main><h1>Kết Quả Đăng Ký Học Phần 26-27/HK{semester}</h1>
      <input aria-label="Fixture semester picker" value="2">
      <table id="tbSVKQ"><thead><tr><th>Mã MH</th><th>Tên Môn Học</th><th>Lớp/Nhóm</th>
      <th>Loại ĐK</th><th>Loại</th><th>Lịch Học</th><th>Tuần bắt đầu</th></tr></thead>
      <tbody>{''.join(rows)}</tbody></table></main>''')


def mock_environment(timestamp):
    # Cookie-backed stand-in for synchronous extension storage across the two synthetic hosts.
    # The test browser is disposable and every request is intercepted locally.
    return f'''
    Date.now = () => {timestamp};
    window.fixtureOriginalConfirm = window.confirm;
    window.unsafeWindow = window;
    function fixtureCookieKey(key) {{ return "fixtureTampermonkey_" + encodeURIComponent(key); }}
    window.GM_getValue = (key, fallback) => {{
        const prefix = fixtureCookieKey(key) + "=";
        const item = document.cookie.split("; ").find(value => value.startsWith(prefix));
        return item ? JSON.parse(decodeURIComponent(item.slice(prefix.length))) : fallback;
    }};
    window.GM_setValue = (key, value) => {{
        document.cookie = fixtureCookieKey(key) + "=" + encodeURIComponent(JSON.stringify(value))
            + "; Path=/; Domain=hcmus.edu.vn; SameSite=Strict; Secure";
    }};
    window.GM_deleteValue = key => {{
        document.cookie = fixtureCookieKey(key) + "=; Max-Age=0; Path=/; Domain=hcmus.edu.vn; SameSite=Strict; Secure";
    }};
    '''


class Portal:
    def __init__(self, browser, source, *, prompt=CONFIRMATION, direct=False, late_reject=False,
                 offered=OPTIONS, existing=()):
        self.context = browser.new_context(service_workers="block")
        self.context.route("**/*", self.route)
        self.page = self.context.new_page()
        self.page.on("dialog", self.handle_dialog)
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.prompt = prompt
        self.admitted = direct
        self.late_reject = late_reject
        self.offered = offered
        self.existing = existing
        self.batches = []
        self.events = []
        self.dialogs = []
        self.errors = []
        self.unhandled = []
        date = datetime.fromisoformat("2026-12-10T10:00:00+07:00")
        self.context.add_init_script(mock_environment(int(date.timestamp() * 1000)) + "\n" + source)

    def route(self, route):
        request = route.request
        url = urlparse(request.url)
        method = request.method
        endpoint = (url.hostname, url.path, method)
        data = parse_qs(request.post_data or "", keep_blank_values=True)
        self.events.append(endpoint)
        if endpoint == (HOST_LOGIN, LOGIN_PATH, "GET"):
            body = login_page()
        elif endpoint == (HOST_LOGIN, LOGIN_PATH, "POST"):
            assert data.get("fixtureUser") == ["fixture-student"]
            assert data.get("fixturePassword") == ["fixture-password"]
            route.fulfill(status=303, headers={"Location": DASHBOARD})
            return
        elif endpoint == (HOST_DASH, "/Default.aspx", "GET"):
            assert url.query == "pid=62"
            body = dashboard_page()
        elif endpoint == (HOST_DASH, "/DangKyHocPhan.aspx", "GET"):
            body = (
                registration_page(self.prompt, accepted=bool(self.batches), late_reject=self.late_reject,
                                  offered=self.offered, existing=self.existing)
                if self.admitted else captcha_page()
            )
        elif endpoint == (HOST_DASH, "/DangKyHocPhan.aspx", "POST") and "fixtureContinue" in data:
            self.admitted = data.get("fixtureCaptcha") == [FIXTURE_CAPTCHA]
            body = (
                registration_page(self.prompt, late_reject=self.late_reject,
                                  offered=self.offered, existing=self.existing)
                if self.admitted else captcha_page(invalid=True)
            )
        elif endpoint == (HOST_DASH, "/DangKyHocPhan.aspx", "POST") and "fixtureRegister" in data:
            assert self.admitted
            submitted = [
                parts[0] for key, parts in data.items() if key.endswith("$cbDK")
            ]
            self.batches.append(submitted)
            route.fulfill(status=204)
            return
        elif endpoint == (HOST_DASH, "/SinhVien.aspx", "GET") and url.query.startswith("pid=212"):
            semester = parse_qs(url.query).get("fixture-term", ["2"])[0]
            body = results_page(semester, [*self.existing, *(self.offered if self.batches else [])])
        elif url.path == "/favicon.ico" and url.hostname in (HOST_LOGIN, HOST_DASH):
            route.fulfill(status=204)
            return
        else:
            self.unhandled.append(endpoint)
            route.abort()
            return
        route.fulfill(status=200, content_type="text/html; charset=utf-8", body=body)

    def handle_dialog(self, dialog):
        self.dialogs.append((dialog.type, dialog.message))
        dialog.dismiss()

    def control(self, name):
        return self.page.get_by_role("button", name=name, exact=True)

    def check_restored(self):
        assert self.page.evaluate("confirm === fixtureOriginalConfirm")
        assert self.page.evaluate('confirm("Independent synthetic dialog")') is False
        assert self.dialogs == [("confirm", "Independent synthetic dialog")]

    def close(self):
        assert self.errors == [], self.errors
        assert self.unhandled == [], self.unhandled
        self.context.close()


source = SOURCE.read_text(encoding="utf-8-sig")
with sync_playwright() as runtime:
    browser = runtime.chromium.launch(
        channel="msedge", headless=True,
        args=["--disable-background-networking", "--disable-component-update", "--host-resolver-rules=MAP * ~NOTFOUND"],
    )
    print("Edge", browser.version, "| source SHA256", sha256(SOURCE.read_bytes()).hexdigest())

    portal = Portal(browser, source)
    page = portal.page
    page.goto(LOGIN)
    portal.control("Credentials").click()
    expect(page.locator(f"#{PREFIX}txtUsername")).to_be_focused()
    expect(page.locator(f"#{PREFIX}txtUsername")).to_have_attribute("autocomplete", "username")
    expect(page.locator(f"#{PREFIX}txtPassword")).to_have_attribute("autocomplete", "current-password")
    page.evaluate("(key) => { localStorage.setItem(key, 'synthetic'); GM_setValue(key, 'synthetic'); }", CREDS_KEY)
    portal.control("Delete legacy credentials").click()
    assert page.evaluate("(key) => [localStorage.getItem(key), GM_getValue(key, null)]", CREDS_KEY) == [None, None]
    page.locator(f"#{PREFIX}txtUsername").fill("fixture-student")
    page.locator(f"#{PREFIX}txtPassword").fill("fixture-password")
    portal.control("Log in with Portal").evaluate("(element) => element.click()")
    assert page.evaluate("nativeLoginClicks") == 0
    portal.control("Log in with Portal").click()
    assert page.evaluate("nativeLoginClicks") == 1
    assert page.evaluate("(key) => GM_getValue(key, null)", INTENT_KEY) is None
    page.get_by_role("checkbox", name="Simulate reCAPTCHA completion").check()
    portal.control("Log in with Portal").click()
    page.wait_for_url(REGISTRATION)
    expect(page.locator(BADGE)).to_contain_text("Nhập CAPTCHA trên Portal")
    assert (HOST_DASH, "/Default.aspx", "GET") in portal.events
    assert page.evaluate("(key) => GM_getValue(key, null)", INTENT_KEY) is None
    assert not portal.batches
    print("PASS 1 | duplicate-slash login route, reCAPTCHA validation, credential cleanup, and deferred dashboard link")

    portal.control("Go to CAPTCHA").click()
    captcha = page.locator(f"#{PREFIX}txtCaptcha")
    expect(captcha).to_be_focused()
    continue_button = page.get_by_role("button", name="Tiếp Tục")
    captcha.fill("SYNTHETIC-WRONG")
    expect(portal.control(REGISTER_TEXT)).to_be_disabled()
    continue_button.click()
    expect(page.get_by_role("heading", name="Fixture CAPTCHA rejected")).to_be_visible()
    expect(portal.control(REGISTER_TEXT)).to_be_disabled()
    captcha.fill(FIXTURE_CAPTCHA)
    continue_button.click()
    expect(portal.control(REGISTER_TEXT)).to_be_enabled()
    assert portal.events.count((HOST_DASH, "/DangKyHocPhan.aspx", "GET")) == 1
    assert page.evaluate("nativeRegisterCalls") == 0
    expect(page.locator("#tbDSLopMo input:checked")).to_have_count(0)
    print("PASS 2 | both CAPTCHA outcomes through native Continue, opens plan without replay or extra request")

    portal.control(REGISTER_TEXT).evaluate("(element) => element.click()")
    assert page.evaluate("nativeRegisterCalls") == 0
    with page.expect_response(lambda response: response.url == REGISTRATION and response.status == 204):
        portal.control(REGISTER_TEXT).click()
    expect(page.locator(BADGE)).to_contain_text("Use Official results")
    assert portal.dialogs == []
    assert portal.batches == [["|".join(map(str, row)) for row in OPTIONS]]
    assert page.evaluate("nativeRegisterCalls") == 1
    assert page.evaluate("(key) => JSON.parse(GM_getValue(key, 'null')).sections.length", RECEIPT_KEY) == 10
    expect(portal.control(REGISTER_TEXT)).to_have_count(0)
    portal.check_restored()
    assert portal.batches and len(portal.batches) == 1
    print("PASS 3 | one reviewed click, exact prompt auto-confirmed, ten section values posted once, pending receipt, restored dialog")

    page.goto(REGISTRATION)
    expect(page.locator(BADGE)).to_contain_text("Use Official results")
    assert page.evaluate("(key) => GM_getValue(key, null)", RECEIPT_KEY) is not None
    page.goto(RESULTS + "&fixture-term=1")
    expect(page.locator(BADGE)).to_contain_text("Xem")
    assert page.evaluate("(key) => GM_getValue(key, null)", RECEIPT_KEY) is not None
    page.goto(REGISTRATION)
    portal.control("Official results").click()
    expect(page.locator(BADGE)).to_contain_text("confirm all 10 submitted sections")
    assert page.evaluate("(key) => GM_getValue(key, null)", RECEIPT_KEY) is None
    assert len(portal.batches) == 1
    portal.close()
    print("PASS 4 | receipt reconciles only on the official results page for the verified term")

    unrelated = Portal(browser, source, prompt="Xác nhận một thao tác khác?", direct=True)
    unrelated.page.goto(REGISTRATION)
    unrelated.control(REGISTER_TEXT).click()
    expect(unrelated.page.locator(BADGE)).to_contain_text("registration confirmation could not be verified")
    assert unrelated.dialogs == []
    assert not unrelated.batches
    assert unrelated.page.evaluate("nativeRegisterCalls") == 1
    expect(unrelated.page.locator("#tbDSLopMo input:checked")).to_have_count(0)
    assert unrelated.page.evaluate("(key) => GM_getValue(key, null)", RECEIPT_KEY) is None
    unrelated.check_restored()
    unrelated.close()
    print("PASS 5 | unexpected native question rejected, rollback verified, unrelated dialogs restored")

    late_reject = Portal(browser, source, direct=True, late_reject=True)
    late_reject.page.goto(REGISTRATION)
    late_reject.control(REGISTER_TEXT).click()
    expect(late_reject.page.locator(BADGE)).to_contain_text("before repeating")
    assert not late_reject.batches
    assert late_reject.dialogs == []
    expect(late_reject.control(REGISTER_TEXT)).to_have_count(0)
    assert late_reject.page.evaluate("(key) => JSON.parse(GM_getValue(key, 'null')).sections.length", RECEIPT_KEY) == 10
    late_reject.check_restored()
    late_reject.close()
    print("PASS 6 | late native validation stop leaves pending receipt and performs no retry")

    existing = [("MEM12345", "TEST01", 7, "TCN(4-9)")]
    missing = Portal(browser, source, direct=True, offered=[], existing=existing)
    missing.page.goto(REGISTRATION)
    expect(missing.page.locator(BADGE)).to_contain_text("MTH00004 (K2026 catalog sections)")
    expect(missing.control(REGISTER_TEXT)).to_be_disabled()
    expect(missing.control(PARTIAL_TEXT)).to_have_count(0)
    assert not missing.batches
    assert missing.page.evaluate("nativeRegisterCalls") == 0
    missing.close()
    print("PASS 7 | a catalog section absent from the eligible tables never triggers the native form")

    one_offered = [OPTIONS[1]]
    partial = Portal(browser, source, direct=True, offered=one_offered, existing=existing)
    partial.page.goto(REGISTRATION)
    expect(partial.page.locator(BADGE)).to_contain_text("8/22 credits after submission")
    expect(partial.page.locator(BADGE)).to_contain_text("ETC00081 · 26DTV_DKD1 · T2(7-12)")
    expect(partial.control(PARTIAL_TEXT)).to_be_enabled()
    assert partial.page.evaluate("nativeRegisterCalls") == 0
    with partial.page.expect_response(lambda response: response.url == REGISTRATION and response.status == 204):
        partial.control(PARTIAL_TEXT).click()
    assert partial.batches == [["|".join(map(str, one_offered[0]))]]
    assert partial.dialogs == []
    partial.control("Official results").click()
    expect(partial.page.locator(BADGE)).to_contain_text("confirm the submitted section")
    partial.page.reload()
    expect(partial.page.locator(BADGE)).to_contain_text("confirm 1/10 planned courses")
    partial.close()
    print("PASS 8 | one approved eligible section confirms once and reconciles on official results")

    browser.close()
