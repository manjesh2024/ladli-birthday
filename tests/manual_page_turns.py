"""Playwright smoke test. Run with the preview URL as the optional first argument."""
import sys
from playwright.sync_api import sync_playwright, expect

URL = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8174/").split("#")[0]
PAGES = ["home", "memories", "story", "quiz", "birthday", "letter", "gift", "wishes"]


def check(page, engine):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.add_init_script("""document.addEventListener('loadedmetadata', e => {
        if (e.target.id === 'birthdayMusic')
            (window.trackLoads ||= []).push([e.target.currentSrc.split('/').pop(), e.target.currentTime]);
    }, true)""")
    page.goto(URL)
    loc = page.locator
    player = loc("#birthdayMusic")

    def wait_for_track(name, playing=True):
        page.wait_for_function("""([file, playing]) => {
            const a = document.querySelector('#birthdayMusic');
            return a.currentSrc.endsWith('/' + file) && a.readyState >= 2 &&
                (!playing || (!a.paused && a.currentTime > 0));
        }""", arg=[name, playing])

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

    cover = loc("#home .hero-panel")
    portrait = cover.locator(".cover-portrait img")
    expect(loc("#home img")).to_have_count(1)
    portrait.evaluate("img => img.decode()")
    assert portrait.evaluate("img => img.naturalWidth === 720 && img.naturalHeight === 900 && !!img.alt")
    assert cover.evaluate("""el => {
        const panel = el.getBoundingClientRect();
        const button = el.querySelector('.hero-cta').getBoundingClientRect();
        return Math.abs((panel.left + panel.right - innerWidth) / 2) < innerWidth * .045 &&
            button.bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth;
    }""")
    scroll_without_turning("home")
    wait_for_track("birthday-wish.mp3", playing=False)
    loc("#chapterMenu summary").click()
    loc("#chapterMenu summary").click()
    assert player.evaluate("a => a.duration > 9 && a.duration < 10 && !a.controls")
    page.get_by_role("button", name="Mere liye kholo").click()
    wait_for_track("Meri_Laadli.mp3")
    assert player.evaluate("a => a.duration > 168 && a.duration < 170")
    player.evaluate("a => { a.currentTime = 31; }")
    for idx, name in enumerate(PAGES[1:], 1):
        only(name)
        if name == "memories":
            expect(loc(".dot")).to_have_count(10)
            quotes, images = set(), set()
            for i in range(10):
                loc(".dot").nth(i).click()
                expect(loc("#memoryPosition")).to_have_text(f"{i + 1} / 10")
                card = loc(".memory-card:visible")
                expect(card).to_have_count(1)
                img = card.locator("img")
                img.evaluate("img => img.decode()")
                assert img.evaluate("img => img.naturalWidth === 720 && img.naturalHeight === 900 && !!img.alt")
                images.add(img.get_attribute("src"))
                quote = card.locator("blockquote")
                quotes.add(quote.inner_text())
                # Read both rectangles in the same frame after the 3-D turn.
                assert card.evaluate("""async card => {
                    await Promise.all(card.getAnimations().map(a => a.finished));
                    const img = card.querySelector('img').getBoundingClientRect();
                    const q = card.querySelector('blockquote').getBoundingClientRect();
                    return img.bottom <= q.top + 1 || img.right <= q.left + 1;
                }""")
                assert loc(".dot").nth(i).bounding_box()["width"] >= 24
            assert len(quotes) == len(images) == 10 and "" not in quotes
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            loc('[aria-label="Next memory"]').click()
            expect(loc("#memoryPosition")).to_have_text("1 / 10")
            loc('[aria-label="Previous memory"]').click()
            expect(loc("#memoryPosition")).to_have_text("10 / 10")
            only("memories")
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
            page.wait_for_function("id => location.hash === '#' + id", arg=PAGES[idx + 1])

    # Previously read pages stay hidden until explicitly revisited.
    loc("#chapterMenu summary").click()
    loc('#chapterLinks [href="#memories"]').click()
    only("memories")
    expect(loc("#memoryPosition")).to_have_text("10 / 10")
    scroll_without_turning("memories")
    page.go_back()
    only("wishes")
    assert player.evaluate("a => !a.paused && a.currentTime >= 31")
    loc("#replayBook").click()
    only("home")
    wait_for_track("birthday-wish.mp3")
    expect(loc("#chapterLinks a[href]")).to_have_count(1)
    expect(loc("#memoryPosition")).to_have_text("1 / 10")
    expect(loc("#quizCounter")).to_have_text("QUESTION 01 · 03")
    expect(loc("#quizScore")).to_have_text("0 / 3")
    expect(loc("#quizNext")).to_be_disabled()
    expect(loc("#quizResultMessage")).to_be_empty()
    for trigger in ["#giftBox", "#envelopeButton"]:
        expect(loc(trigger)).to_have_attribute("aria-expanded", "false")
    for message in ["#giftMessage", "#loveLetter"]:
        assert loc(message).evaluate("el => el.classList.contains('hidden')")
    expect(loc(".celebration-particle")).to_have_count(0)
    page.get_by_role("button", name="Mere liye kholo").click()
    only("memories")
    wait_for_track("Meri_Laadli.mp3")
    assert page.evaluate("window.trackLoads") == [
        ["birthday-wish.mp3", 0], ["Meri_Laadli.mp3", 0],
        ["birthday-wish.mp3", 0], ["Meri_Laadli.mp3", 0]]
    page.goto(URL + "#letter")
    page.reload()
    only("letter")
    assert abs(loc("#letter").bounding_box()["y"] - loc(".topbar").bounding_box()["height"]) < 2
    scroll_without_turning("letter")
    loc("#envelopeButton").click()
    wait_for_track("Meri_Laadli.mp3")
    assert not errors, errors


def check_autoplay_policy(engine, allowed):
    policy = "no-user-gesture-required" if allowed else "user-gesture-required"
    with engine.launch(args=[f"--autoplay-policy={policy}"]) as browser:
        page = browser.new_page()
        page.goto(URL)
        player = page.locator("#birthdayMusic")
        page.wait_for_function("document.querySelector('audio').readyState >= 2")
        if allowed:
            page.wait_for_function("document.querySelector('audio').currentTime > 0")
            player.evaluate("a => { a.currentTime = a.duration - 0.1 }")
            page.wait_for_function("document.querySelector('audio').ended")
        else:
            assert player.evaluate("a => a.paused && a.currentTime === 0")
        page.get_by_role("button", name="Mere liye kholo").press("Enter")
        page.wait_for_function("""() => {
            const a = document.querySelector('audio');
            return a.currentSrc.endsWith('/Meri_Laadli.mp3') && !a.paused && a.currentTime > 0;
        }""")
        print(f"PASS cover autoplay {policy}", flush=True)


if __name__ == "__main__":
    with sync_playwright() as p:
        for engine, width, height in [(p.chromium, 320, 568), (p.webkit, 390, 844),
                                      (p.webkit, 844, 390), (p.chromium, 1440, 900)]:
            with engine.launch() as browser:
                page = browser.new_page(viewport={"width": width, "height": height},
                                        is_mobile=width < 900, has_touch=width < 900)
                check(page, engine.name)
                print(f"PASS {engine.name} {width}x{height}", flush=True)
        for allowed in (False, True):
            check_autoplay_policy(p.chromium, allowed)
