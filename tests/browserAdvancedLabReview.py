"""LAB-07–10 direct routes, keyboard menus, Free mode, reset and session isolation."""
import json
import argparse
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
expect.set_options(timeout=30000)

sys.stdout.reconfigure(encoding='utf-8')
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'output/playwright'
OUT.mkdir(parents=True,exist_ok=True)
report={'checks':[],'errors':[],'renderers':[]}
parser=argparse.ArgumentParser()
parser.add_argument('--url',default='http://127.0.0.1:5176')
BASE=parser.parse_args().url
labs=[('exp-heat-neutralization-007',5,'Neutralization Cup volume','50.0 mL'),('exp-flame-tests-008',12,'Flame-test Loop mass','0.001 g'),('exp-oxides-009',6,'Water Blank volume','5.0 mL'),('exp-halogen-displacement-010',24,'Chlorine with Bromide volume','5.0 mL')]

def check(name,ok=True):
    assert ok,name
    report['checks'].append(name)
    print('PASS '+name,flush=True)

def press(page,name):page.get_by_role('button',name=name,exact=True).press('Enter')

def mode(page,name,width):
    if width<640:press(page,'Lab options')
    page.get_by_role('radio',name=name,exact=True).press('Enter')
    if width<640:
        page.keyboard.press('Escape')
        expect(page.get_by_role('button',name='Lab options',exact=True)).to_be_focused()

def open_lab(page,id):
    page.goto(BASE+'/experiments/'+id+'/lab',wait_until='networkidle')
    page.wait_for_function("!!document.querySelector('canvas') || [...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='Continue to Laboratory')",timeout=60000)
    if page.get_by_role('checkbox').count():
        page.get_by_role('checkbox').check();press(page,'Continue to Laboratory')
    page.locator('canvas').wait_for(timeout=60000)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',headless=True,args=['--enable-webgl'])
    for width in [1440,375]:
        context=browser.new_context(viewport={'width':width,'height':900},is_mobile=width==375,has_touch=width==375,reduced_motion='reduce')
        page=context.new_page()
        page.on('pageerror',lambda e:report['errors'].append(str(e)))
        page.on('console',lambda m:report['errors'].append(m.text) if m.type=='error' else None)
        page.on('dialog',lambda d:d.accept())
        for id,total,label,value in labs:
            open_lab(page,id)
            expect(page.get_by_text(f'0 of {total} steps validated',exact=True)).to_be_visible()
            check(f'{width}: direct {id} has one renderer and no outer overflow',page.locator('canvas').count()==1 and page.evaluate('document.documentElement.scrollWidth===innerWidth && document.documentElement.scrollHeight<=innerHeight+1'))
            mode(page,'Free',width)
            expect(page.get_by_text('Free mode: guided steps are paused.',exact=True)).to_be_visible()
            if id=='exp-heat-neutralization-007':press(page,'Open Cup Lid')
            press(page,'Load Sodium Chloride' if id=='exp-flame-tests-008' else 'Pour')
            expect(page.get_by_label(label,exact=True)).to_have_text(value,timeout=120000)
            expect(page.get_by_text(f'0 of {total} steps validated',exact=True)).to_be_visible()
            mode(page,'Guided',width)
            expect(page.get_by_text('The bench no longer matches the saved step.',exact=False)).to_be_visible()
            page.reload(wait_until='networkidle')
            if page.get_by_role('checkbox').count():
                page.get_by_role('checkbox').check();press(page,'Continue to Laboratory')
            expect(page.get_by_text('The bench no longer matches the saved step.',exact=False)).to_be_visible()
            press(page,'Reset Experiment')
            expect(page.get_by_text(f'0 of {total} steps validated',exact=True)).to_be_visible()
            expect(page.get_by_text('The bench no longer matches the saved step.',exact=False)).to_have_count(0)
            check(f'{width}: {id} keyboard Free actions pause evidence, persist conflict, and reset explicitly')
        page.goto(BASE+'/experiments/not-real/lab',wait_until='networkidle')
        expect(page.get_by_role('heading',name='Experiment not found',exact=True)).to_be_visible()
        check(f'{width}: invalid ID cannot fall back to salt',page.locator('canvas').count()==0)
        page.goto(BASE+'/experiments/exp-ethylene-prep-022/lab',wait_until='networkidle')
        expect(page.get_by_role('heading',name='This lab is not available yet',exact=True)).to_be_visible()
        check(f'{width}: remaining planned activity cannot open a lab',page.locator('canvas').count()==0)
        page.close()
        fresh_page=context.new_page();open_lab(fresh_page,labs[0][0])
        expect(fresh_page.get_by_text('Your lab session was restored.',exact=True)).to_have_count(0)
        expect(fresh_page.get_by_label('Neutralization Cup volume',exact=True)).to_have_text('0.0 mL')
        check(f'{width}: closed and reopened tab in the same browser context starts fresh')
        context.close()
    browser.close()
(OUT/'lab07-10-release-review.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(f'{len(report["checks"])} checks; {len(report["errors"])} errors',flush=True)
if report['errors']:raise SystemExit(1)
