"""LAB-17 genuine single-trial carbonate titration at desktop/mobile."""
import argparse,json,re,sys,traceback
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
expect.set_options(timeout=30000);sys.stdout.reconfigure(encoding='utf-8')
parser=argparse.ArgumentParser();parser.add_argument('--url',default='http://127.0.0.1:5178');args=parser.parse_args()
root=Path.cwd();out=root/'output/playwright';out.mkdir(parents=True,exist_ok=True)
r={'checks':[],'errors':[]}
def press(p,name):p.get_by_role('button',name=name,exact=True).press('Enter')
def progress(p,n):expect(p.get_by_text(f'{n} of 5 steps validated',exact=True)).to_be_visible(timeout=120000)
def check(name,ok=True):
 assert ok,name
 r['checks'].append(name);print('PASS '+name,flush=True)
def gate(p):
 p.wait_for_function("!!document.querySelector('canvas') || [...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='Continue to Laboratory')",timeout=60000)
 if p.get_by_role('checkbox').count():p.get_by_role('checkbox').check();press(p,'Continue to Laboratory')
 p.locator('canvas').wait_for(timeout=60000)
def read(p):
 scale=p.get_by_role('img',name=re.compile('Enlarged burette scale'))
 value=float(re.search(r'Meniscus near ([\d.]+) mL',scale.get_attribute('aria-label')).group(1))
 p.get_by_label('Viewing Position',exact=True).select_option('level');p.get_by_label('Meniscus Edge',exact=True).select_option('bottom');p.get_by_label('Your Burette Reading (mL)',exact=True).fill(str(value));press(p,'Record Burette Reading');return value
def half(p):
 for i in range(12):press(p,'Add 1 mL')
 for i in range(5):press(p,'Add 0.1 mL')
try:
 with sync_playwright()as pw:
  b=pw.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',headless=True,args=['--enable-webgl'])
  for width in [1440,375]:
   c=b.new_context(viewport={'width':width,'height':900},is_mobile=width==375,has_touch=width==375);p=c.new_page();p.on('pageerror',lambda e:r['errors'].append(str(e)));p.on('dialog',lambda d:d.accept())
   p.goto(args.url+'/experiments/exp-volumetric-titration-017',wait_until='networkidle');p.get_by_role('link',name='Start 3D Experiment',exact=True).first.press('Enter');gate(p);progress(p,0)
   if width==375:press(p,'Lab options')
   goggles=p.locator('button[title^="Safety goggles"]:visible')
   if goggles.get_attribute('aria-pressed')!='true':goggles.press('Enter')
   if width==375:p.keyboard.press('Escape')
   press(p,'Pour');progress(p,1);press(p,'Add Indicator');progress(p,2);initial=read(p);progress(p,3);press(p,'Start Swirling');press(p,'Open Stopcock');half(p)
   p.wait_for_function("Number(document.querySelector('[aria-label=\"Calculated model pH\"]').textContent)>8.1 && Number(document.querySelector('[aria-label=\"Calculated model pH\"]').textContent)<8.6",timeout=60000);progress(p,3);check(f'{width}: first equivalence is alkaline/yellow and cannot complete methyl-orange trial')
   half(p);progress(p,4);press(p,'Close Stopcock');read(p);expect(p.locator('#bench-action-message')).to_contain_text('30 model seconds')
   p.wait_for_timeout(1200);p.reload(wait_until='networkidle');gate(p);progress(p,4);expect(p.get_by_text('Your lab session was restored.',exact=True)).to_be_visible()
   expect(p.get_by_text(re.compile('Stable endpoint: 30 / 30 model seconds'))).to_be_visible(timeout=120000);final=read(p);expect(p.get_by_text('Experiment completed',exact=True)).to_be_visible();check(f'{width}: actual two-stage carbonate reaction, stable endpoint, refresh and both readings complete',abs(final-initial-25)<.06)
   check(f'{width}: one renderer and no overflow',p.locator('canvas').count()==1 and p.evaluate('document.documentElement.scrollWidth===innerWidth && document.documentElement.scrollHeight<=innerHeight+1'));p.screenshot(path=str(out/f'lab17-completed-{width}.png'))
   p.get_by_role('link',name='View Results',exact=True).press('Enter');expect(p.get_by_role('heading',name='Your Titration Calculation',exact=True)).to_be_visible();expect(p.get_by_text(re.compile('0.100 mol/L'))).to_be_visible();p.screenshot(path=str(out/f'lab17-results-{width}.png'),full_page=True)
   p.get_by_role('link',name='Back to Laboratory',exact=True).press('Enter');expect(p.get_by_text('Experiment completed',exact=True)).to_be_visible();p.go_back();p.go_forward();expect(p.get_by_text('Experiment completed',exact=True)).to_be_visible();press(p,'Reset Experiment');progress(p,0);check(f'{width}: correct 2:1 calculated result, Back/Forward and reset');c.close()
  b.close()
except Exception:r['failure']=traceback.format_exc();print(r['failure'],flush=True)
finally:(out/'lab17-browser.json').write_text(json.dumps(r,indent=2),encoding='utf-8')
print(f'{len(r["checks"])} checks; {len(r["errors"])} errors',flush=True)
if r.get('failure') or r['errors']:raise SystemExit(1)
