"""LAB-00B real browser integration proof; uses rendered controls, never store mutations.

Requires a running dev server. Production deliberately excludes /dev/lab-adapter.
Run: python tests/browserBenchAdapters.py --url http://localhost:5173
"""
import argparse
import json
from pathlib import Path
import traceback
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--url', default='http://localhost:5173')
args = parser.parse_args()
report = {'checks': [], 'errors': []}
out = ROOT / 'output/playwright'
out.mkdir(parents=True, exist_ok=True)

def check(name, value):
    assert value, name
    report['checks'].append(name)
    print('PASS: ' + name, flush=True)

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe', headless=True, args=['--enable-webgl', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        for width in [1440, 375]:
            context = browser.new_context(viewport={'width': width, 'height': 900}, is_mobile=width == 375, has_touch=width == 375)
            page = context.new_page()
            page.on('pageerror', lambda e: report['errors'].append(str(e)))
            page.on('console', lambda m: report['errors'].append(m.text) if m.type == 'error' else None)
            route = args.url + '/dev/lab-adapter'
            page.goto(route, wait_until='networkidle')
            expect(page.get_by_role('heading', name='Volume Adapter Check', exact=True)).to_be_visible()
            page.locator('canvas').wait_for(timeout=60000)
            expect(page.get_by_text('0 of 2 steps validated', exact=True)).to_be_visible()
            check(f'{width}: adapter uses one existing lab Canvas', page.locator('canvas').count() == 1)
            page.get_by_role('button', name='Record Observation', exact=True).press('Enter')
            expect(page.get_by_role('alert')).to_have_text('Complete the current action and check the experiment conditions first.')
            check(f'{width}: clicking observation cannot complete an untouched experiment', page.get_by_role('link', name='View Results', exact=True).count() == 0)
            page.get_by_role('button', name='Pour', exact=True).press('Enter')
            expect(page.get_by_text('1 of 2 steps validated', exact=True)).to_be_visible(timeout=120000)
            expect(page.get_by_label('Beaker 100 mL volume', exact=True)).to_have_text('40.0 mL')
            expect(page.get_by_label('Beaker 1000 mL volume', exact=True)).to_have_text('40.0 mL')
            check(f'{width}: actual engine pour conserves 80 mL and validates only the transfer', True)
            page.wait_for_timeout(1200)
            page.reload(wait_until='networkidle')
            expect(page.get_by_text('1 of 2 steps validated', exact=True)).to_be_visible()
            expect(page.get_by_text('Your lab session was restored.', exact=True)).to_be_visible()
            expect(page.get_by_label('Beaker 100 mL volume', exact=True)).to_have_text('40.0 mL')
            check(f'{width}: refresh restores quantities and progress without fake completion', True)
            page.get_by_role('link', name='Back to Details', exact=True).press('Enter')
            page.get_by_role('link', name='View Results', exact=True).press('Enter')
            expect(page.get_by_text('No Experiment Results Yet.', exact=False)).to_be_visible()
            page.go_back()
            page.get_by_role('link', name='Open Adapter Check', exact=True).press('Enter')
            expect(page.get_by_text('1 of 2 steps validated', exact=True)).to_be_visible()
            check(f'{width}: supporting pages and browser Back retain the active experiment', True)
            page.get_by_role('button', name='Record Observation', exact=True).press('Space')
            expect(page.get_by_text('Experiment completed', exact=True)).to_be_visible()
            page.get_by_role('link', name='View Results', exact=True).press('Enter')
            expect(page.get_by_role('heading', name='Experiment completed — Results', exact=True)).to_be_visible()
            check(f'{width}: results use the verified workflow and actual engine readings', '40.0 mL' in page.get_by_role('main').inner_text())
            page.get_by_role('link', name='Back to Laboratory', exact=True).press('Enter')
            page.get_by_role('link', name='Back to Details', exact=True).press('Enter')
            page.get_by_role('link', name='Open Salt Laboratory', exact=True).press('Enter')
            expect(page.get_by_role('heading', name='Dissolving Salt in Water', exact=True)).to_be_visible(timeout=120000)
            page.locator('canvas').wait_for(timeout=60000)
            check(f'{width}: switching to salt restores its matching original lab', page.get_by_role('heading', name='Volume Adapter Check', exact=True).count() == 0)
            page.go_back()
            page.get_by_role('link', name='Open Adapter Check', exact=True).press('Enter')
            expect(page.get_by_text('Experiment completed', exact=True)).to_be_visible()
            expect(page.get_by_label('Beaker 100 mL volume', exact=True)).to_have_text('40.0 mL')
            check(f'{width}: switching back restores the separate bench session', True)
            page.on('dialog', lambda dialog: dialog.accept())
            page.get_by_role('button', name='Reset Experiment', exact=True).press('Enter')
            expect(page.get_by_text('0 of 2 steps validated', exact=True)).to_be_visible()
            expect(page.get_by_label('Beaker 1000 mL volume', exact=True)).to_have_text('80.0 mL')
            check(f'{width}: explicit reset clears progress and restores initial stock', True)
            if width == 375:
                page.get_by_role('button', name='Lab options', exact=True).press('Enter')
            page.get_by_role('radio', name='Free', exact=True).press('Enter')
            page.get_by_role('button', name='Pour', exact=True).press('Enter')
            expect(page.get_by_role('button', name='Pour', exact=True)).to_be_enabled(timeout=120000)
            expect(page.get_by_label('Beaker 100 mL volume', exact=True)).to_have_text('40.0 mL', timeout=120000)
            expect(page.get_by_text('0 of 2 steps validated', exact=True)).to_be_visible()
            if width == 375:
                page.get_by_role('button', name='Lab options', exact=True).press('Enter')
            page.get_by_role('radio', name='Guided', exact=True).press('Enter')
            expect(page.get_by_text('The bench no longer matches the saved step.', exact=False)).to_be_visible()
            check(f'{width}: Free mode pauses workflow and conflicting resume requests an explicit reset', True)
            check(f'{width}: no horizontal overflow or page scrolling in the immersive lab', page.evaluate('document.documentElement.scrollWidth == innerWidth && document.documentElement.scrollHeight <= innerHeight + 1'))
            page.screenshot(path=str(out / f'lab00b-adapter-{width}.png'))
            context.close()
        browser.close()
    check('normal flows have no console/page errors', not report['errors'])
except Exception:
    report['failure'] = traceback.format_exc()
    print(report['failure'], flush=True)
finally:
    (ROOT / 'artifacts/lab00b-browser.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
    print(json.dumps(report, indent=2), flush=True)
if 'failure' in report:
    raise SystemExit(1)
