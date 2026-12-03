# Renders site/scripts/social-card.html to site/public/images/mugi-social-card.jpg (1200 x 630),
# the image link previews show. Run it after the card, the hero images, or the fonts change.
# Needs Playwright's headless Chromium. Install it once, then run from the repository root:
#   uv run --no-project --with playwright==1.65.3 python -m playwright install chromium-headless-shell
#   uv run --no-project --with playwright==1.65.3 --with pillow==13.0.0 python site/scripts/make-social-card.py
# The versions are pinned here rather than in pyproject.toml, which holds only the app's engine.
import functools
import http.server
import io
import threading
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

site = Path(__file__).resolve().parent.parent


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


handler = functools.partial(Quiet, directory=site)
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
threading.Thread(target=server.serve_forever, daemon=True).start()

try:
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        page = browser.new_page(viewport={"width": 1200, "height": 630})
        page.goto(f"http://127.0.0.1:{server.server_port}/scripts/social-card.html")
        page.wait_for_load_state("networkidle")
        page.evaluate("document.fonts.ready")
        png = page.locator(".card").screenshot()
        browser.close()
finally:
    server.shutdown()

# JPEG because some link previews do not read WebP.
out = site / "public" / "images" / "mugi-social-card.jpg"
Image.open(io.BytesIO(png)).convert("RGB").save(out, quality=86, optimize=True, progressive=True)
print(f"Wrote {out}")
