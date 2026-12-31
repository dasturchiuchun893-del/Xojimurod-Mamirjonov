import os, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
shots = pathlib.Path(root / 'tests' / 'tmp'); shots.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1000, 'height': 560}); errors = []
    pg.on('pageerror', lambda e: errors.append(str(e))); pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    pg.goto((root / 'index.html').as_uri()); pg.wait_for_function('window.CC && CC.game', timeout=90000); pg.wait_for_timeout(1500)
    ev = pg.evaluate
    sim = lambda s: ev('(s)=>{const g=CC.game;for(let t=0;t<s;t+=1/30){g.time+=1/30;g.step(1/30);CC.Input.pressed={}}}', s)
    shot = lambda n: (ev('()=>{CC.game.render(.016)}'), pg.wait_for_timeout(250), pg.screenshot(path=str(shots / (n + '.png'))))
    pg.get_by_text('Yangi o‘yin').click(); pg.wait_for_timeout(800); pg.get_by_text('O‘YINNI BOSHLASH').click(); pg.wait_for_timeout(300)
    ev('()=>{const g=CC.game;g.state="play";g.ui.close();g.police.clear();g.economy.money=90000}')
    print('pets place', ev('!!CC.game.world.places.pets'))
    ev('()=>{const g=CC.game,q=g.world.places.pets;g.player.teleport(q.inner.x,q.inner.z,0)}'); sim(.3); ev('()=>{CC.Input.pressed.KeyF=true}'); sim(.1)
    print('state', ev('CC.game.state'))
    pg.get_by_text('Chop').first.locator('..').locator('..').get_by_role('button').first.click(); pg.wait_for_timeout(300)
    print('dog', ev('CC.game.life.dog'))
    ev('()=>{CC.game.resume()}'); sim(2)
    ev('()=>{const g=CC.game;g.player.teleport(1186,760,0);g.player.camYaw=0}'); sim(1.5); shot('e1-pets')
    ev('()=>{const g=CC.game,p=g.player;p.teleport(1100,725,Math.PI/2);p.camYaw=Math.PI/2;const c=new CC.Car(g,"muscle",1110,722,Math.PI/2,"#b8bcc4");g.traffic.add(c);const d=new CC.Car(g,"classic",1110,716,Math.PI/2,"#f2f2f2");g.traffic.add(d);c.mode="parked";d.mode="parked"}'); sim(2); shot('e2-cars')
    ev('()=>{const g=CC.game,p=g.player;p.teleport(1104,723,-Math.PI/2);p.camYaw=Math.PI}'); sim(.5); shot('e3-cars2')
    print('errors', errors[:3]); b.close()
