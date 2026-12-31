"""Sohil, qayiq, vertolyot, samolyot, qushlar va qizlar testi: python3 tests/coast.py"""
import os, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
shots = pathlib.Path(os.environ.get('SHOTS', root / 'tests' / 'tmp')); shots.mkdir(parents=True, exist_ok=True)
fails = []
def check(n, ok, info=''):
    print(('PASS ' if ok else 'FAIL ') + n, info)
    if not ok: fails.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1100, 'height': 620}); errors = []
    pg.on('pageerror', lambda e: errors.append(str(e) + str(e.stack)[:300])); pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    pg.goto((root / 'index.html').as_uri()); pg.wait_for_function('window.CC && CC.game', timeout=90000); pg.wait_for_timeout(1500)
    ev = pg.evaluate
    sim = lambda s, k=[]: ev('([s,k])=>{const g=CC.game,I=CC.Input;k.forEach(c=>{I.keys[c]=true});for(let t=0;t<s;t+=1/30){g.time+=1/30;g.step(1/30);I.pressed={}}k.forEach(c=>I.keys[c]=false)}', [s, k])
    hit = lambda c: ev('c=>{CC.Input.pressed[c]=true}', c)
    shot = lambda n, cam=None: (ev('c=>{CC.game.render(.016)}', cam), pg.wait_for_timeout(250), pg.screenshot(path=str(shots / (n + '.png'))))
    pg.get_by_text('Yangi o‘yin').click(); pg.wait_for_timeout(800); pg.get_by_text('O‘YINNI BOSHLASH').click(); pg.wait_for_timeout(300)
    ev('()=>{CC.game.state="play";CC.game.ui.close();CC.game.police.clear();CC.game.economy.money=90000}')
    # plyaj
    ev('()=>{CC.game.player.teleport(420,1040,0);CC.game.player.camYaw=0}'); sim(1); shot('c1-beach')
    check('beach ground', abs(ev('CC.game.world.ground(420,1040)')) < .01)
    # suzish
    ev('()=>{CC.game.player.teleport(300,1120,0)}'); sim(.5, ['KeyW']); check('swim in water', ev('CC.game.player.swim') == True, str(ev('[CC.game.player.z,CC.game.player.y]')))
    # qayiq
    ev('()=>{const g=CC.game;g.fleet.make();const c=g.fleet.list[0];g.player.teleport(c.x+3,c.z,0)}'); sim(.2)
    check('prompt for boat', 'E' in ev('CC.game.prompt'), ev('CC.game.prompt')); hit('KeyE'); sim(.1)
    check('in boat', ev('!!CC.game.player.craft && CC.game.player.craft.kind') == 'speedboat')
    sim(6, ['KeyW']); sp = ev('CC.game.player.craft.speed()'); check('boat speed', sp > 10, str(sp)); sim(2, ['KeyW', 'KeyA']); shot('c2-boat')
    ev('()=>{const g=CC.game;g.player.craft.x=420;g.player.craft.z=1190;g.player.craft.vx=g.player.craft.vz=0;g.player.craft.yaw=Math.PI}'); sim(8, ['KeyW'])
    check('boat stops at land', not ev('CC.Coast.isLand(CC.game.player.craft.x,CC.game.player.craft.z)'), str(ev('[CC.game.player.craft.x,CC.game.player.craft.z]')))
    ev('()=>{CC.game.exitCraft(true)}'); check('left boat', ev('!CC.game.player.craft'))
    # vertolyot
    ev('()=>{const g=CC.game;const c=g.fleet.list.find(c=>c.kind==="heli");g.player.teleport(c.x+3,c.z,0)}'); sim(.2); hit('KeyE'); sim(.1)
    check('in heli', ev('CC.game.player.craft && CC.game.player.craft.kind') == 'heli'); sim(4)
    sim(5, ['Space']); alt = ev('CC.game.player.craft.alt()'); check('heli climbs', alt > 20, str(alt)); sim(3, ['KeyW']); shot('c3-heli')
    ev('()=>{CC.game.exitCraft()}'); check('cannot exit in air', ev('!!CC.game.player.craft'))
    sim(14, ['ShiftLeft']); sim(2); print('heli alt', ev('CC.game.player.craft.alt()'), ev('!!CC.game.player.craft'))
    ev('()=>{CC.game.exitCraft(true)}')
    # samolyot
    ev('()=>{const g=CC.game;const c=g.fleet.list.find(c=>c.kind==="plane");g.player.teleport(c.x+3,c.z+1,0)}'); sim(.2); hit('KeyE'); sim(.1)
    check('in plane', ev('CC.game.player.craft && CC.game.player.craft.kind') == 'plane')
    ev('()=>{const c=CC.game.player.craft;c.x=100;c.z=994;c.yaw=Math.PI/2}'); sim(9, ['KeyW']); sp = ev('CC.game.player.craft.speed()'); print('plane speed', sp, ev('CC.game.player.craft.x'))
    sim(4, ['KeyW', 'Space']); alt = ev('CC.game.player.craft.alt()'); check('plane takes off', alt > 10, str(alt) + ' ' + str(ev('[CC.game.player.craft.x,CC.game.player.craft.z,CC.game.player.craft.speed()]'))); shot('c4-plane')
    ev('()=>{CC.game.exitCraft(true)}')
    # qushlar
    ev('()=>{CC.game.player.teleport(480,1030,0)}'); sim(1); shot('c5-birds')
    # qiz
    ev('()=>{const g=CC.game,gl=g.social.girls[0];g.player.teleport(gl.x+1.2,gl.z+1.2,0)}'); sim(.1)
    pr = ev('CC.game.prompt'); check('girl prompt', 'gaplashish' in pr, pr); hit('KeyF'); sim(.05); pg.wait_for_timeout(400)
    check('dialog opens', ev('CC.game.state') == 'paused' and ev('document.querySelectorAll("#screen button").length') > 4); pg.screenshot(path=str(shots / 'c6-talk.png'))
    ev('()=>{const s=CC.game.social,gl=s.girls[0];gl.aff=85;gl.state="dating";CC.game.ui.refresh()}')
    pg.get_by_text('$12,000').click(); pg.wait_for_timeout(300)
    check('married', ev('CC.game.social.spouse') == 'madina')
    ev('()=>{CC.game.social.preg=0;CC.game.social.tickDay();}'); check('kid born', ev('CC.game.social.kids.length') == 1)
    ev('()=>{CC.game.resume();const g=CC.game,q=g.world.places.safehouse.inner;g.player.teleport(q.x,q.z,0)}'); sim(.3); shot('c7-home')
    ev('()=>{CC.game.save.write(true)}'); d = ev('()=>CC.game.save.serialize()'); check('save has social', d['social']['spouse'] == 'madina' and len(d['social']['kids']) == 1)
    check('apply save', ev('()=>CC.game.save.apply(CC.game.save.serialize())') == True and ev('CC.game.social.kids.length') == 1)
    # qurol
    ev('()=>{const g=CC.game,p=g.player;p.guns={2:true,3:true};p.ammo=50;p.weapon=2;p.teleport(300,500,0)}'); sim(.2); hit('KeyF'); sim(.1)
    check('smg fires', ev('CC.game.player.ammo') < 50, str(ev('CC.game.player.ammo')))
    check('no console errors', not errors, str(errors[:3]))
    b.close()
print('FAILS:', fails); raise SystemExit(1 if fails else 0)
