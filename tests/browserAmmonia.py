"""Approved LAB-13 connected apparatus, actual pressure and finite water, no store writes."""
import argparse,json,sys,traceback
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
expect.set_options(timeout=30000)
sys.stdout.reconfigure(encoding='utf-8');root=Path(__file__).resolve().parents[1];out=root/'output/playwright';out.mkdir(parents=True,exist_ok=True)
parser=argparse.ArgumentParser();parser.add_argument('--url',default='http://127.0.0.1:5177');args=parser.parse_args()
r={'checks':[],'errors':[]}
def check(s,ok=True):
 assert ok,s
 r['checks'].append(s);print('PASS '+s,flush=True)
def press(p,s):p.get_by_role('button',name=s,exact=True).press('Enter')
def progress(p,n):expect(p.get_by_text(f'{n} of 6 steps validated',exact=True)).to_be_visible(timeout=120000)
def acknowledge(p):
 p.wait_for_function("!!document.querySelector('canvas') || [...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='Continue to Laboratory')",timeout=60000)
 if p.get_by_role('checkbox').count():p.get_by_role('checkbox').check();press(p,'Continue to Laboratory')
 p.locator('canvas').wait_for(timeout=60000)
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',headless=True,args=['--enable-webgl'])
  for width in [1440,375]:
   c=b.new_context(viewport={'width':width,'height':900},is_mobile=width==375,has_touch=width==375,reduced_motion='reduce' if width==375 else 'no-preference');p=c.new_page();p.on('pageerror',lambda e:r['errors'].append(str(e)));p.on('dialog',lambda d:d.accept())
   p.goto(args.url+'/experiments/exp-ammonia-prep-013',wait_until='networkidle');p.get_by_role('link',name='Start 3D Experiment',exact=True).first.press('Enter');acknowledge(p);progress(p,0)
   press(p,'Warm Generator');expect(p.locator('#bench-action-message')).to_contain_text('extraction')
   press(p,'Pour');progress(p,1);press(p,'Start Virtual Extraction');press(p,'Add Indicator (0.04 mL)');progress(p,2)
   if width==375:press(p,'Lab options')
   goggles=p.locator('button[title^="Safety goggles"]:visible')
   if goggles.get_attribute('aria-pressed')!='true':goggles.press('Enter')
   if width==375:p.keyboard.press('Escape')
   press(p,'Connect Vented Apparatus');press(p,'Load Prepared NH₄Cl');progress(p,3);press(p,'Warm Generator')
   p.wait_for_function("Number(document.querySelector('[aria-label=\"Flask ammonia fraction\"]').textContent)>79",timeout=120000)
   p.screenshot(path=str(out/f'lab13-collection-{width}.png'))
   press(p,'Isolate Collection Flask');expect(p.locator('#bench-action-message')).to_contain_text('Stop heating');press(p,'Record Observation');progress(p,4)
   p.wait_for_timeout(1300);p.reload(wait_until='networkidle');acknowledge(p);progress(p,4);expect(p.get_by_text('Your lab session was restored.',exact=True)).to_be_visible();expect(p.get_by_role('button',name='Warm Generator',exact=True)).to_be_visible()
   press(p,'Isolate Collection Flask');press(p,'Connect Water Jet');p.wait_for_timeout(1000);expect(p.get_by_label('Fountain water volume',exact=True)).to_have_text('0.0')
   press(p,'Inject 1 mL Water')
   p.wait_for_function("Number(document.querySelector('[aria-label=\"Fountain water volume\"]').textContent)>150",timeout=120000)
   water=float(p.get_by_label('Fountain water volume',exact=True).inner_text());pressure=float(p.get_by_label('Flask model pressure',exact=True).inner_text())
   check(f'{width}: vented collection, drying, safe isolation, restored heater-off state and pressure-driven partial filling',150<water<240 and pressure<101.3)
   p.wait_for_timeout(6000);press(p,'Record Observation');progress(p,5);press(p,'Test Sample');p.get_by_label('Estimated pH',exact=True).fill('11');p.get_by_label('Sample Group',exact=False).select_option('basic');press(p,'Record Reading');expect(p.get_by_text('Experiment completed',exact=True)).to_be_visible()
   check(f'{width}: actual observations and pH evidence complete one-renderer viewport lab',p.locator('canvas').count()==1 and p.evaluate('document.documentElement.scrollWidth===innerWidth && document.documentElement.scrollHeight<=innerHeight+1'))
   p.screenshot(path=str(out/f'lab13-fountain-{width}.png'));p.get_by_role('link',name='View Results',exact=True).press('Enter');expect(p.get_by_role('heading',name='Ammonia Fountain Results',exact=True)).to_be_visible();p.screenshot(path=str(out/f'lab13-results-{width}.png'),full_page=True)
   p.get_by_role('link',name='Back to Laboratory',exact=True).press('Enter');expect(p.get_by_text('Experiment completed',exact=True)).to_be_visible();p.go_back();p.go_forward();expect(p.get_by_text('Experiment completed',exact=True)).to_be_visible();press(p,'Reset Experiment');progress(p,0);expect(p.get_by_role('button',name='Start Virtual Extraction',exact=True)).to_be_visible();check(f'{width}: real results, browser navigation and reset work');c.close()
  b.close()
except Exception:r['failure']=traceback.format_exc();print(r['failure'],flush=True)
finally:(out/'lab13-browser.json').write_text(json.dumps(r,indent=2),encoding='utf-8')
print(f'{len(r["checks"])} checks; {len(r["errors"])} errors',flush=True)
if r.get('failure') or r['errors']:raise SystemExit(1)
