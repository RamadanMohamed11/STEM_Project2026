"""Exercise actual lab controls at desktop and mobile widths."""

import argparse
import json
from pathlib import Path
import re
import sys

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output" / "playwright"
IDS = {18: "exp-equilibrium-018", 19: "exp-daniell-cell-019",
       20: "exp-electrolysis-020", 21: "exp-organic-detection-021"}
expect.set_options(timeout=30_000)


def button(page, name):
    page.get_by_role("button", name=name, exact=True).press("Enter")


def gate(page):
    page.wait_for_function(
        """() => document.querySelector('canvas') ||
        Array.from(document.querySelectorAll('button')).some(b => b.textContent.trim() === 'Continue to Laboratory')""",
        timeout=60_000,
    )
    if page.get_by_role("checkbox").count():
        page.get_by_role("checkbox").check()
        button(page, "Continue to Laboratory")
    page.locator("canvas").wait_for(timeout=60_000)
    page.wait_for_function(
        "Array.from(document.querySelectorAll('[data-scene-label]')).some(el => el.style.visibility === 'visible')",
        timeout=30_000,
    )


def restored(page):
    page.reload(wait_until="networkidle")
    gate(page)
    expect(page.get_by_text("Your lab session was restored.", exact=True)).to_be_visible()


def number_reading(page, label, text):
    display = page.get_by_text(text)
    expect(display).to_be_visible()
    value = text.search(display.inner_text()).group(1)
    page.get_by_label(label, exact=True).fill(value)
    button(page, "Record Reading")
    return float(value)


def progress(page, step, total):
    expect(page.get_by_text(f"{step} of {total} steps validated", exact=True)).to_be_visible(timeout=90_000)


def equilibrium(page):
    readings = []
    for index in range(3):
        button(page, "Pour")
        progress(page, 2 * index + 1, 6)
        value = number_reading(
            page, "Complex Concentration (mmol/L)",
            re.compile(r"Calculated red complex: ([\d.]+) mmol/L"),
        )
        readings.append(value)
        if index == 0:
            progress(page, 2, 6)
            restored(page)
    assert readings[1] > readings[0] > readings[2], readings
    return 6, "Your Equilibrium Comparison"


def daniell(page):
    button(page, "Pour")
    progress(page, 1, 5)
    button(page, "Lower Electrodes")
    button(page, "Seat Salt Bridge")
    button(page, "Connect Leads")
    meter = re.compile(r"Open-circuit meter: (-?[\d.]+) V")
    positive = number_reading(page, "Signed Voltage (V)", meter)
    progress(page, 2, 5)
    button(page, "Swap Meter Leads")
    negative = number_reading(page, "Signed Voltage (V)", meter)
    assert positive == -negative and positive > 0
    progress(page, 3, 5)
    button(page, "Lift Salt Bridge")
    button(page, "Record No Reading")
    progress(page, 4, 5)
    button(page, "Seat Salt Bridge")
    button(page, "Switch Load On")
    page.wait_for_function(
        r"""() => Array.from(document.querySelectorAll('p')).some(p => {
          const m = p.textContent.match(/Loaded model current:.*Copper deposit: ([\d.]+) mg/)
          return m && Number(m[1]) >= 0.16
        })"""
    )
    button(page, "Switch Load Off")
    restored(page)
    number_reading(page, "Copper Deposit (mg)", re.compile(r"Calculated copper deposit: ([\d.]+) mg"))
    return 5, "Your Daniell Cell Readings"


def electrolysis(page):
    button(page, "Pour")
    progress(page, 1, 3)
    button(page, "Lower Electrodes")
    button(page, "Connect Leads")
    expect(page.get_by_role("button", name="Switch DC On", exact=True)).to_be_disabled()
    button(page, "Enable Virtual Extraction")
    for index in range(2):
        if index:
            button(page, "Swap DC Leads")
        button(page, "Switch DC On")
        display = re.compile(r"Calculated copper deposit: ([\d.]+) mg")
        page.wait_for_function(
            r"""() => Array.from(document.querySelectorAll('p')).some(p => {
              const m = p.textContent.match(/Calculated copper deposit: ([\d.]+) mg/)
              return m && Number(m[1]) >= 0.12
            })"""
        )
        expect(page.get_by_role("button", name="Swap DC Leads", exact=True)).to_be_disabled()
        button(page, "Switch DC Off")
        if index:
            restored(page)
        number_reading(page, "Copper Deposit (mg)", display)
        if not index:
            progress(page, 2, 3)
    return 3, "Your Electrolysis Observations"


def organic_assay(page):
    expect(page.get_by_role("button", name="Start Virtual Heater", exact=True)).to_be_disabled()
    button(page, "Pour")
    progress(page, 1, 3)
    button(page, "Connect Test Path")
    button(page, "Start Virtual Heater")
    expect(page.get_by_text("Dry water test: Blue region. Limewater: Cloudy.", exact=True)).to_be_visible()
    expect(page.get_by_role("button", name="Isolate Test Path", exact=True)).to_be_disabled()
    button(page, "Switch Heater Off")
    restored(page)
    expect(page.get_by_text("Heater off. Tube is cool. Test path connected.", exact=True)).to_be_visible()
    button(page, "Isolate Test Path")
    page.get_by_label("Dry Water Test Observation", exact=True).select_option(label="Turned blue")
    button(page, "Record Test Observation")
    progress(page, 2, 3)
    page.get_by_label("Limewater Observation", exact=True).select_option(label="Turned cloudy")
    button(page, "Record Test Observation")
    return 3, "Your Evidence for Carbon and Hydrogen"


FLOWS = {18: equilibrium, 19: daniell, 20: electrolysis, 21: organic_assay}


def main(ids=IDS, flows=FLOWS):
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:5178")
    parser.add_argument("--lab", type=int, choices=flows, required=True)
    args = parser.parse_args()
    report = {"checks": [], "errors": []}
    sys.stdout.reconfigure(encoding="utf-8")
    OUT.mkdir(parents=True, exist_ok=True)
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(
                executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe",
                headless=True, args=["--enable-webgl"],
            )
            for width in [1440, 375]:
                context = browser.new_context(
                    viewport={"width": width, "height": 900}, is_mobile=width == 375,
                    has_touch=width == 375,
                )
                page = context.new_page()
                page.on("pageerror", lambda exception: report["errors"].append(str(exception)))
                page.on("dialog", lambda dialog: dialog.accept())
                path = args.url + "/experiments/" + ids[args.lab]
                page.goto(path, wait_until="networkidle")
                page.get_by_role("link", name="Start 3D Experiment", exact=True).first.press("Enter")
                gate(page)
                if width == 375:
                    button(page, "Lab options")
                goggles = page.locator('button[title^="Safety goggles"]:visible')
                if goggles.get_attribute("aria-pressed") != "true":
                    goggles.press("Enter")
                if width == 375:
                    page.keyboard.press("Escape")
                total, result_heading = flows[args.lab](page)
                expect(page.get_by_text("Experiment completed", exact=True)).to_be_visible()
                assert page.locator("canvas").count() == 1
                assert page.evaluate("document.documentElement.scrollWidth === innerWidth && document.documentElement.scrollHeight <= innerHeight + 1")
                report["checks"].append(f"{width}: workflow, refresh and viewport")
                page.screenshot(path=str(OUT / f"lab{args.lab}-completed-{width}.png"))
                page.get_by_role("link", name="View Results", exact=True).press("Enter")
                expect(page.get_by_role("heading", name=result_heading, exact=True)).to_be_visible()
                page.screenshot(path=str(OUT / f"lab{args.lab}-results-{width}.png"), full_page=True)
                page.get_by_role("link", name="Back to Laboratory", exact=True).press("Enter")
                page.go_back()
                page.go_forward()
                expect(page.get_by_text("Experiment completed", exact=True)).to_be_visible()
                button(page, "Reset Experiment")
                progress(page, 0, total)
                report["checks"].append(f"{width}: completed results, back/forward and reset")
                print(f"PASS LAB-{args.lab}, {width}px: workflow and lifecycle", flush=True)
                context.close()
            browser.close()
    finally:
        (OUT / f"lab{args.lab}-browser.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"{len(report['checks'])} checks, {len(report['errors'])} page errors", flush=True)
    if report["errors"]:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
