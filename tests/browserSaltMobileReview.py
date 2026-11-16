"""LAB-01 mobile keyboard/log/refresh review. Requires a running local Vite server."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
report = {'checks': [], 'errors': []}
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe', headless=True, args=['--enable-webgl', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
    context = browser.new_context(viewport={'width': 375, 'height': 900}, is_mobile=True, has_touch=True)
    page = context.new_page()
    page.on('pageerror', lambda e: report['errors'].append(str(e)))
    page.goto('http://127.0.0.1:5176/experiments/exp-salt-water-001/lab', wait_until='networkidle')
    page.locator('canvas').wait_for()

    def options():
        page.get_by_role('button', name='Lab options', exact=True).press('Enter')

    options()
    page.get_by_role('radio', name='Free', exact=True).press('Enter')
    page.keyboard.press('Escape')
    expect(page.get_by_text('Free mode: guided steps are paused.', exact=True)).to_be_visible()
    options()
    page.get_by_role('button', name='Open data log (0 measurements)', exact=True).first.press('Enter')
    log = page.get_by_role('region', name='Data log', exact=True)
    log.get_by_role('button', name='Start', exact=True).press('Enter')
    expect(log.get_by_role('button', name='Record', exact=True)).to_be_enabled()
    log.get_by_role('button', name='Record', exact=True).press('Enter')
    page.wait_for_timeout(200)
    log.get_by_role('button', name='Record', exact=True).press('Enter')
    log.get_by_role('button', name='Stop', exact=True).press('Enter')
    expect(log.locator('tbody tr')).to_have_count(2)
    report['checks'].append('375px: keyboard menu, Free pause and two real stopwatch records')
    page.wait_for_timeout(1200)
    page.reload(wait_until='networkidle')
    expect(page.get_by_text('Free mode: guided steps are paused.', exact=True)).to_be_visible()
    expect(page.get_by_text('Your lab session was restored.', exact=True)).to_be_visible()
    options()
    page.get_by_role('button', name='Open data log (2 measurements)', exact=True).first.press('Enter')
    expect(page.get_by_role('region', name='Data log', exact=True).locator('tbody tr')).to_have_count(2)
    report['checks'].append('375px: same-tab refresh restores the mode and both measurement records')
    page.get_by_role('button', name='Close data log', exact=True).press('Enter')
    options()
    page.get_by_role('radio', name='Guided', exact=True).press('Enter')
    page.keyboard.press('Escape')
    expect(page.get_by_text('Free mode: guided steps are paused.', exact=True)).to_have_count(0)
    assert page.evaluate('document.documentElement.scrollWidth === innerWidth && document.documentElement.scrollHeight <= innerHeight + 1')
    page.screenshot(path=str(ROOT / 'output/playwright/lab01-salt-375.png'))
    report['checks'].append('375px: Guided return, one viewport, no horizontal overflow')
    context.close()
    browser.close()
(ROOT / 'artifacts/lab01-salt-mobile.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
print(json.dumps(report))
if report['errors']:
    raise SystemExit(1)
