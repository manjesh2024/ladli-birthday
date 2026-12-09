"""Playwright smoke test. Run with the preview URL as the optional first argument."""
import sys
from playwright.sync_api import sync_playwright, expect

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8174/"
PAGES = ["home", "memories", "story", "quiz", "birthday", "letter", "gift", "wishes"]


def check(page, engine):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(URL)
    loc = page.locator

    def only(name):
        expect(loc("[data-chapter]:visible")).to_have_count(1)
        expect(loc(f"#{name}")).to_be_visible()
        expect(loc("#chapterLinks [aria-current]")).to_have_attribute("href", "#" + name)

    def scroll_without_turning(name):
        for key in ("End", "Home", "PageDown", "PageUp"):
            page.keyboard.press(key)
        if engine == "chromium":
            page.mouse.wheel(0, 1800)
        page.evaluate("window.scrollTo({top: document.body.scrollHeight, behavior:'instant'})")
        page.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
        only(name)
        assert page.url.split("#")[-1] == name or (name == "home" and "#" not in page.url)

    scroll_without_turning("home")
    page.get_by_role("button", name="Mere liye kholo").click()
    for idx, name in enumerate(PAGES[1:], 1):
        only(name)
        if name == "memories":
            for i in range(1, 4):
                loc(".dot").nth(i).click()
        elif name == "quiz":
            for answer in (0, 2, 1):
                loc(".quiz-option").nth(answer).click()
                loc("#quizNext").click()
            expect(loc("#quizScore")).to_have_text("3 / 3")
        elif name == "letter":
            loc("#envelopeButton").click()
            expect(loc("#loveLetter")).to_be_visible()
            loc("#loveLetter .signoff").scroll_into_view_if_needed()
        elif name == "gift":
            loc("#giftBox").click()
            expect(loc("#giftMessage")).to_be_visible()
        scroll_without_turning(name)
        if name != "wishes":
            loc(f"#{name} [data-page]").press("Space")
            page.wait_for_url("**/#" + PAGES[idx + 1])

    # Previously read pages stay hidden until explicitly revisited.
    loc("#chapterMenu summary").click()
    loc('#chapterLinks [href="#memories"]').click()
    only("memories")
    expect(loc("#memoryPosition")).to_have_text("4 / 4")
    scroll_without_turning("memories")
    page.go_back()
    only("wishes")
    loc("#replayBook").click()
    only("home")
    expect(loc("#chapterLinks a[href]")).to_have_count(1)
    page.goto(URL + "#letter")
    page.reload()
    only("letter")
    assert abs(loc("#letter").bounding_box()["y"] - loc(".topbar").bounding_box()["height"]) < 2
    scroll_without_turning("letter")
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as p:
        for engine, width, height in [(p.chromium, 320, 568), (p.webkit, 390, 844),
                                      (p.webkit, 844, 390), (p.chromium, 1440, 900)]:
            with engine.launch() as browser:
                page = browser.new_page(viewport={"width": width, "height": height},
                                        is_mobile=width < 900, has_touch=width < 900)
                check(page, engine.name)
                print(f"PASS {engine.name} {width}x{height}", flush=True)
