from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

OUT = Path("qa-output")
SIZES = [(1920, 1080), (1440, 900), (1280, 720), (768, 1024), (390, 844), (360, 800)]
EMAIL = "saidsamedkarabulut@gmail.com"


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def check_layout(page):
    problems = page.evaluate("""() => {
        const width = document.documentElement.clientWidth;
        const issues = [];
        if (document.documentElement.scrollWidth > width) issues.push('page overflow');
        for (const figure of document.querySelectorAll('.corner-slide')) {
            if (!figure.getClientRects().length) continue;
            const image = figure.querySelector('.corner-image').getBoundingClientRect();
            const caption = figure.querySelector('figcaption');
            const box = caption.getBoundingClientRect();
            if (box.top < image.bottom - 8 || caption.scrollWidth > caption.clientWidth ||
                caption.scrollHeight > caption.clientHeight) issues.push('caption bounds');
        }
        return issues;
    }""")
    assert not problems, problems


def capture(page, width, language):
    page.evaluate("scrollTo(0, 0)")
    page.screenshot(path=OUT / f"home-{width}-{language}.png")
    page.locator("#interests").evaluate("""element => {
        document.querySelector('header').style.position = 'static';
        element.scrollIntoView();
    }""")
    page.locator("#interests").screenshot(path=OUT / f"interests-{width}-{language}.png")
    page.locator("header").evaluate("element => element.style.removeProperty('position')")


def check_galleries(page):
    for gallery in page.locator("[data-gallery]").all():
        if gallery.locator("[data-category]").count():
            categories = gallery.locator("[data-category]").all()
        else:
            categories = [None]
        for category in categories:
            if category:
                category.click()
                expect(category).to_have_attribute("aria-pressed", "true")
            buttons = gallery.locator(".corner-thumbs button")
            count = buttons.count()
            expect(gallery.locator(".counter")).to_have_text(f"1 / {count}")
            gallery.locator(".prev").press("Enter")
            expect(gallery.locator(".counter")).to_have_text(f"{count} / {count}")
            gallery.locator(".next").click()
            expect(gallery.locator(".counter")).to_have_text(f"1 / {count}")
            for index, button in enumerate(buttons.all(), 1):
                button.click()
                expect(gallery.locator(".counter")).to_have_text(f"{index} / {count}")
                picture = gallery.locator(".corner-slide:visible img")
                expect(picture).to_be_visible()
                picture.evaluate("image => image.decode()")
                check_layout(page)
    page.locator(".corner-album .corner-thumbs button").first.click()
    page.locator('[data-category="books"]').click()


def check_motion(browser, base):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.clock.install()
    page.goto(base)
    page.mouse.move(2, 2)
    album = page.locator(".corner-album")
    counter = album.locator(".counter")
    page.clock.run_for(9500)
    expect(counter).to_have_text("1 / 6")
    album.evaluate("""element => new Promise(resolve => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.intersectionRatio < 0.35) return;
            observer.disconnect();
            resolve();
        }, {threshold: 0.35});
        observer.observe(element);
        element.scrollIntoView({block: 'center', behavior: 'instant'});
    })""")
    page.clock.run_for(7600)
    expect(counter).to_have_text("2 / 6")
    album.hover()
    page.clock.run_for(9000)
    expect(counter).to_have_text("2 / 6")
    page.mouse.move(2, 2)
    album.locator(".next").focus()
    page.clock.run_for(9000)
    expect(counter).to_have_text("2 / 6")
    toggle = album.locator(".auto-toggle")
    toggle.click()
    page.evaluate("document.activeElement.blur()")
    page.mouse.move(2, 2)
    page.clock.run_for(9000)
    expect(counter).to_have_text("2 / 6")
    toggle.click()
    page.evaluate("document.activeElement.blur()")
    page.mouse.move(2, 2)
    page.clock.run_for(7600)
    expect(counter).to_have_text("3 / 6")
    page.emulate_media(reduced_motion="reduce")
    expect(toggle).to_be_disabled()
    page.clock.run_for(9000)
    expect(counter).to_have_text("3 / 6")
    page.emulate_media(reduced_motion="no-preference")
    page.evaluate("scrollTo({top: 0, behavior: 'instant'})")
    page.locator(".brand").hover()
    expect(page.locator(".brand")).to_have_class("brand is-blinking")
    page.locator(".greet").hover()
    expect(page.locator(".greet")).to_have_class("greet is-greeting")
    page.close()


def main():
    OUT.mkdir(exist_ok=True)
    with ThreadingHTTPServer(("127.0.0.1", 0), QuietHandler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        base = f"http://127.0.0.1:{server.server_port}/"
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(channel="msedge")
            for width, height in SIZES:
                context = browser.new_context(viewport={"width": width, "height": height},
                                              reduced_motion="reduce",
                                              permissions=["clipboard-read", "clipboard-write"])
                page = context.new_page()
                errors = []
                failed = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.on("response", lambda response: failed.append(response.url) if response.status >= 400 else None)
                page.goto(base)
                for language in ("en", "tr"):
                    if language == "tr":
                        page.locator("#lang").click()
                    expect(page.locator("html")).to_have_attribute("lang", language)
                    check_galleries(page)
                    for details in page.locator("details").all():
                        details.locator("summary").press("Enter")
                        expect(details).to_have_attribute("open", "")
                        details.locator("summary").press("Enter")
                    for link in page.locator('nav a[href^="#"]').all():
                        link.click()
                        expect(link).to_have_attribute("aria-current", "location")
                        assert page.locator(link.get_attribute("href")).bounding_box()["y"] >= page.locator("header").bounding_box()["height"] - 2 or link.get_attribute("href") == "#contact"
                    page.locator("#copy-email").click()
                    expect(page.locator("#copy-status")).to_have_text(
                        "Email address copied." if language == "en" else "E-posta adresi kopyalandı.")
                    assert page.evaluate("navigator.clipboard.readText()") == EMAIL
                    assert page.locator(f'a[href="mailto:{EMAIL}"]').count() == 3
                    capture(page, width, language)
                    page.locator('nav a[href="resume.html"]').click()
                    expect(page.locator("html")).to_have_attribute("lang", language)
                    expect(page.locator("h1")).to_have_text("Said Samed Karabulut")
                    check_layout(page)
                    if width == 1440:
                        page.evaluate("window.print = () => { window.printInvoked = true; }")
                        page.locator("#print-resume").click()
                        assert page.evaluate("window.printInvoked")
                        page.pdf(path=OUT / f"resume-{language}.pdf", prefer_css_page_size=True)
                    page.locator('a[href="index.html"]').click()
                    expect(page.locator("html")).to_have_attribute("lang", language)
                assert not errors and not failed, (width, errors, failed)
                context.close()
                print(f"{width} x {height}: English and Turkish passed", flush=True)
            check_motion(browser, base)
            print("Autoplay, pause, viewport, motion preference, logo and portrait passed", flush=True)
        server.shutdown()


if __name__ == "__main__":
    main()
