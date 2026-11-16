"""LAB-04/05/06: exercise student controls on a real shared WebGL bench, no store mutation."""
import argparse
import json
import traceback
import time
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
sys.stdout.reconfigure(encoding='utf-8')
parser = argparse.ArgumentParser()
parser.add_argument('--url', default='http://127.0.0.1:5176')
parser.add_argument('--renderer', choices=['default','swiftshader'], default='default')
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
    target=page.get_by_text(f'{n} of {total} steps validated', exact=True)
    deadline=time.monotonic()+180
    printed=0
    while time.monotonic()<deadline:
        if target.count() and target.is_visible():return
        if time.monotonic()>printed:
            print('WAIT '+str(n)+'/'+str(total)+' '+page.get_by_role('region',name='Experiment controls',exact=True).inner_text()[:650].replace('\n',' | '),flush=True)
            printed=time.monotonic()+25
        page.wait_for_timeout(1000)
    expect(target).to_be_visible(timeout=1000)

def completed(page):
    expect(page.get_by_text('Experiment completed', exact=True)).to_be_visible(timeout=180000)

def no_overflow(page, width):
    check(f'{width}: immersive viewport has no page overflow', page.evaluate('document.documentElement.scrollWidth == innerWidth && document.documentElement.scrollHeight <= innerHeight + 1'))

def start(page, id, steps):
    page.goto(args.url + '/experiments/' + id, wait_until='networkidle')
    page.get_by_role('link', name='Start 3D Experiment', exact=True).first.press('Enter')
    if page.get_by_role('checkbox').count():
        page.get_by_role('checkbox').first.check()
    # Existing hazardous-entry gate, if present, is acknowledged through its UI.
    if page.get_by_role('button', name='Continue to Laboratory', exact=True).count():
        press(page, 'Continue to Laboratory')
    page.locator('canvas').wait_for(timeout=60000)
    progress(page, 0, steps)

def read_burette(page, value):
    page.get_by_label('Viewing Position', exact=True).select_option('level')
    page.get_by_label('Meniscus Edge', exact=True).select_option('bottom')
    page.get_by_label('Your Burette Reading (mL)', exact=True).fill(str(value))
    press(page, 'Record Burette Reading')

def read_temperature(page):
    value=page.get_by_label('Current model temperature', exact=True).inner_text().split()[0]
    page.get_by_label('Your Temperature Reading', exact=False).fill(value)
    press(page, 'Record Temperature')

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe', headless=True, args=['--enable-webgl']+(['--enable-unsafe-swiftshader','--use-angle=swiftshader'] if args.renderer=='swiftshader' else []))
        for width in [1440, 375]:
            context = browser.new_context(viewport={'width':width,'height':900},is_mobile=width==375,has_touch=width==375)
            page = context.new_page()
            page.on('pageerror',lambda e:report['errors'].append(str(e)))
            page.on('console',lambda m:report['errors'].append(m.text) if m.type=='error' else None)
            start(page,'exp-colloids-004',6)
            check(f'{width}: colloids details opens correct single-renderer lab', page.locator('canvas').count()==1)
            for i,(id,answer) in enumerate([('beaker-100','0'),('beaker-100~2','0'),('beaker-100~3','1')]):
                press(page,'Pour');progress(page,i*2+1,6)
                page.get_by_label('Aim at Sample',exact=True).select_option(id)
                page.get_by_label('What Can You See?',exact=True).select_option(answer)
                if i==0:
                    press(page,'Record Light Observation')
                    expect(page.get_by_role('alert')).to_contain_text('Turn on the light')
                    press(page,'Turn Light On')
                page.get_by_label('Light Position',exact=True).select_option('above')
                press(page,'Record Light Observation')
                expect(page.get_by_role('alert')).to_contain_text('Turn on the light')
                page.get_by_label('Light Position',exact=True).select_option('through')
                page.get_by_label('What Can You See?',exact=True).select_option(str(1-int(answer)))
                press(page,'Record Light Observation')
                expect(page.get_by_role('alert')).to_contain_text('try again')
                page.get_by_label('What Can You See?',exact=True).select_option(answer)
                if i==2:
                    page.wait_for_timeout(1200)
                    page.screenshot(path=str(out/f'lab04-colloid-{width}.png'))
                press(page,'Record Light Observation')
                if i<2: progress(page,i*2+2,6)
            completed(page);no_overflow(page,width)
            check(f'{width}: three actual pours and lit, aligned, correct observations complete optics')
            page.wait_for_timeout(1200);page.reload(wait_until='networkidle');completed(page)
            expect(page.get_by_text('Your lab session was restored.',exact=True)).to_be_visible()
            check(f'{width}: optics completion, light and readings restore on refresh')
            page.get_by_role('link',name='View Results',exact=True).press('Enter')
            expect(page.get_by_text('Starch Dispersion: Beam readily visible (visual observation)',exact=True)).to_be_visible()
            check(f'{width}: optics results use recorded observations')

            start(page,'exp-titration-005',5)
            press(page,'Pour');progress(page,1,5)
            press(page,'Add Indicator');progress(page,2,5)
            read_burette(page,40)
            expect(page.get_by_role('alert')).to_contain_text('Check the burette scale')
            read_burette(page,5);progress(page,3,5)
            press(page,'Open Stopcock');press(page,'Add 1 mL')
            expect(page.get_by_role('alert')).to_contain_text('Start Swirling')
            press(page,'Start Swirling')
            for i in range(20):
                press(page,'Add 1 mL');page.wait_for_timeout(500)
            progress(page,3,5)
            check(f'{width}: equivalence does not falsely finish the titration')
            press(page,'Add One Drop (0.02 mL)');progress(page,4,5)
            press(page,'Close Stopcock')
            read_burette(page,25)
            expect(page.get_by_role('alert')).to_contain_text('wait for a stable endpoint')
            expect(page.get_by_text('Stopcock is closed. Stable endpoint: 30 / 30 model seconds.',exact=False)).to_be_visible(timeout=240000)
            page.screenshot(path=str(out/f'lab05-endpoint-{width}.png'))
            read_burette(page,25);completed(page);no_overflow(page,width)
            check(f'{width}: actual stopcock, swirling, endpoint hold and readings complete titration')
            page.get_by_role('link',name='Back to Details',exact=True).press('Enter')
            page.get_by_role('link',name='View Laboratory',exact=True).first.press('Enter');completed(page)
            page.go_back();page.go_forward();completed(page)
            page.get_by_role('link',name='View Results',exact=True).press('Enter')
            expect(page.get_by_text('Delivered volume = final',exact=False)).to_contain_text('20.00 mL')
            check(f'{width}: titration results and supporting-page Back/Forward preserve real session')

            start(page,'exp-heat-dissolution-006',8)
            press(page,'Pour')
            expect(page.get_by_role('alert')).to_contain_text('Open the cup lid')
            for i,label in enumerate(['NaOH','NH₄NO₃']):
                press(page,'Open '+label+' Lid');press(page,'Pour');progress(page,i*4+1,8)
                read_temperature(page)
                expect(page.get_by_role('alert')).to_contain_text('Close the cup lid')
                press(page,'Close '+label+' Lid');read_temperature(page);progress(page,i*4+2,8)
                press(page,'Open '+label+' Lid')
                for _ in range(4):press(page,'Add 1 g '+label)
                progress(page,i*4+3,8)
                press(page,'Close '+label+' Lid');press(page,'Start '+label+' Stirring')
                expect(page.get_by_text('Undissolved solid: 0.00 g.',exact=False)).to_be_visible(timeout=180000)
                page.wait_for_timeout(600)
                if i==1:page.screenshot(path=str(out/f'lab06-thermometer-{width}.png'))
                read_temperature(page)
                if i==0:progress(page,4,8)
            completed(page);no_overflow(page,width)
            check(f'{width}: separate calorimeter trials require water, baselines, solids, dissolution and final readings')
            page.wait_for_timeout(1200);page.reload(wait_until='networkidle');completed(page)
            page.get_by_role('link',name='View Results',exact=True).press('Enter')
            expect(page.get_by_role('heading',name='NaOH: Exothermic',exact=True)).to_be_visible()
            expect(page.get_by_role('heading',name='NH₄NO₃: Endothermic',exact=True)).to_be_visible()
            expect(page.get_by_text('Solution mass: 104.0 g.',exact=False)).to_have_count(2)
            page.screenshot(path=str(out/f'lab06-results-{width}.png'),full_page=True)
            check(f'{width}: persisted calorimetry results use actual 104 g solution and opposite heat signs')
            page.get_by_role('link',name='Back to Laboratory',exact=True).press('Enter')
            page.on('dialog',lambda d:d.accept());press(page,'Reset Experiment');progress(page,0,8)
            expect(page.get_by_label('NaOH Pre-weighed Portion mass',exact=True)).to_have_text('4.00 g')
            page.goto(args.url+'/experiments/exp-colloids-004/lab',wait_until='networkidle');completed(page)
            check(f'{width}: calorimetry reset restores portions and leaves optics session isolated')
            context.close()
        browser.close()
except Exception:
    try:
        page.screenshot(path=str(out/'lab04-06-failure.png'),timeout=5000)
        report['last_page']=page.locator('body').inner_text()[-7500:]
    except Exception:pass
    report['failure']=traceback.format_exc()
    print(report['failure'],flush=True)
finally:
    (ROOT/'artifacts/lab04-06-browser.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
if report.get('failure') or report['errors']:raise SystemExit(1)
