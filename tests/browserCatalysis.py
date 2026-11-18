"""LAB-14: student-only controls and instrument readings at desktop/mobile."""
import argparse,json,sys,traceback
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
expect.set_options(timeout=30000);sys.stdout.reconfigure(encoding='utf-8')
root=Path(__file__).resolve().parents[1];out=root/'output/playwright';out.mkdir(parents=True,exist_ok=True)
parser=argparse.ArgumentParser();parser.add_argument('--url',default='http://127.0.0.1:5178');args=parser.parse_args()
r={'checks':[],'errors':[]}
def check(s,ok=True):
 assert ok,s
 r['checks'].append(s);print('PASS '+s,flush=True)
def press(p,s):p.get_by_role('button',name=s,exact=True).press('Enter')
def progress(p,n):expect(p.get_by_text(f'{n} of 5 steps validated',exact=True)).to_be_visible(timeout=120000)
def gate(p):
 p.wait_for_function("!!document.querySelector('canvas') || [...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='Continue to Laboratory')",timeout=60000)
 if p.get_by_role('checkbox').count():p.get_by_role('checkbox').check();press(p,'Continue to Laboratory')
 p.locator('canvas').wait_for(timeout=60000)
def record(p):
 press(p,'Capture Both Readings')
 values=[p.get_by_label('Held '+name+' volume',exact=True).inner_text()for name in ['control','catalyst']]
 p.get_by_label('Your Control Reading (mL)',exact=True).fill(values[0]);p.get_by_label('Your Catalyst Reading (mL)',exact=True).fill(values[1]);press(p,'Record Syringe Readings');return values
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',headless=True,args=['--enable-webgl'])
  for width in [1440,375]:
   c=b.new_context(viewport={'width':width,'height':900},is_mobile=width==375,has_touch=width==375);p=c.new_page();p.on('pageerror',lambda e:r['errors'].append(str(e)));p.on('dialog',lambda d:d.accept())
   p.goto(args.url+'/experiments/exp-catalysis-014',wait_until='networkidle');p.get_by_role('link',name='Start 3D Experiment',exact=True).first.press('Enter');gate(p);progress(p,0)
   press(p,'Add Prepared MnO₂ (0.050 g)');expect(p.locator('#bench-action-message')).to_contain_text('initial syringe readings')
   if width==375:press(p,'Lab options')
   goggles=p.locator('button[title^="Safety goggles"]:visible')
   if goggles.get_attribute('aria-pressed')!='true':goggles.press('Enter')
   if width==375:p.keyboard.press('Escape')
   press(p,'Pour');progress(p,1);press(p,'Pour');progress(p,2);initial=record(p);progress(p,3);press(p,'Add Prepared MnO₂ (0.050 g)');progress(p,4)
   added=float(p.get_by_label('Active model time',exact=True).inner_text());press(p,'Capture Both Readings');expect(p.locator('#bench-action-message')).to_contain_text('30 active model seconds')
   p.wait_for_timeout(1300);p.reload(wait_until='networkidle');gate(p);progress(p,4);expect(p.get_by_text('Your lab session was restored.',exact=True)).to_be_visible()
   p.wait_for_function("Number(document.querySelector('[aria-label=\"Active model time\"]').textContent)>"+str(added+31),timeout=120000)
   p.screenshot(path=str(out/f'lab14-syringes-{width}.png'));final=record(p);expect(p.get_by_text('Experiment completed',exact=True)).to_be_visible();check(f'{width}: actual gas collection, same-time paired readings, timed catalyst effect and refresh complete the workflow',float(final[1])-float(initial[1])>float(final[0])-float(initial[0]))
   check(f'{width}: one renderer and no page overflow',p.locator('canvas').count()==1 and p.evaluate('document.documentElement.scrollWidth===innerWidth && document.documentElement.scrollHeight<=innerHeight+1'))
   p.get_by_role('link',name='View Results',exact=True).press('Enter');expect(p.get_by_role('heading',name='Your Oxygen Collection Rates',exact=True)).to_be_visible();p.screenshot(path=str(out/f'lab14-results-{width}.png'),full_page=True)
   p.get_by_role('link',name='Back to Laboratory',exact=True).press('Enter');expect(p.get_by_text('Experiment completed',exact=True)).to_be_visible();p.go_back();p.go_forward();expect(p.get_by_text('Experiment completed',exact=True)).to_be_visible();press(p,'Reset Experiment');progress(p,0);check(f'{width}: actual results, Back/Forward and reset work');c.close()
  b.close()
except Exception:r['failure']=traceback.format_exc();print(r['failure'],flush=True)
finally:(out/'lab14-browser.json').write_text(json.dumps(r,indent=2),encoding='utf-8')
print(f'{len(r["checks"])} checks; {len(r["errors"])} errors',flush=True)
if r.get('failure') or r['errors']:raise SystemExit(1)
