"""LAB-11: actual student controls at desktop and 375px, no scientific store writes."""
import argparse,json,sys,traceback
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
expect.set_options(timeout=30000)
sys.stdout.reconfigure(encoding='utf-8')
ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--url',default='http://127.0.0.1:5177');args=parser.parse_args()
out=ROOT/'output/playwright';out.mkdir(parents=True,exist_ok=True)
r={'checks':[],'errors':[]}
def check(s,ok=True):
 assert ok,s
 r['checks'].append(s);print('PASS '+s,flush=True)
def press(p,s):p.get_by_role('button',name=s,exact=True).press('Enter')
def progress(p,n):expect(p.get_by_text(f'{n} of 10 steps validated',exact=True)).to_be_visible(timeout=120000)
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',headless=True,args=['--enable-webgl'])
  for width in [1440,375]:
   context=browser.new_context(viewport={'width':width,'height':900},is_mobile=width==375,has_touch=width==375)
   p=context.new_page();p.on('pageerror',lambda e:r['errors'].append(str(e)));p.on('console',lambda m:r['errors'].append(m.text) if m.type=='error' else None);p.on('dialog',lambda d:d.accept())
   p.goto(args.url+'/experiments/exp-conductivity-011',wait_until='networkidle');p.get_by_role('link',name='Start 3D Experiment',exact=True).first.press('Enter');p.locator('canvas').wait_for(timeout=60000);progress(p,0)
   check(f'{width}: conductivity opens its own single-renderer laboratory',p.locator('canvas').count()==1)
   press(p,'Switch On');expect(p.locator('#bench-action-message')).to_contain_text('Connect the circuit');press(p,'Connect Circuit')
   values=[]
   for i,id in enumerate(['beaker-100','beaker-100~2','beaker-100~3','beaker-100~4']):
    press(p,'Pour');progress(p,2*i+1)
    p.get_by_role('combobox',name='Test Beaker',exact=False).select_option(id);press(p,'Place Electrodes');press(p,'Switch On')
    expect(p.get_by_text('Circuit complete; electrodes in liquid.',exact=False)).to_be_visible()
    value=p.get_by_label('Model conductivity',exact=True).inner_text();values.append(float(value))
    p.get_by_label('Your Conductivity Reading',exact=False).fill('0.4');press(p,'Record Conductivity');expect(p.locator('#bench-action-message')).to_contain_text('copy the current meter reading')
    p.get_by_label('Your Conductivity Reading',exact=False).fill(value)
    if i==1:p.screenshot(path=str(out/f'lab11-salt-meter-{width}.png'))
    press(p,'Record Conductivity');progress(p,2*i+2)
    press(p,'Lift Electrodes');expect(p.locator('#bench-action-message')).to_contain_text('Switch off')
    press(p,'Switch Off');press(p,'Lift Electrodes');press(p,'Place Electrodes');expect(p.locator('#bench-action-message')).to_contain_text('Rinse the electrodes')
    press(p,'Rinse Electrodes (5 mL)');expect(p.get_by_label('Rinse Waste volume',exact=True)).to_have_text(f'{5*(i+1):.1f} mL',timeout=120000);expect(p.get_by_role('button',name='Pour',exact=True)).to_be_enabled(timeout=30000)
    if i==0:
     p.wait_for_timeout(1300);p.reload(wait_until='networkidle');progress(p,2);expect(p.get_by_text('Your lab session was restored.',exact=True)).to_be_visible();expect(p.get_by_role('button',name='Switch On',exact=True)).to_be_visible()
   check(f'{width}: four actual samples require contact, correct readings, power-off handling and consumed rinse water',values[1]>values[2]>values[0] and values[0]==values[3])
   press(p,'Pour');progress(p,9);p.get_by_role('combobox',name='Test Beaker',exact=False).select_option('beaker-100~2');press(p,'Place Electrodes');press(p,'Switch On')
   value=p.get_by_label('Model conductivity',exact=True).inner_text();check(f'{width}: dilution lowers the measured conductivity',.49<float(value)/values[1]<.51)
   p.get_by_label('Your Conductivity Reading',exact=False).fill(value);press(p,'Record Conductivity');expect(p.get_by_text('Experiment completed',exact=True)).to_be_visible()
   check(f'{width}: completed lab fits the viewport',p.evaluate('document.documentElement.scrollWidth===innerWidth && document.documentElement.scrollHeight<=innerHeight+1'))
   p.get_by_role('link',name='View Results',exact=True).press('Enter');expect(p.get_by_role('heading',name='Your Recorded Readings',exact=True)).to_be_visible();expect(p.get_by_text('mS/cm (student estimate)',exact=False)).to_have_count(5);p.screenshot(path=str(out/f'lab11-results-{width}.png'),full_page=True)
   p.get_by_role('link',name='Back to Laboratory',exact=True).press('Enter');p.get_by_role('link',name='Back to Details',exact=True).press('Enter');p.get_by_role('link',name='View Laboratory',exact=True).first.press('Enter');expect(p.get_by_text('Experiment completed',exact=True)).to_be_visible();p.go_back();p.go_forward();expect(p.get_by_text('Experiment completed',exact=True)).to_be_visible()
   press(p,'Reset Experiment');progress(p,0);expect(p.get_by_role('button',name='Connect Circuit',exact=True)).to_be_visible();check(f'{width}: results, Back/Forward, safe power-off restoration and reset preserve actual evidence')
   context.close()
  browser.close()
except Exception:r['failure']=traceback.format_exc();print(r['failure'],flush=True)
finally:(out/'lab11-browser.json').write_text(json.dumps(r,ensure_ascii=False,indent=2),encoding='utf-8')
print(f'{len(r["checks"])} checks; {len(r["errors"])} errors',flush=True)
if r.get('failure') or r['errors']:raise SystemExit(1)
