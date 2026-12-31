"""Bino ichiga kirish testi: python3 tests/interior.py"""
import os, sys, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
shots = pathlib.Path(os.environ.get('SHOTS', root / 'tests' / 'tmp')); shots.mkdir(parents=True, exist_ok=True)
fails = []
def check(n, ok, info=''):
    print(('PASS ' if ok else 'FAIL ') + n, info)
    if not ok: fails.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1280, 'height': 720}); errors = []
    pg.on('pageerror', lambda e: errors.append(str(e) + str(e.stack)[:300])); pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    pg.goto(os.environ.get('URL', (root / 'index.html').as_uri())); pg.wait_for_function('window.CC && CC.game', timeout=90000); pg.wait_for_timeout(1500)
    ev = pg.evaluate
    sim = lambda s, k=[]: ev('([s,k])=>{const g=CC.game,I=CC.Input;k.forEach(c=>{I.keys[c]=true});for(let t=0;t<s;t+=1/30){g.time+=1/30;g.step(1/30);I.pressed={}}k.forEach(c=>I.keys[c]=false)}', [s, k])
    pg.get_by_text('Yangi o‘yin').click(); pg.wait_for_timeout(800); pg.get_by_text('O‘YINNI BOSHLASH').click(); pg.wait_for_timeout(300)
    ev('()=>{CC.game.state="play";CC.game.ui.close();CC.game.police.clear()}')
    for sid in ['clothing', 'dealer', 'gunshop', 'bank', 'hospital', 'police', 'pizza', 'club', 'casino', 'warehouse', 'tuning', 'safehouse', 'penthouse', 'cottage']:
        r = ev('''id=>{const g=CC.game,pl=g.world.places[id],p=g.player;g.exitCar();p.teleport(pl.x,pl.z+2,0);p.camYaw=0;return [pl.x,pl.z]}''', sid)
        sim(3, ['KeyW'])
        inner = ev('id=>{const pl=CC.game.world.places[id],p=CC.game.player;return {z:p.z-pl.z,dx:Math.abs(p.x-pl.x),inner:!!pl.inner}}', sid)
        check('walk into ' + sid, inner['z'] > 10 and inner['dx'] < 3, str(inner))
        ev('id=>{const g=CC.game,q=g.world.places[id].inner;g.player.x=q.x;g.player.z=q.z}', sid); sim(.1)
        pr = ev('CC.game.prompt'); check('prompt inside ' + sid, 'F' in pr, pr)
    # kiyim do'koni: kiyimni tanlash
    ev('()=>{const g=CC.game,q=g.world.places.clothing.inner;g.player.teleport(q.x,q.z,0);g.economy.money=5000;}'); sim(.2)
    pg.keyboard.press('KeyF'); pg.wait_for_timeout(600)
    check('clothing UI opens', ev('CC.game.state')=='paused' and ev('document.querySelectorAll("#screen button").length')>20)
    ev('()=>{CC.game.player.look.top="long"}'); old = ev('CC.game.player.look.top')
    pg.get_by_text('Biznesmen').first.locator('xpath=ancestor::div[contains(@class,"row")]//button').click(); pg.wait_for_timeout(500)
    look = ev('CC.game.player.look'); check('outfit applied', look['top'] == 'suit' and look['bottom'] == 'suit', str(look['top']))
    check('money spent', ev('CC.game.economy.money') < 5000)
    pg.wait_for_timeout(1500); pg.screenshot(path=str(shots / 'i-clothing-ui.png'))
    ev('()=>CC.game.resume()')
    # avtosalon UI
    ev('()=>{const g=CC.game,q=g.world.places.dealer.inner;g.player.teleport(q.x,q.z,0)}'); sim(.2); pg.keyboard.press('KeyF'); pg.wait_for_timeout(800)
    ev('()=>{CC.game.shopCar="super"}'); pg.wait_for_timeout(2500); pg.screenshot(path=str(shots / 'i-dealer-ui.png'))
    check('dealer UI opens', ev('CC.game.state')=='paused')
    ev('()=>CC.game.resume()')
    check('GL ok', ev('CC.game.renderer.gl.getError()') == 0); check('no errors', not errors, str(errors[:3]))
    b.close()
print('\nFAILED:' if fails else '\nALL INTERIOR TESTS PASSED', ', '.join(fails)); sys.exit(1 if fails else 0)
