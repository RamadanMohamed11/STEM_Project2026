"""Real student controls: finite qualitative tests, desktop and mobile. No scientific-state injection."""
import argparse,json,sys,traceback
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
expect.set_options(timeout=30000);sys.stdout.reconfigure(encoding='utf-8')
parser=argparse.ArgumentParser();parser.add_argument('--url',default='http://127.0.0.1:5178');parser.add_argument('--lab',type=int,default=15);args=parser.parse_args()
root=Path(__file__).resolve().parents[1];out=root/'output/playwright';out.mkdir(parents=True,exist_ok=True)
r={'checks':[],'errors':[]}
def press(p,name):p.get_by_role('button',name=name,exact=True).press('Enter')
def check(name,ok=True):
 assert ok,name
 r['checks'].append(name);print('PASS '+name,flush=True)
def gate(p):
 p.wait_for_function("!!document.querySelector('canvas') || [...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='Continue to Laboratory')",timeout=60000)
 if p.get_by_role('checkbox').count():p.get_by_role('checkbox').check();press(p,'Continue to Laboratory')
 p.locator('canvas').wait_for(timeout=60000)
try:
 with sync_playwright()as pw:
  b=pw.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',headless=True,args=['--enable-webgl'])
  for width in [1440,375]:
   c=b.new_context(viewport={'width':width,'height':900},is_mobile=width==375,has_touch=width==375);p=c.new_page();p.on('pageerror',lambda e:r['errors'].append(str(e)));p.on('dialog',lambda d:d.accept())
   id='exp-anions-015' if args.lab==15 else 'exp-cations-016'
   p.goto(args.url+'/experiments/'+id,wait_until='networkidle');p.get_by_role('link',name='Start 3D Experiment',exact=True).first.press('Enter');gate(p)
   total=6 if args.lab==15 else 20
   def progress(n):expect(p.get_by_text(f'{n} of {total} steps validated',exact=True)).to_be_visible(timeout=120000)
   progress(0)
   if width==375:press(p,'Lab options')
   goggles=p.locator('button[title^="Safety goggles"]:visible')
   if goggles.get_attribute('aria-pressed')!='true':goggles.press('Enter')
   if width==375:p.keyboard.press('Escape')
   done=0
   for i,colors in enumerate([[1],[0]] if args.lab==15 else [[2,2],[3,3],[4,4],[1,0]]):
    press(p,'Pour');done+=1;progress(done)
    for color in colors:
     p.get_by_role('button',name='Add Test Reagent',exact=False).press('Enter');done+=1;progress(done)
     if i==0:
      p.wait_for_timeout(1200);p.reload(wait_until='networkidle');gate(p);progress(done);expect(p.get_by_text('Your lab session was restored.',exact=True)).to_be_visible()
     p.get_by_label('Your Observation',exact=True).select_option(str(color))
     try:expect(p.get_by_role('button',name='Record Observation',exact=True)).to_be_enabled()
     except Exception:
      r['lab_snapshot']=json.loads(p.evaluate("id=>sessionStorage.getItem('stem-lab-session:'+id)",id) or 'null');r['page']=p.locator('body').inner_text();raise
     press(p,'Record Observation');done+=1
     if done<total:progress(done)
   expect(p.get_by_text('Experiment completed',exact=True)).to_be_visible();check(f'{width}: actual finite additions, precipitation/comparison observations and refresh finish LAB-{args.lab}')
   check(f'{width}: one renderer, no outer scroll/overflow',p.locator('canvas').count()==1 and p.evaluate('document.documentElement.scrollWidth===innerWidth && document.documentElement.scrollHeight<=innerHeight+1'))
   p.screenshot(path=str(out/f'lab{args.lab}-completed-{width}.png'))
   p.get_by_role('link',name='View Results',exact=True).press('Enter');expect(p.get_by_role('heading',name='Experiment Results',exact=True)).to_be_visible();p.screenshot(path=str(out/f'lab{args.lab}-results-{width}.png'),full_page=True)
   p.get_by_role('link',name='Back to Laboratory',exact=True).press('Enter');expect(p.get_by_text('Experiment completed',exact=True)).to_be_visible();p.go_back();p.go_forward();expect(p.get_by_text('Experiment completed',exact=True)).to_be_visible();press(p,'Reset Experiment');progress(0);check(f'{width}: results, Back/Forward and reset retain the correct identity');c.close()
  b.close()
except Exception:r['failure']=traceback.format_exc();print(r['failure'],flush=True)
finally:(out/f'lab{args.lab}-browser.json').write_text(json.dumps(r,indent=2),encoding='utf-8')
print(f'{len(r["checks"])} checks; {len(r["errors"])} errors',flush=True)
if r.get('failure') or r['errors']:raise SystemExit(1)
