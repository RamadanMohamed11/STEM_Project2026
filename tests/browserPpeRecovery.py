"""PPE lazy-module recovery against a running dev server.

Run: npm run dev -- --host 127.0.0.1 --port 5177 --strictPort
Then: python tests/browserPpeRecovery.py
Uses the existing Python Playwright install and local Chrome, no app-store setters.
"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import traceback

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output/playwright"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:5177")
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    report = {"checks": [], "normal_errors": [], "injected_errors": []}

    def check(name, condition):
        assert condition, name
        report["checks"].append(name)
        print(f"PASS: {name}", flush=True)

    def collect(page, injected=False):
        errors = report["injected_errors" if injected else "normal_errors"]
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)

    def ready(page):
        expect(page.get_by_role("button", name="Rotate model right", exact=True)).to_be_enabled(timeout=60000)
        page.wait_for_timeout(450)

    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(
                executable_path=CHROME, headless=True,
                args=["--enable-webgl", "--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
            )
            page = browser.new_page(viewport={"width": 1440, "height": 1500})
            collect(page)
            page.goto(f"{args.url}/safety", wait_until="networkidle")
            check("3D is not started before the student asks", page.locator("canvas").count() == 0)
            # Keep a real browser tab open while SSR tests use a different optimizer config.
            metadata = ROOT / "node_modules/.vite/deps/_metadata.json"
            before_metadata = metadata.read_bytes()
            result = subprocess.run(
                ["node", "--experimental-strip-types", "--test", "--test-concurrency=1",
                 "tests/routeTestServer.test.mjs", "tests/assessmentGrading.test.mjs",
                 "tests/pairInteractionPanel.test.mjs"],
                cwd=ROOT, capture_output=True, text=True, timeout=60,
            )
            check("SSR cache regression test passes beside a live browser", result.returncode == 0)
            check("live browser dependency metadata is unchanged", metadata.read_bytes() == before_metadata)
            page.get_by_role("button", name="Explore in 3D", exact=True).click()
            ready(page)
            check("late 3D import still works after SSR testing", page.locator("canvas").count() == 1)
            canvas = page.locator("canvas")
            front = canvas.screenshot()
            for _ in range(6):
                page.get_by_role("button", name="Rotate model right", exact=True).click()
            page.wait_for_timeout(400)
            back = canvas.screenshot(path=str(OUT / "ppe-recovery-back.png"))
            (OUT / "ppe-recovery-front.png").write_bytes(front)
            check("keyboard rotation changes the real 3D image", hashlib.sha256(front).digest() != hashlib.sha256(back).digest())
            page.get_by_role("button", name="Equipment", exact=True).click()
            ready(page)
            check("Equipment uses the same single Canvas", page.locator("canvas").count() == 1)
            for _ in range(3):
                page.get_by_role("button", name="Close 3D View", exact=True).click()
                expect(page.get_by_role("button", name="Explore in 3D", exact=True)).to_be_focused()
                page.get_by_role("button", name="Explore in 3D", exact=True).click()
                ready(page)
            check("reopening 3D does not get stuck", page.locator("canvas").count() == 1)
            page.close()

            fault = browser.new_page(viewport={"width": 1440, "height": 1500})
            collect(fault, injected=True)
            blocked = False

            def stale_module(route):
                nonlocal blocked
                if not blocked:
                    blocked = True
                    route.fulfill(status=504, body="Outdated Optimize Dep", content_type="text/javascript")
                else:
                    route.continue_()

            fault.route("**/src/features/safety/three/PPECanvas.tsx*", stale_module)
            fault.goto(f"{args.url}/safety", wait_until="networkidle")
            fault.get_by_role("button", name="Explore in 3D", exact=True).click()
            expect(fault.get_by_text("The 3D view could not load. Reload this page to try again.", exact=True)).to_be_visible()
            expect(fault.get_by_role("button", name="Reload Page", exact=True)).to_be_visible()
            check("a real 504 lazy-module error offers a recovery action", blocked)
            check("reload warns that page choices are cleared", "Reloading clears choices on this page." in fault.get_by_role("figure").inner_text())
            check("unusable rotation is hidden after a failed import", fault.get_by_role("button", name="Rotate model right", exact=True).count() == 0)
            fault.get_by_role("figure").screenshot(path=str(OUT / "ppe-recovery-504.png"))
            with fault.expect_navigation():
                fault.get_by_role("button", name="Reload Page", exact=True).press("Enter")
            fault.get_by_role("button", name="Explore in 3D", exact=True).click()
            ready(fault)
            check("explicit reload recovers the previously failed lazy module", fault.locator("canvas").count() == 1)
            fault.get_by_role("figure").screenshot(path=str(OUT / "ppe-recovery-restored.png"))
            fault.close()

            mobile = browser.new_context(viewport={"width": 375, "height": 812}, is_mobile=True, has_touch=True, reduced_motion="reduce")
            touch = mobile.new_page()
            collect(touch)
            touch.goto(f"{args.url}/safety", wait_until="networkidle")
            touch.get_by_role("button", name="Explore in 3D", exact=True).click()
            ready(touch)
            canvas = touch.locator("canvas")
            before = canvas.screenshot()
            box = canvas.bounding_box()
            cdp = mobile.new_cdp_session(touch)
            x, y = box["x"] + box["width"] * 0.3, box["y"] + box["height"] * 0.5
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
            for step in range(1, 10):
                cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x + step * 12, "y": y}]})
                touch.wait_for_timeout(25)
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            touch.wait_for_timeout(400)
            after = canvas.screenshot(path=str(OUT / "ppe-recovery-mobile.png"))
            check("375px touch drag changes the real 3D image", hashlib.sha256(before).digest() != hashlib.sha256(after).digest())
            check("viewing 3D still does not complete the activity", "0 of 5 required items selected" in touch.locator("#lab-ready").inner_text())
            check("375px has no horizontal overflow", touch.evaluate("document.documentElement.scrollWidth === innerWidth"))
            check("normal recovery and rotation flows have no console errors", not report["normal_errors"])
            browser.close()
    except Exception:
        report["failure"] = traceback.format_exc()
    finally:
        (ROOT / "artifacts/ppe-recovery-browser.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
        print(json.dumps(report, indent=2), flush=True)
    return 1 if "failure" in report else 0


if __name__ == "__main__":
    raise SystemExit(main())
