"""Telefon emulyatsiyasi testi: python3 tests/mobile.py  (Playwright + Chromium kerak)"""
import os, sys, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
shots = pathlib.Path(os.environ.get('SHOTS', root / 'tests' / 'shots')); shots.mkdir(parents=True, exist_ok=True)
fails = []
def check(n, ok, info=''):
    print(('PASS ' if ok else 'FAIL ') + n, info)
    if not ok: fails.append(n)
UA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg); errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    pg.goto(os.environ.get('URL', (root / 'index.html').as_uri()))
    pg.wait_for_function('window.CC && CC.game', timeout=90000); pg.wait_for_timeout(2000)
    ev = pg.evaluate
    shot = lambda n: pg.screenshot(path=str(shots / ('m-' + n + '.png')))
    T = lambda t, pts: cdp.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': pts})
    pt = lambda x, y, i=1: {'x': x, 'y': y, 'id': i}
    tap = lambda x, y: (T('touchStart', [pt(x, y)]), T('touchEnd', []))
    wait = lambda js, arg=None, t=60000: pg.wait_for_function(js, arg=arg, timeout=t)
    sim = lambda sec: ev('s=>{const g=CC.game;for(let t=0;t<s;t+=1/30){g.time+=1/30;g.touch.update();g.step(1/30);CC.Input.pressed={};CC.Input.mdx=CC.Input.mdy=0}}', sec)
    check('touch mode detected', ev('CC.game.touch.on && document.body.classList.contains("touch")'))
    check('mobile defaults', ev('CC.game.settings.shadows===false && CC.game.renderer.maxDpr==1.25'))
    check('no horizontal scroll', ev('document.documentElement.scrollWidth<=innerWidth+1'))
    shot('01-menu')
    pg.get_by_text('Yangi o‘yin').tap(); pg.wait_for_timeout(1500); check('creator', ev('CC.game.state')=='creator'); shot('02-creator')
    pg.get_by_text('O‘YINNI BOSHLASH').tap(); wait('CC.game.state=="play"', t=20000); pg.wait_for_timeout(1500)
    check('touch overlay visible', ev('getComputedStyle(document.getElementById("touch")).display')=='block'); shot('03-game')
    # joystick: tepaga surish -> oldinga yurish
    ev('CC.game.player.camYaw=CC.game.player.yaw=0'); z = ev('CC.game.player.z')
    T('touchStart', [pt(120, 280)]); T('touchMove', [pt(120, 230)]); pg.wait_for_timeout(300)
    st = ev('({x:CC.Input.stick.x,y:CC.Input.stick.y})'); check('joystick axis', st['y'] < -.6 and abs(st['x']) < .2, str(st))
    try: wait('z=>Math.abs(CC.game.player.z-z)>1', z, 60000); moved = True
    except Exception: moved = False
    check('joystick walks', moved); shot('04-walking'); T('touchEnd', [])
    pg.wait_for_timeout(300); check('joystick release', ev('CC.Input.stick.x==0&&CC.Input.stick.y==0'))
    # kamera surish
    y0 = ev('CC.game.player.camYaw'); T('touchStart', [pt(650, 120)]); [T('touchMove', [pt(650 + k * 15, 120)]) for k in range(1, 8)]; T('touchEnd', [])
    pg.wait_for_timeout(500); sim(.1); check('look drag', abs(ev('CC.game.player.camYaw') - y0) > .1, f'{y0:.2f}->{ev("CC.game.player.camYaw"):.2f}')
    # sakrash tugmasi
    box = pg.locator('.b-jump.foot').bounding_box(); sim(.5)
    tap(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2); pg.wait_for_timeout(50)
    check('jump button', ev('CC.Input.pressed.Space===true||CC.Input.keys.Space===true||CC.game.player.vy>0'))
    # mashinaga chiqish (E tugmasi)
    ev('()=>{const g=CC.game,c=g.traffic.cars.find(c=>c.color=="#1b6ca8"&&c.mode=="parked");g.player.teleport(c.x,c.z-2.2)}'); sim(.2)
    box = pg.locator('.b-e').bounding_box(); T('touchStart', [pt(box['x'] + 20, box['y'] + 20)]); pg.wait_for_timeout(120); T('touchEnd', [])
    try: wait('!!CC.game.player.car', t=30000); ok = True
    except Exception: ok = False
    check('E button enters car', ok); sim(.3)
    check('car buttons shown', ev('getComputedStyle(document.querySelector(".b-att.car")).display')!='none' and ev('getComputedStyle(document.querySelector(".b-att.foot")).display')=='none')
    ev('()=>{const g=CC.game,p=g.player,c=p.car;c.x=240;c.z=323.8;c.yaw=Math.PI/2;c.vx=c.vz=0;p.camYaw=Math.PI/2}')
    x0 = ev('CC.game.player.car.x')
    T('touchStart', [pt(120, 290)]); T('touchMove', [pt(120, 235)]); pg.wait_for_timeout(200)
    try: wait('x=>CC.game.player.car.x-x>4', x0, 60000); ok = True
    except Exception: ok = False
    check('joystick drives car', ok); shot('05-car')
    T('touchMove', [pt(185, 235)]); pg.wait_for_timeout(300); check('joystick steers', ev('CC.Input.stick.x')>.6, str(ev('CC.Input.stick.x'))); T('touchEnd', [])
    # pauza va xarita
    pg.locator('.b-pause').tap(); pg.wait_for_timeout(500); check('pause button', ev('CC.game.state')=='paused'); shot('06-pause')
    pg.get_by_text('Sozlamalar').tap(); pg.wait_for_timeout(400); shot('07-settings')
    pg.get_by_text('Orqaga').tap(); pg.wait_for_timeout(300); pg.get_by_text('Davom etish').tap(); pg.wait_for_timeout(300); check('resume', ev('CC.game.state')=='play')
    pg.locator('.b-map').tap(); pg.wait_for_timeout(500); check('map button', ev('CC.game.state')=='paused'); shot('08-map')
    ev('()=>{CC.game.state="play";CC.game.ui.close();CC.game.pause(()=>CC.game.ui.shop("dealer"))}'); pg.wait_for_timeout(500); shot('09-shop')
    check('shop fits (scrollable)', ev('(()=>{const p=document.querySelector("#screen .panel");return p.getBoundingClientRect().bottom<=innerHeight+1})()'))
    ev('()=>{CC.game.resume()}')
    # dunyo yorlig'i, tun
    ev('()=>{const g=CC.game;g.exitCar();g.world.time=21.5;g.player.teleport(480,330,0);g.settings.fps=true}'); sim(.5); pg.wait_for_timeout(1500); shot('10-night')
    # portret
    ev('document.fullscreenElement?document.exitFullscreen():0'); pg.wait_for_timeout(800)
    pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(1500)
    check('portrait stays playable', ev('CC.game.state')=='play' and ev('getComputedStyle(document.getElementById("rotate")).display')=='none'); shot('11-portrait')
    T('touchStart', [pt(80, 700)]); T('touchMove', [pt(80, 650)]); pg.wait_for_timeout(300); check('portrait joystick', ev('CC.Input.stick.y')<-.5); T('touchEnd', [])
    pg.set_viewport_size({'width': 844, 'height': 390}); pg.wait_for_timeout(500)
    # avtomatik pasaytirish va xatolar
    check('GL ok', ev('CC.game.renderer.gl.getError()')==0)
    check('no errors', not errors, str(errors[:4]))
    b.close()
print('\nFAILED:' if fails else '\nALL MOBILE TESTS PASSED', ', '.join(fails)); sys.exit(1 if fails else 0)
