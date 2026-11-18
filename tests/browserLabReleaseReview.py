"""Final route/viewport/texture check after LAB-04–06; all scientific actions use UI."""
import base64
import json
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
expect.set_options(timeout=30000)

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'output/playwright'
OUT.mkdir(parents=True,exist_ok=True)
report={'checks':[],'errors':[],'renderers':[]}
parser=argparse.ArgumentParser()
parser.add_argument('--url',default='http://127.0.0.1:5176')
BASE=parser.parse_args().url

def check(name,ok=True):
    assert ok,name
    report['checks'].append(name)
    print('PASS '+name,flush=True)

def mode(page,name,width):
    if width==375:page.get_by_role('button',name='Lab options',exact=True).press('Enter')
    page.get_by_role('radio',name=name,exact=True).press('Enter')
    if width==375:page.keyboard.press('Escape')

def press(page,name):page.get_by_role('button',name=name,exact=True).press('Enter')

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',headless=True,args=['--enable-webgl'])
    for width in [1440,375]:
        context=browser.new_context(viewport={'width':width,'height':900},is_mobile=width==375,has_touch=width==375,reduced_motion='reduce')
        page=context.new_page()
        page.on('pageerror',lambda e:report['errors'].append(str(e)))
        page.on('console',lambda m:report['errors'].append(m.text) if m.type=='error' else None)
        for id,title in [('exp-colloids-004','Distinguishing Solutions and Colloids'),('exp-titration-005','Acid-Base Neutralization Titration'),('exp-heat-dissolution-006','Measuring Heat of Solution in a Calorimeter')]:
            page.goto(BASE+'/experiments/'+id+'/lab',wait_until='networkidle')
            if page.get_by_role('checkbox').count():
                page.get_by_role('checkbox').check()
                page.get_by_role('button',name='Continue to Laboratory',exact=True).press('Enter')
            expect(page.get_by_role('heading',name=title,exact=True)).to_be_visible()
            page.locator('canvas').wait_for(timeout=60000)
            page.wait_for_timeout(1000)
            check(f'{width}: direct {id} has one renderer and no page overflow',page.locator('canvas').count()==1 and page.evaluate('document.documentElement.scrollWidth===innerWidth && document.documentElement.scrollHeight<=innerHeight+1'))
            page.screenshot(path=str(OUT/f'lab-final-{id}-{width}.png'))
            if id=='exp-titration-005':
                rendered=page.evaluate("""async()=>{
                  const url=performance.getEntriesByType('resource').map(r=>r.name).find(u=>u.includes('@react-three_fiber.js'));
                  const fiber=await import(url),root=[...fiber._roots.values()][0].store.getState(),context=root.gl.getContext();
                  const ext=context.getExtension('WEBGL_debug_renderer_info');let texture=null;
                  root.scene.getObjectByName('burette').traverse(o=>{if(o.material?.map?.image?.width===512&&o.material.map.image.height===1536)texture=o.material.map.image.toDataURL()});
                  return {renderer:ext?context.getParameter(ext.UNMASKED_RENDERER_WEBGL):context.getParameter(context.RENDERER),texture};
                }""")
                assert rendered['texture']
                (OUT/f'lab05-real-scale-{width}.png').write_bytes(base64.b64decode(rendered.pop('texture').split(',')[1]))
                report['renderers'].append({'width':width,**rendered})
                check(f'{width}: actual burette scale texture is present on the live model')
            if width==375:page.get_by_role('button',name='Lab options',exact=True).press('Enter')
            page.get_by_role('radio',name='Free',exact=True).press('Enter')
            if width==375:
                page.keyboard.press('Escape')
                expect(page.get_by_role('button',name='Lab options',exact=True)).to_be_focused()
            expect(page.get_by_text('Free mode: guided steps are paused.',exact=True)).to_be_visible()
            check(f'{width}: {id} keeps keyboard mode/menu behavior with reduced motion')
            if id=='exp-heat-dissolution-006':
                mode(page,'Guided',width)
                press(page,'Open NaOH Lid');press(page,'Pour')
                expect(page.get_by_text('1 of 8 steps validated',exact=True)).to_be_visible(timeout=120000)
                press(page,'Close NaOH Lid')
                page.get_by_label('Your Temperature Reading',exact=False).fill('25')
                press(page,'Record Temperature')
                expect(page.get_by_text('2 of 8 steps validated',exact=True)).to_be_visible()
                press(page,'Open NaOH Lid');press(page,'Add 1 g NaOH')
                mode(page,'Free',width)
                expect(page.get_by_role('combobox',name='From',exact=True)).to_have_value('beaker~2')
                expect(page.get_by_label('Amount (mL)',exact=True)).to_have_value('100')
                page.get_by_role('combobox',name='To',exact=True).select_option('calorimeter~2')
                press(page,'Open NH₄NO₃ Lid');press(page,'Pour')
                expect(page.get_by_label('NH₄NO₃ Cup volume',exact=True)).to_have_text('100.0 mL',timeout=120000)
                expect(page.get_by_text('2 of 8 steps validated',exact=True)).to_be_visible()
                mode(page,'Guided',width)
                expect(page.get_by_text('The bench no longer matches the saved step.',exact=False)).to_be_visible()
                page.on('dialog',lambda d:d.accept());press(page,'Reset Experiment')
                check(f'{width}: Free-mode liquid controls remain valid during a solid step and cannot advance the guide')
        page.goto(BASE+'/experiments/not-a-real-experiment/lab',wait_until='networkidle')
        expect(page.get_by_role('heading',name='Experiment not found',exact=True)).to_be_visible()
        check(f'{width}: unknown direct ID has no salt fallback',page.locator('canvas').count()==0)
        page.goto(BASE+'/experiments/exp-ethylene-prep-022/lab',wait_until='networkidle')
        expect(page.get_by_role('heading',name='This lab is not available yet',exact=True)).to_be_visible()
        check(f'{width}: planned direct laboratory stays unavailable',page.locator('canvas').count()==0)
        context.close()
    browser.close()
(ROOT/'artifacts/lab04-06-release-review.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
if report['errors']:raise SystemExit(1)
