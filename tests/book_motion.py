"""Verify the painted foreground and live page-turn states (Playwright + Pillow)."""
from io import BytesIO
import sys

from PIL import Image, ImageChops
from playwright.sync_api import expect, sync_playwright

URL = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8174/").split("#")[0]
CHAPTERS = ("home", "memories", "story", "quiz", "birthday", "letter", "gift", "wishes")


def repaint(page):
    page.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")


def check_veil(page):
    page.emulate_media(reduced_motion="reduce")
    page.goto(URL)
    page.evaluate("window.originalVeil = document.querySelector('.romantic-veil')")
    for name in CHAPTERS:
        page.evaluate("id => {location.hash = id}", name)
        chapter = page.locator("#" + name)
        expect(chapter).to_be_visible()
        panel = chapter.locator(".hero-panel" if name == "home" else ":scope > .container")
        # Compare actual pixels inside the paper, not the margins behind it.
        box = panel.bounding_box()
        clip = {"x": int(box["x"] + box["width"] * .12),
                "y": max(78, int(box["y"] + 24)),
                "width": int(box["width"] * .76), "height": 150}
        repaint(page)
        def capture():
            return Image.open(BytesIO(page.screenshot(clip=clip))).convert("RGB")
        expected = capture()
        for layer in ("before", "after"):
            style = page.add_style_tag(content=f".romantic-veil::{layer}{{background-image:none!important}}")
            repaint(page)
            delta = ImageChops.difference(expected, capture()).convert("L")
            assert sum(delta.histogram()[3:]) > 25, (name, layer)
            style.evaluate("el => el.remove()")
            repaint(page)
        assert page.evaluate("""() => originalVeil === document.querySelector('.romantic-veil')
            && getComputedStyle(originalVeil).pointerEvents === 'none'
            && getComputedStyle(originalVeil,'::before').animationName === 'none'
            && !document.querySelector('.departing')""")


def check_turn(page):
    page.emulate_media(reduced_motion="no-preference")
    page.goto(URL + "#story")
    onward = page.locator("#story [data-page]")
    onward.scroll_into_view_if_needed()
    result = onward.evaluate("""b => {
        const source = b.closest('section'), sheet = source.querySelector('.container');
        const before = sheet.getBoundingClientRect();
        const veilAnimation = document.querySelector('.romantic-veil').getAnimations({subtree:true})[0];
        b.click();
        const turnAnimations = [...source.getAnimations({subtree:true}), ...document.querySelector('.arriving').getAnimations()]
            .filter(a => a.effect.getTiming().fill === 'both' && a instanceof Animation && !('animationName' in a));
        const turn = turnAnimations.find(a => a.effect.target === sheet);
        for (const a of turnAnimations) { a.pause(); a.currentTime = 0; }
        const pinned = sheet.getBoundingClientRect();
        const delta = Math.max(...['x','y','width','height'].map(k => Math.abs(before[k] - pinned[k])));
        for (const a of turnAnimations) a.currentTime = a.effect.getTiming().duration * .42;
        const mid = getComputedStyle(sheet).transform, opacity = getComputedStyle(source).opacity;
        const below = document.querySelector('.arriving');
        b.click(); // a stale second tap on the outgoing button must not add another turn
        return {delta, paper: turn.effect.target === sheet, mid, opacity,
            visibleOld: !source.hidden && source.inert, next: below.id,
            focused: below.contains(document.activeElement),
            foreground: document.querySelector('.romantic-veil').getAnimations({subtree:true}).includes(veilAnimation)};
    }""")
    assert result["delta"] < 2 and result["paper"] and result["mid"] != "none", result
    assert result["visibleOld"] and result["next"] == "quiz" and result["focused"] and result["foreground"], result
    assert float(result["opacity"]) >= .99, result
    # Browser Back interrupts a paused forward turn, reversing the hinge.
    page.go_back()
    expect(page.locator("#story")).to_be_visible()
    page.wait_for_function("location.hash === '#story' && journey.current() === 'story'")
    if page.locator(".departing").count():
        assert page.locator(".departing > .container").evaluate(
            "el => el.style.getPropertyValue('--hinge-point').startsWith('100%')")
    page.wait_for_function("!document.querySelector('.departing')")
    # Reduced motion switched on mid-turn must release both pages immediately.
    onward.evaluate("el=>el.click()")
    page.emulate_media(reduced_motion="reduce")
    page.wait_for_function("!document.querySelector('.departing, .arriving, .binding-shadow, .paper-reverse')")
    expect(page.locator("[data-chapter]:visible")).to_have_count(1)
    expect(page.locator("#quiz")).to_be_visible()
    # Rotation mid-turn must not leave the old sheet pinned at portrait width.
    page.emulate_media(reduced_motion="no-preference")
    page.locator("#quiz [data-page]").evaluate("el=>el.click()")
    size = page.viewport_size
    page.set_viewport_size({"width": size["height"], "height": size["width"]})
    page.wait_for_function("!document.querySelector('.departing, .arriving, .binding-shadow, .paper-reverse')")
    expect(page.locator("#birthday")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


if __name__ == "__main__":
    with sync_playwright() as p:
        for engine, width, height in ((p.chromium, 1280, 800), (p.webkit, 390, 844)):
            with engine.launch() as browser:
                page = browser.new_page(viewport={"width": width, "height": height},
                                        is_mobile=width < 500, has_touch=width < 500)
                check_veil(page)
                check_turn(page)
                print(f"PASS {engine.name}: both motifs over all eight pages, real paper, interruptions", flush=True)
