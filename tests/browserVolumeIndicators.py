"""LAB-02/03: real student controls, desktop and 375px; never mutates scientific stores."""
import argparse
import json
import traceback
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--url', default='http://127.0.0.1:5176')
args = parser.parse_args()
report = {'checks': [], 'errors': []}
out = ROOT / 'output/playwright'
out.mkdir(parents=True, exist_ok=True)

def check(name, ok=True):
    assert ok, name
    report['checks'].append(name)
    print('PASS ' + name, flush=True)

def press(page, name):
    page.get_by_role('button', name=name, exact=True).press('Enter')

def progress(page, n, total):
    expect(page.get_by_text(f'{n} of {total} steps validated', exact=True)).to_be_visible(timeout=120000)

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe', headless=True, args=['--enable-webgl', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        for width in [1440, 375]:
            context = browser.new_context(viewport={'width': width, 'height': 900}, is_mobile=width == 375, has_touch=width == 375)
            page = context.new_page()
            page.on('pageerror', lambda e: report['errors'].append(str(e)))
            page.on('console', lambda m: report['errors'].append(m.text) if m.type == 'error' else None)
            page.goto(args.url + '/experiments/exp-volume-002', wait_until='networkidle')
            page.get_by_role('link', name='Start 3D Experiment', exact=True).first.press('Enter')
            expect(page.get_by_role('heading', name='Measuring Liquid Volume', exact=True)).to_be_visible()
            page.locator('canvas').wait_for(timeout=60000)
            progress(page, 0, 3)
            check(f'{width}: volume details opens its own single-renderer lab', page.locator('canvas').count() == 1)
            press(page, 'Record Observation')
            progress(page, 0, 3)
            press(page, 'Pour')
            progress(page, 1, 3)
            check(f'{width}: actual water transfer validates the first action')
            page.get_by_label('Your Reading (mL)', exact=True).fill('80')
            press(page, 'Record Reading')
            expect(page.get_by_role('alert')).to_contain_text('Choose eye level')
            page.get_by_label('Viewing Position', exact=False).select_option('level')
            page.get_by_label('Meniscus Edge', exact=False).select_option('bottom')
            press(page, 'Record Reading')
            expect(page.get_by_role('alert')).to_contain_text('Check the scale')
            check(f'{width}: wrong eye position and wrong readings do not advance')
            page.wait_for_timeout(1200)
            page.reload(wait_until='networkidle')
            progress(page, 1, 3)
            expect(page.get_by_text('Your lab session was restored.', exact=True)).to_be_visible()
            page.get_by_label('Viewing Position', exact=False).select_option('level')
            page.get_by_label('Meniscus Edge', exact=False).select_option('bottom')
            page.get_by_label('Your Reading (mL)', exact=True).fill('43')
            page.screenshot(path=str(out / f'lab02-meniscus-{width}.png'))
            press(page, 'Record Reading')
            progress(page, 2, 3)
            page.get_by_role('link', name='Back to Details', exact=True).press('Enter')
            page.get_by_role('link', name='Continue Experiment', exact=True).first.press('Enter')
            progress(page, 2, 3)
            page.go_back()
            page.go_forward()
            progress(page, 2, 3)
            check(f'{width}: refresh and supporting-page Back/Forward retain the actual volume session')
            press(page, 'Pour')
            expect(page.get_by_text('Experiment completed', exact=True)).to_be_visible(timeout=120000)
            expect(page.get_by_label('Receiving Beaker volume', exact=True)).to_have_text('42.6 mL')
            check(f'{width}: final physical transfer completes volume, not a Next button')
            page.get_by_role('link', name='View Results', exact=True).press('Enter')
            expect(page.get_by_role('heading', name='Your Recorded Readings', exact=True)).to_be_visible()
            expect(page.get_by_text('100 mL Cylinder: 43 mL (student estimate)', exact=True)).to_be_visible()
            check(f'{width}: volume results distinguish the recorded estimate from model volume')
            page.get_by_role('link', name='Back to Laboratory', exact=True).press('Enter')
            page.get_by_role('link', name='Back to Details', exact=True).press('Enter')
            page.get_by_role('link', name='Back to Experiments', exact=True).first.press('Enter')
            page.locator('a[href^="/experiments/exp-ph-003"]').first.press('Enter')
            if '/lab' not in page.url:
                page.get_by_role('link', name='Start 3D Experiment', exact=True).first.press('Enter')
            progress(page, 0, 6)
            check(f'{width}: switching to pH starts a separate experiment with correct title', page.get_by_role('heading', name='Exploring pH Indicators', exact=True).count() == 1)
            for i, (value, group) in enumerate([(3, 'acidic'), (7, 'neutral'), (11, 'basic')]):
                press(page, 'Pour')
                progress(page, i * 2 + 1, 6)
                page.get_by_label('Indicator', exact=False).select_option('methyl-orange')
                press(page, 'Test Sample')
                expect(page.get_by_text(('Red. Below' if i == 0 else 'Yellow. Above'), exact=False)).to_be_visible()
                check(f'{width}: methyl orange sample {i+1} color matches actual model pH')
                page.get_by_label('Indicator', exact=False).select_option('phenolphthalein')
                press(page, 'Test Sample')
                expect(page.get_by_text(('Colorless. Below' if i < 2 else 'Pink. The color'), exact=False)).to_be_visible()
                expect(page.get_by_role('button', name='Record Reading', exact=True)).to_be_disabled()
                page.get_by_label('Indicator', exact=False).select_option('universal-paper')
                press(page, 'Test Sample')
                page.get_by_label('Estimated pH', exact=True).fill(str(value + 1))
                page.get_by_label('Sample Group', exact=False).select_option(group)
                press(page, 'Record Reading')
                expect(page.get_by_role('alert')).to_contain_text('Match the paper color')
                page.get_by_label('Estimated pH', exact=True).fill(str(value))
                if i == 1:
                    page.screenshot(path=str(out / f'lab03-neutral-{width}.png'))
                press(page, 'Record Reading')
                if i < 2:
                    progress(page, i * 2 + 2, 6)
                else:
                    expect(page.get_by_text('Experiment completed', exact=True)).to_be_visible()
            check(f'{width}: all three tested paper readings complete the pH workflow')
            check(f'{width}: immersive viewport has no horizontal overflow or page scroll', page.evaluate('document.documentElement.scrollWidth == innerWidth && document.documentElement.scrollHeight <= innerHeight + 1'))
            page.get_by_role('link', name='View Results', exact=True).press('Enter')
            for name, value in [('Acid', 3), ('Water', 7), ('Base', 11)]:
                expect(page.get_by_text(f'{name} Sample: pH {value} (paper estimate)', exact=True)).to_be_visible()
            check(f'{width}: pH results use the actual three recorded paper estimates')
            page.get_by_role('link', name='Back to Laboratory', exact=True).press('Enter')
            page.wait_for_timeout(1200)
            page.reload(wait_until='networkidle')
            expect(page.get_by_text('Experiment completed', exact=True)).to_be_visible()
            check(f'{width}: validated pH completion and readings survive same-tab refresh')
            page.on('dialog', lambda d: d.accept())
            press(page, 'Reset Experiment')
            progress(page, 0, 6)
            expect(page.get_by_label('Acid Stock volume', exact=True)).to_have_text('60.0 mL')
            check(f'{width}: pH explicit reset restores stocks and clears progress')
            page.goto(args.url + '/experiments/exp-volume-002/lab', wait_until='networkidle')
            expect(page.get_by_text('Experiment completed', exact=True)).to_be_visible()
            check(f'{width}: pH reset leaves the separate volume session intact')
            press(page, 'Reset Experiment')
            progress(page, 0, 3)
            if width == 375:
                press(page, 'Lab options')
            page.get_by_role('radio', name='Free', exact=True).press('Enter')
            if width == 375:
                page.keyboard.press('Escape')
            press(page, 'Pour')
            expect(page.get_by_label('100 mL Cylinder volume', exact=True)).to_have_text('42.6 mL', timeout=120000)
            progress(page, 0, 3)
            if width == 375:
                press(page, 'Lab options')
            page.get_by_role('radio', name='Guided', exact=True).press('Enter')
            if width == 375:
                page.keyboard.press('Escape')
            expect(page.get_by_text('The bench no longer matches the saved step.',exact=False)).to_be_visible()
            check(f'{width}: Free pours preserve paused workflow and request reset on conflicting resume')
            context.close()
        browser.close()
except Exception:
    try:
        page.screenshot(path=str(out/'lab01-03-failure.png'))
        report['last_page']=page.locator('body').inner_text()[-7000:]
    except Exception:
        pass
    report['failure'] = traceback.format_exc()
    print(report['failure'], flush=True)
finally:
    (ROOT / 'artifacts/lab01-03-browser.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
if report.get('failure') or report['errors']:
    raise SystemExit(1)
