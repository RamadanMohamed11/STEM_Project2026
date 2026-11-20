"""Verify that the optional lab tour reacts to real controls, with Vite running locally."""

import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def open_lab(page, base_url, experiment_id):
    page.goto(f'{base_url}/experiments/{experiment_id}/lab', wait_until='networkidle')
    page.wait_for_function("""() => document.querySelector('canvas') ||
      [...document.querySelectorAll('button')].some(b => b.textContent.trim() === 'Continue to Laboratory')""")
    gate = page.get_by_role('button', name='Continue to Laboratory', exact=True)
    if gate.count():
        page.get_by_role('checkbox').first.check()
        gate.click()
    expect(page.locator('canvas')).to_be_visible(timeout=30000)


def action(page, label):
    return page.get_by_role('button', name=label, exact=True)


def spotlight_targets(page, control, side_card=True):
    cutout = page.locator('[data-lab-tour-spotlight]')
    expect(cutout).to_have_css('border-top-width', '2px')
    target = control.bounding_box()
    light = cutout.bounding_box()
    assert target and light
    assert light['x'] <= target['x'] + 1
    assert light['y'] <= target['y'] + 1
    assert light['x'] + light['width'] >= target['x'] + target['width'] - 1
    assert light['y'] + light['height'] >= target['y'] + target['height'] - 1
    if side_card:
        assert control.evaluate("""element => {
          const bounds = element.getBoundingClientRect()
          return element.contains(document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2))
        }"""), 'The highlighted control must receive clicks before Playwright scrolls it.'
        tip = page.locator('section').filter(has=action(page, 'Skip tour')).last.bounding_box()
        assert tip
        assert (
            tip['x'] + tip['width'] <= target['x']
            or tip['x'] >= target['x'] + target['width']
            or tip['y'] + tip['height'] <= target['y']
            or tip['y'] >= target['y'] + target['height']
        ), (tip, target)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base-url', default='http://127.0.0.1:5184')
    parser.add_argument('--chrome', default=r'C:\Program Files\Google\Chrome\Application\chrome.exe')
    parser.add_argument('--screenshots', type=Path)
    settings = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=str(Path(settings.chrome)), headless=True, args=['--enable-webgl'])
        page = browser.new_page(viewport={'width': 1440, 'height': 900})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        open_lab(page, settings.base_url, 'exp-salt-water-001')
        expect(action(page, 'Show me around')).to_have_count(0)
        action(page, 'Confirm safety').click()
        expect(action(page, 'Show me around')).to_be_visible()
        guidance = page.get_by_role('region', name='Current experiment instruction')
        current_step = guidance.locator('p').first.text_content()
        bounds = page.locator('canvas').bounding_box()
        action(page, 'Show me around').click()
        open_inventory = action(page, 'Inventory')
        expect(open_inventory).to_be_focused()
        spotlight_targets(page, open_inventory)
        if settings.screenshots:
            page.screenshot(path=settings.screenshots / '01-lab-tour-desktop.png', animations='disabled')
        open_inventory.press('Enter')
        inventory = page.get_by_role('complementary', name='Lab inventory')
        expect(inventory).to_be_visible()
        add_tool = inventory.get_by_role('button', name='Add Stirring rod to the bench', exact=False)
        expect(add_tool).to_be_focused()
        spotlight_targets(page, add_tool)
        add_tool.click()
        close_inventory = action(page, 'Close Inventory')
        expect(close_inventory).to_be_focused()
        expect(page.locator('[data-lab-tour-spotlight]')).to_have_css('border-top-width', '0px')
        if settings.screenshots:
            page.screenshot(path=settings.screenshots / '03-lab-tour-close-inventory.png', animations='disabled')
        close_inventory.press('Enter')
        expect(inventory).to_be_hidden()
        action(page, 'Reset camera').first.click()
        expect(action(page, 'Turn view left')).to_be_visible()
        spotlight_targets(page, page.locator('canvas'), side_card=False)
        assert page.locator('canvas').bounding_box() == bounds
        assert bounds
        page.mouse.move(bounds['x'] + bounds['width'] * .30, bounds['y'] + 55)
        page.mouse.down()
        page.mouse.move(bounds['x'] + bounds['width'] * .44, bounds['y'] + 55, steps=8)
        page.mouse.up()
        expect(action(page, 'Done')).to_be_visible()
        assert page.locator('canvas').bounding_box()['height'] == bounds['height']
        action(page, 'Done').click()
        expect(page.locator('[data-lab-tour-spotlight]')).to_have_count(0)
        expect(guidance.locator('p').first).to_have_text(current_step)
        expect(page.locator('[data-lab-workspace]')).to_be_focused()
        page.reload(wait_until='networkidle')
        expect(action(page, 'Show me around')).to_have_count(0)
        action(page, 'Help').click()
        action(page, 'Replay tour').click()
        expect(action(page, 'Show me around')).to_be_visible()
        action(page, 'Show me around').click()
        open_inventory.click()
        expect(inventory).to_be_visible()
        action(page, 'Skip tour').click()
        expect(inventory).to_be_hidden()
        expect(page.locator('[data-lab-workspace]')).to_be_focused()
        assert not errors, errors
        print('PASS salt: safety, real inventory placement, camera drag, unchanged experiment step, storage and replay', flush=True)

        mobile = browser.new_page(viewport={'width': 375, 'height': 812}, has_touch=True, is_mobile=True)
        open_lab(mobile, settings.base_url, 'exp-salt-water-001')
        action(mobile, 'Confirm safety').tap()
        action(mobile, 'Show me around').tap()
        spotlight_targets(mobile, action(mobile, 'Inventory'))
        action(mobile, 'Inventory').tap()
        mobile_add = mobile.get_by_role('button', name='Add Stirring rod to the bench', exact=False)
        spotlight_targets(mobile, mobile_add)
        if settings.screenshots:
            mobile.screenshot(path=settings.screenshots / '02-lab-tour-mobile.png', animations='disabled')
        mobile_add.tap()
        action(mobile, 'Close Inventory').tap()
        expect(mobile.get_by_role('complementary', name='Lab inventory')).to_be_hidden()
        action(mobile, 'Turn view right').tap()
        action(mobile, 'Done').tap()
        assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth')
        print('PASS salt at 375px: highlighted inventory controls and in-tip Close Inventory action remain touchable', flush=True)

        prepared = browser.new_page(viewport={'width': 375, 'height': 812}, has_touch=True, is_mobile=True, reduced_motion='reduce')
        prepared_errors = []
        prepared.on('pageerror', lambda error: prepared_errors.append(str(error)))
        open_lab(prepared, settings.base_url, 'exp-volume-002')
        action(prepared, 'Show me around').tap()
        chooser = prepared.get_by_role('combobox', name='Select a tool for the tour')
        expect(chooser).to_be_visible()
        spotlight_targets(prepared, prepared.locator('canvas'), side_card=False)
        expect(prepared.locator('.lab-tour-typed')).to_have_css('animation-name', 'none')
        chooser.select_option(index=1)
        expect(prepared.get_by_role('heading', name='Turn the camera', exact=True)).to_be_visible()
        action(prepared, 'Turn view left').press('Enter')
        expect(action(prepared, 'Done')).to_be_visible()
        action(prepared, 'Done').tap()
        expect(prepared.get_by_text('0 of 3 steps validated', exact=True)).to_be_visible()
        assert prepared.evaluate('document.documentElement.scrollWidth <= innerWidth')
        action(prepared, 'Lab options').tap()
        action(prepared, 'Replay tour').tap()
        expect(action(prepared, 'Show me around')).to_be_visible()
        action(prepared, 'Skip tour').tap()
        prepared.reload(wait_until='networkidle')
        expect(action(prepared, 'Show me around')).to_have_count(0)
        assert not prepared_errors, prepared_errors
        print('PASS prepared bench at 375px: reduced motion, real tool selection, keyboard camera, unchanged progress, mobile replay and skip persistence', flush=True)
        browser.close()


if __name__ == '__main__':
    main()
