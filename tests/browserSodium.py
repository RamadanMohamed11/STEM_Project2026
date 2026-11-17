"""LAB-12: real student controls, desktop and mobile, no scientific state writes."""
import argparse,json,sys,traceback
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
expect.set_options(timeout=30000)
sys.stdout.reconfigure(encoding='utf-8')
root=Path(__file__).resolve().parents[1];out=root/'output/playwright';out.mkdir(parents=True,exist_ok=True)
parser=argparse.ArgumentParser();parser.add_argument('--url',default='http://127.0.0.1:5177');args=parser.parse_args()
r={'checks':[],'errors':[]}
def check(s,ok=True):
 assert ok,s
 r['checks'].append(s);print('PASS '+s,flush=True)
def press(p,s):p.get_by_role('button',name=s,exact=True).press('Enter')
def progress(p,n):expect(p.get_by_text(f'{n} of 7 steps validated',exact=True)).to_be_visible(timeout=120000)
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',headless=True,args=['--enable-webgl'])
  for width in [1440,375]:
   c=b.new_context(viewport={'width':width,'height':900},is_mobile=width==375,has_touch=width==375);p=c.new_page();p.on('pageerror',lambda e:r['errors'].append(str(e)));p.on('dialog',lambda d:d.accept())
   p.goto(args.url+'/experiments/exp-sodium-water-012',wait_until='networkidle')
   p.get_by_role('link',name='Start 3D Experiment',exact=True).first.press('Enter');
   p.wait_for_function("!!document.querySelector('canvas') || [...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='Continue to Laboratory')",timeout=60000)
   if p.get_by_role('checkbox').count():p.get_by_role('checkbox').check();press(p,'Continue to Laboratory')
   p.locator('canvas').wait_for(timeout=60000);progress(p,0)
   press(p,'Place Sodium on Water');progress(p,0);press(p,'Pour');progress(p,1);press(p,'Add Indicator (0.04 mL)');progress(p,2)
   p.get_by_label('Your Temperature Reading',exact=False).fill('25');press(p,'Record Temperature');progress(p,3)
   press(p,'Pick Up with Dry Tongs');expect(p.locator('#bench-action-message')).to_contain_text('shield')
   press(p,'Position Safety Shield')
   # Mobile header keeps goggles inside its existing accessible options menu.
   if width==375:press(p,'Lab options')
   goggles=p.locator('button[title^="Safety goggles"]:visible')
   if goggles.get_attribute('aria-pressed')!='true':goggles.press('Enter')
   if width==375:p.keyboard.press('Escape')
   press(p,'Pick Up with Dry Tongs');progress(p,4);press(p,'Place Sodium on Water');progress(p,5)
   p.wait_for_timeout(1300);p.reload(wait_until='networkidle');p.get_by_role('checkbox').check();press(p,'Continue to Laboratory');progress(p,5);expect(p.get_by_text('Your lab session was restored.',exact=True)).to_be_visible()
   p.wait_for_timeout(16000)
   value=p.get_by_label('Current model temperature',exact=True).inner_text().split()[0]
   p.get_by_label('Your Temperature Reading',exact=False).fill(value);press(p,'Record Temperature');progress(p,6)
   press(p,'Test Sample');p.get_by_label('Estimated pH',exact=True).fill('12');p.get_by_label('Sample Group',exact=False).select_option('basic');press(p,'Record Reading')
   expect(p.get_by_text('Experiment completed',exact=True)).to_be_visible();assert '26.6 mL' in p.get_by_text('Hydrogen released by the model:',exact=False).inner_text();check(f'{width}: physical water, dose, tool/PPE guards, finite reaction, refresh and manual readings complete sodium')
   check(f'{width}: one renderer and no horizontal or page overflow',p.locator('canvas').count()==1 and p.evaluate('document.documentElement.scrollWidth===innerWidth && document.documentElement.scrollHeight<=innerHeight+1'))
   p.screenshot(path=str(out/f'lab12-completed-{width}.png'))
   p.get_by_role('link',name='View Results',exact=True).press('Enter');expect(p.get_by_role('heading',name='Sodium Reaction Results',exact=True)).to_be_visible();p.screenshot(path=str(out/f'lab12-results-{width}.png'),full_page=True)
   p.get_by_role('link',name='Back to Laboratory',exact=True).press('Enter');expect(p.get_by_text('Experiment completed',exact=True)).to_be_visible();press(p,'Reset Experiment');progress(p,0);check(f'{width}: actual results, return and reset work');c.close()
  b.close()
except Exception:r['failure']=traceback.format_exc();print(r['failure'],flush=True)
finally:(out/'lab12-browser.json').write_text(json.dumps(r,indent=2),encoding='utf-8')
print(f'{len(r["checks"])} checks; {len(r["errors"])} errors',flush=True)
if r.get('failure') or r['errors']:raise SystemExit(1)
