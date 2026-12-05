from playwright.sync_api import sync_playwright
from pathlib import Path
import os
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'preview/index.html').read_text()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],timeout=10000)
    page=b.new_page(viewport={'width':1440,'height':900},device_scale_factor=1)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(html);page.wait_for_timeout(1100)
    canvas=page.locator('#signalCanvas');assert canvas.evaluate('(c)=>c.width>0&&c.height>0')
    a=canvas.evaluate('(c)=>c.toDataURL()');page.wait_for_timeout(350);assert canvas.evaluate('(c)=>c.toDataURL()')!=a
    assert page.locator('#playMotion').count()==0
    page.emulate_media(reduced_motion='reduce');page.wait_for_timeout(150);a=canvas.evaluate('(c)=>c.toDataURL()');page.wait_for_timeout(250);assert canvas.evaluate('(c)=>c.toDataURL()')==a
    page.emulate_media(reduced_motion='no-preference');page.wait_for_timeout(350);assert canvas.evaluate('(c)=>c.toDataURL()')!=a
    page.screenshot(path='/mnt/data/FraudX-updated-hero.png')
    page.get_by_role('button',name='Open menu').click();assert page.locator('#menuOverlay').get_attribute('aria-hidden')=='false';page.wait_for_timeout(600);page.screenshot(path='/mnt/data/FraudX-updated-menu.png');page.keyboard.press('Escape');assert page.locator('#menuOverlay').get_attribute('aria-hidden')=='true'
    page.evaluate('document.activeElement.blur(); window.scrollTo({top:1000,behavior:"instant"})');page.wait_for_timeout(500);assert page.locator('.topbar').evaluate("el=>el.classList.contains('is-hidden')")
    page.evaluate('window.scrollTo({top:650,behavior:"instant"})');page.wait_for_timeout(450);assert not page.locator('.topbar').evaluate("el=>el.classList.contains('is-hidden')")
    page.evaluate('window.scrollTo({top:0,behavior:"instant"})');page.wait_for_timeout(450)
    page.locator('#loginOpen').click();assert page.locator('#authDialog').is_visible();assert page.locator('#authSubmit').is_enabled();assert 'Offline preview' in page.locator('#authStatus').inner_text();page.locator('#authSwitch').click();assert 'Create account' in page.locator('#authTitle').inner_text();page.screenshot(path='/mnt/data/FraudX-updated-login.png');page.locator('#authClose').click();assert not page.locator('#authDialog').is_visible()
    page.locator('#signals').scroll_into_view_if_needed();page.wait_for_timeout(900);stage=page.locator('#fxStage').get_attribute('data-stage');page.wait_for_timeout(4000);assert page.locator('#fxStage').get_attribute('data-stage')!=stage
    page.screenshot(path='/mnt/data/FraudX-updated-fx.png')
    page.locator('#scanner').scroll_into_view_if_needed();page.wait_for_timeout(850)
    page.get_by_role('button',name='Analyse content').click();assert 'Enter or extract' in page.locator('#scanStatus').inner_text()
    for mode in ['Messages','Links','UPI & payments','Job offers','Calls','Screenshot']:
        page.locator('#tabs').get_by_role('button',name=mode,exact=True).click();page.get_by_role('button',name='Use example').click();page.get_by_role('button',name='Analyse content').click();assert page.locator('#evidenceList .evidence-item').count()>1,mode
    page.locator('#screenshotInput').set_input_files(str(ROOT/'frontend/public/portrait.webp'));page.locator('#scanImage').wait_for(state='visible')
    page.get_by_role('button',name='Clear',exact=True).click();assert page.locator('#inputBox').input_value()=='' and page.locator('#scanImage').is_hidden()
    page.locator('#tabs').get_by_role('button',name='Links',exact=True).click();page.locator('#inputBox').fill('not a link');page.get_by_role('button',name='Analyse content').click();assert 'valid HTTP' in page.locator('#scanStatus').inner_text()
    page.locator('#tabs').get_by_role('button',name='Messages',exact=True).click();page.locator('#inputBox').fill('Meeting tomorrow at 10.');page.get_by_role('button',name='Analyse content').click();assert 'does not establish' in page.locator('#evidenceList').inner_text()
    page.get_by_role('button',name='Use example').click();page.get_by_role('button',name='Analyse content').click();page.wait_for_timeout(700);page.screenshot(path='/mnt/data/FraudX-updated-scanner.png')
    assert not errors,errors
    for width in (390,768,1440):
        page.close();page=b.new_page(viewport={'width':width,'height':844});page.set_default_timeout(5000);page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);page.wait_for_timeout(900);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
        if width==390:
            page.screenshot(path='/mnt/data/FraudX-updated-mobile.png');page.get_by_role('button',name='Open menu').click();page.get_by_role('button',name='Close menu').click();assert page.locator('#menuOverlay').get_attribute('aria-hidden')=='true'
    page.close();page=b.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce');page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);page.wait_for_timeout(150);a=page.locator('#signalCanvas').evaluate('(c)=>c.toDataURL()');page.wait_for_timeout(250);assert a==page.locator('#signalCanvas').evaluate('(c)=>c.toDataURL()');assert not errors,errors
    b.close()
print('PASS: header hide/reveal, account dialog and unconfigured state, automatic FX stage transition, animated canvas changes, system motion preference changes, overlay menu + Escape, six scanner modes, image attachment, clear, invalid URL, low-risk caveat, responsive 390/768/1440px, reduced motion; no page errors.')
