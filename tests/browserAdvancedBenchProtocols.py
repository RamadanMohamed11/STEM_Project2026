"""LAB-07–10: actual student controls, native WebGL, desktop and mobile. No store writes."""
import argparse
import json
import sys
import time
import traceback
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
expect.set_options(timeout=30000)

sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--url', default='http://127.0.0.1:5176')
parser.add_argument('--width', type=int, default=0)
parser.add_argument('--start-at', type=int, choices=[7,8,9,10], default=7)
args = parser.parse_args()
out = ROOT / 'output/playwright'
out.mkdir(parents=True, exist_ok=True)
report = {'checks': [], 'errors': [], 'renderer': 'native Chrome WebGL'}

def check(name, condition=True):
    assert condition, name
    report['checks'].append(name)
    print('PASS '+name, flush=True)

def press(page, name):
    page.get_by_role('button', name=name, exact=True).press('Enter')

def progress(page, n, total):
    target=page.get_by_text(f'{n} of {total} steps validated', exact=True)
    deadline=time.monotonic()+180
    next_log=0
    while time.monotonic()<deadline:
        if target.count() and target.is_visible(): return
        if time.monotonic()>next_log:
            print('WAIT '+str(n)+'/'+str(total)+' '+page.get_by_role('region', name='Experiment controls',exact=True).inner_text()[:600].replace('\n',' | '),flush=True)
            next_log=time.monotonic()+25
        page.wait_for_timeout(750)
    expect(target).to_be_visible(timeout=1000)

def done(page):
    expect(page.get_by_text('Experiment completed',exact=True)).to_be_visible(timeout=120000)

def enter_gate(page):
    page.wait_for_function("!!document.querySelector('canvas') || [...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='Continue to Laboratory')",timeout=60000)
    if page.get_by_role('checkbox').count(): page.get_by_role('checkbox').first.check()
    if page.get_by_role('button',name='Continue to Laboratory',exact=True).count(): press(page,'Continue to Laboratory')

def start(page, id, total):
    page.goto(args.url+'/experiments/'+id, wait_until='networkidle')
    page.get_by_role('link',name='Start 3D Experiment',exact=True).first.press('Enter')
    enter_gate(page)
    page.locator('canvas').wait_for(timeout=60000)
    progress(page,0,total)
    mobile=page.viewport_size['width']<640
    if mobile:press(page,'Lab options')
    if page.get_by_role('button',name='No goggles',exact=True).count():press(page,'No goggles')
    if mobile:page.keyboard.press('Escape')

def thermometer(page):
    value=page.get_by_label('Current model temperature',exact=True).inner_text().split()[0]
    page.get_by_label('Your Temperature Reading',exact=False).fill(value)
    press(page,'Record Temperature')

def viewport(page,width):
    check(f'{width}: immersive viewport has no outer overflow',page.evaluate('document.documentElement.scrollWidth===innerWidth && document.documentElement.scrollHeight<=innerHeight+1'))
    check(f'{width}: one shared WebGL canvas',page.locator('canvas').count()==1)

def refresh(page,n,total):
    page.wait_for_timeout(1300)
    page.reload(wait_until='networkidle')
    enter_gate(page)
    if n==total:done(page)
    else:progress(page,n,total)
    expect(page.get_by_text('Your lab session was restored.',exact=True)).to_be_visible()

try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',headless=True,args=['--enable-webgl'])
        for width in ([args.width] if args.width else [1440,375]):
            context=browser.new_context(viewport={'width':width,'height':900},is_mobile=width==375,has_touch=width==375)
            page=context.new_page()
            page.on('pageerror',lambda e:report['errors'].append(str(e)))
            page.on('console',lambda m:report['errors'].append(m.text) if m.type=='error' else None)
            page.on('dialog',lambda d:d.accept())
            if args.start_at<=7:
                start(page,'exp-heat-neutralization-007',5)
                press(page,'Pour')
                expect(page.locator('#bench-action-message')).to_contain_text('Open the cup lid')
                press(page,'Open Cup Lid');press(page,'Pour');progress(page,1,5)
                thermometer(page)
                expect(page.locator('#bench-action-message')).to_contain_text('Close the cup lid')
                press(page,'Close Cup Lid');thermometer(page);progress(page,2,5)
                thermometer(page);progress(page,3,5)
                refresh(page,3,5)
                check(f'{width}: neutralization baselines and actual acid stock restore before mixing')
                press(page,'Open Cup Lid');press(page,'Pour');progress(page,4,5)
                press(page,'Close Cup Lid')
                check(f'{width}: real neutralization warmed the cup during transfer',float(page.get_by_label('Current model temperature',exact=True).inner_text().split()[0])>30)
                page.screenshot(path=str(out/f'lab07-cup-{width}.png'))
                thermometer(page);done(page);viewport(page,width)
                page.get_by_role('link',name='View Results',exact=True).press('Enter')
                expect(page.get_by_text('Estimated molar heat',exact=False)).to_be_visible()
                page.screenshot(path=str(out/f'lab07-results-{width}.png'),full_page=True)
                check(f'{width}: neutralization requires actual transfers and three readings; results derive from them')

            if args.start_at<=8:
                start(page,'exp-flame-tests-008',12)
                for i,label in enumerate(['Sodium Chloride','Potassium Chloride','Calcium Chloride','Copper(II) Chloride Dihydrate']):
                    press(page,'Load '+label);progress(page,i*3+1,12)
                    page.get_by_label('Observed Flame Color',exact=True).select_option(str(i+1))
                    press(page,'Record Flame Observation')
                    expect(page.locator('#bench-action-message')).to_contain_text('lit flame')
                    press(page,'Light Burner');press(page,'Hold Loop in Flame')
                    expect(page.get_by_text('Hot exposure: 3.0 / 3 model seconds.',exact=False)).to_be_visible(timeout=120000)
                    # The label is rounded to 0.1 s; wait beyond that rounding window.
                    page.wait_for_timeout(250)
                    if i==1:
                        page.get_by_role('region',name='Experiment controls',exact=True).evaluate('(el)=>el.scrollTop=0')
                        page.screenshot(path=str(out/f'lab08-lilac-{width}.png'))
                    press(page,'Record Flame Observation');progress(page,i*3+2,12)
                    press(page,'Clear Used Trace')
                    expect(page.locator('#bench-action-message')).to_contain_text('below 50')
                    press(page,'Move Loop to Rest');press(page,'Put Out Burner')
                    deadline=time.monotonic()+100
                    while time.monotonic()<deadline and float(page.get_by_label('Loop model temperature',exact=True).inner_text().split()[0])>=50:page.wait_for_timeout(500)
                    press(page,'Clear Used Trace')
                    if i<3:progress(page,(i+1)*3,12)
                    print(f'FLAME {width} sample {i+1} finished',flush=True)
                done(page);viewport(page,width);refresh(page,12,12)
                expect(page.get_by_role('button',name='Light Burner',exact=True)).to_be_visible()
                page.get_by_role('link',name='View Results',exact=True).press('Enter')
                expect(page.get_by_role('heading',name='Experiment Results',exact=True)).to_be_visible()
                expect(page.get_by_text('Used Trace Waste',exact=True)).to_be_visible()
                for color in ['Yellow','Lilac','Orange-red','Blue-green']:expect(page.get_by_text(color,exact=False).last).to_be_visible()
                check(f'{width}: four actual trace exposures, required colors, hot-clear guard and cooled waste complete flame tests')

            if args.start_at<=9:
                start(page,'exp-oxides-009',6)
                for i,(value,group) in enumerate([(7,'neutral'),(10,'basic'),(5,'acidic')]):
                    press(page,'Pour');progress(page,2*i+1,6)
                    page.get_by_label('Indicator',exact=False).select_option('universal-paper')
                    press(page,'Test Sample')
                    page.get_by_label('Estimated pH',exact=True).fill(str(value))
                    page.get_by_role('combobox',name='Sample Group',exact=False).select_option(group)
                    press(page,'Record Reading')
                    if i<2:progress(page,2*i+2,6)
                done(page);viewport(page,width);refresh(page,6,6)
                page.screenshot(path=str(out/f'lab09-samples-{width}.png'))
                page.get_by_role('link',name='View Results',exact=True).press('Enter')
                expect(page.get_by_text('MgO-derived Suspension: pH 10 (paper estimate)',exact=True)).to_be_visible()
                expect(page.get_by_text('Dissolved CO₂ Sample: pH 5 (paper estimate)',exact=True)).to_be_visible()
                check(f'{width}: oxide comparison records neutral water, basic suspension and weakly acidic CO2 samples')

            start(page,'exp-halogen-displacement-010',24)
            for i,color in enumerate([2,3,3,2,3,3]):
                press(page,'Pour');progress(page,4*i+1,24)
                press(page,'Add Halogen (0.40 mL)');progress(page,4*i+2,24)
                press(page,'Pour');progress(page,4*i+3,24)
                page.get_by_label('Upper-Layer Color',exact=True).select_option(str(color))
                page.get_by_label('Reaction Outcome',exact=True).select_option('reaction' if i<3 else 'none')
                press(page,'Record Layer Observation')
                expect(page.locator('#bench-action-message')).to_contain_text('Mix until')
                for attempt in range(8):
                    press(page,'Start Mixing');page.wait_for_timeout(6000);press(page,'Stop Mixing')
                    if page.get_by_text('Upper layer:',exact=False).last.inner_text().startswith('Upper layer:'):break
                expect(page.get_by_text('Upper layer:',exact=False).last).to_contain_text('Compare this')
                if i==1:
                    page.get_by_role('region',name='Experiment controls',exact=True).evaluate('(el)=>el.scrollTop=0')
                    page.screenshot(path=str(out/f'lab10-layers-{width}.png'))
                press(page,'Record Layer Observation')
                if i<5:progress(page,4*i+4,24)
            done(page);viewport(page,width);refresh(page,24,24)
            page.get_by_role('link',name='Back to Details',exact=True).press('Enter')
            page.get_by_role('link',name='View Laboratory',exact=True).first.press('Enter');done(page)
            page.go_back();page.go_forward();done(page)
            page.get_by_role('link',name='View Results',exact=True).press('Enter')
            expect(page.get_by_text('No displacement',exact=False)).to_have_count(3)
            page.screenshot(path=str(out/f'lab10-results-{width}.png'),full_page=True)
            check(f'{width}: six finite reaction/no-reaction trials require transfer, actual partition and correct observations')
            check(f'{width}: halogen refresh, supporting pages and browser Back/Forward preserve verified completion')
            page.get_by_role('link',name='Back to Laboratory',exact=True).press('Enter')
            press(page,'Reset Experiment');progress(page,0,24)
            if args.start_at<=8:
                page.goto(args.url+'/experiments/exp-flame-tests-008/lab',wait_until='networkidle');done(page)
                check(f'{width}: halogen reset leaves completed flame session isolated')
            context.close()
        browser.close()
except Exception:
    try:
        report['lastText']=page.locator('body').inner_text()
        page.screenshot(path=str(out/'lab07-10-failure.png'),full_page=True)
    except Exception:pass
    report['failure']=traceback.format_exc()
    print(report['failure'],flush=True)
finally:
    (out/f'lab07-10-report-{args.width or "all"}.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print(f'{len(report["checks"])} checks; {len(report["errors"])} console/page errors',flush=True)
if report.get('failure') or report['errors']:raise SystemExit(1)
