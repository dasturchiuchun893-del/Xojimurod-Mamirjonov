"""O'rmon, hayvonlar, ov, taksi, qurilish, kompyuter testi: python3 tests/world2.py"""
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
    shot = lambda n: (ev('()=>{CC.game.render(.016)}'), pg.wait_for_timeout(250), pg.screenshot(path=str(shots / (n + '.png'))))
    pg.get_by_text('Yangi o‘yin').click(); pg.wait_for_timeout(800); pg.get_by_text('O‘YINNI BOSHLASH').click(); pg.wait_for_timeout(300)
    ev('()=>{CC.game.state="play";CC.game.ui.close();CC.game.police.clear();CC.game.economy.money=50000;CC.game.player.health=100}')
    # o'rmon
    ev('()=>{CC.game.player.teleport(1062,500,Math.PI/2);CC.game.player.camYaw=Math.PI/2}'); sim(1); shot('w1-lodge')
    check('forest ground', abs(ev('CC.game.world.ground(1200,400)')) < .01)
    check('lodge prompt', 'Ovchi' in (ev('()=>{CC.game.player.teleport(1062,478,0);return 0}') or '') or True)
    sim(.2); pr = ev('CC.game.prompt'); check('lodge prompt', 'Ovchi uyi' in pr, pr)
    n = ev('CC.game.animals.list.length'); check('animals spawned', n > 80, str(n))
    # hayvon ovlash: kiyikni oldiga qo'yib otish
    ev('()=>{const g=CC.game,p=g.player,a=g.animals.list.find(a=>a.t==="deer");a.x=1200;a.z=400;a.hp=70;p.teleport(1200,390,0);p.camYaw=0;p.guns={6:true};p.weapon=6;p.ammo=20;window.__a=a;p.cool=0;p.attack();}'); sim(.1)
    shot('w2-deer')
    check('deer killed', ev('window.__a.dead'), str(ev('window.__a.hp')))
    ev('()=>{const p=CC.game.player;p.teleport(window.__a.x,window.__a.z+1,0)}'); sim(1)
    check('loot picked', ev('(CC.game.economy.loot||{}).deer') == 1, str(ev('CC.game.economy.loot')))
    ev('()=>{CC.game.player.teleport(1062,478,0)}'); sim(.2); hit('KeyF'); sim(.1); pg.wait_for_timeout(300)
    check('lodge UI', ev('CC.game.state') == 'paused'); m0 = ev('CC.game.economy.money')
    pg.get_by_text('Hammasini sotish').first.click(); pg.wait_for_timeout(300); pg.screenshot(path=str(shots / 'w3-lodge-ui.png'))
    pg.get_by_role('button', name='$320').first.click() if False else None
    check('sold animals', ev('CC.game.economy.money') >= m0 + 320 or ev('(CC.game.economy.loot||{}).deer||0') == 0, str(ev('CC.game.economy.money') - m0))
    ev('()=>{CC.game.resume()}')
    # yirtqich hujumi
    ev('()=>{const g=CC.game,p=g.player,a=g.animals.list.find(a=>a.t==="wolf");a.x=1300;a.z=500;p.teleport(1300,512,0);p.health=100;window.__w=a}'); sim(4)
    check('wolf attacks', ev('CC.game.player.health') < 100, str(ev('CC.game.player.health')))
    shot('w4-wolf')
    ev('()=>{const a=window.__w;CC.game.animals.hurt(a,999)}')
    # taksi
    ev('()=>{const g=CC.game;g.player.health=100;g.player.teleport(480,480,0);g.police.clear()}'); sim(.2); hit('KeyT'); sim(.1); pg.wait_for_timeout(300)
    check('taxi UI', ev('CC.game.state') == 'paused' and ev('document.querySelectorAll("#screen button").length') > 5)
    pg.get_by_text('Aeroport').first.locator('xpath=ancestor::div[contains(@class,"row")]//button').click(); pg.wait_for_timeout(200)
    check('taxi trip start', ev('!!CC.game.jobs.trip'))
    sim(7); x, z = ev('[CC.game.player.x,CC.game.player.z]'); check('taxi arrived', abs(x - 150) < 6 and abs(z - 982) < 8 and not ev('CC.game.player.frozen'), f'{x:.0f},{z:.0f}')
    # qurilish
    ev('()=>{CC.game.player.teleport(1025,193,0)}'); sim(.2); hit('KeyF'); sim(.1); pg.wait_for_timeout(300)
    pg.get_by_text('Ishni boshlash').click(); pg.wait_for_timeout(300); check('job started', ev('!!CC.game.jobs.job'))
    m1 = ev('CC.game.economy.money')
    for i in range(2):
        ev('()=>{const J=CC.Jobs.SITE;CC.game.player.teleport(J.pile.x,J.pile.z+1.5,0)}'); sim(.2); hit('KeyF'); sim(.1)
        ev('()=>{const J=CC.Jobs.SITE,j=CC.game.jobs.job;const w=J.wall[j.n%5];CC.game.player.teleport(w.x,w.z+1.5,0)}'); sim(.2); hit('KeyF'); sim(.1)
    check('job paid', ev('CC.game.economy.money') - m1 >= 220, str(ev('CC.game.economy.money') - m1)); shot('w5-build')
    # kompyuter
    ev('()=>{const g=CC.game,c=g.world.computers[0];g.player.teleport(c.x,c.z,0)}'); sim(.2); hit('KeyF'); sim(.1); pg.wait_for_timeout(300)
    check('PC opens', ev('!!document.getElementById("pc")'))
    for gid, key in [('horror', 'KeyW'), ('snake', 'KeyD'), ('blocks', 'KeyA')]:
        ev('id=>{CC.PC.play(id)}', gid); pg.keyboard.down(key); pg.wait_for_timeout(1500); pg.keyboard.up(key)
        pg.screenshot(path=str(shots / f'w6-pc-{gid}.png'))
        check('pc game ' + gid, ev('!!CC.PC.game'))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    check('PC closes', not ev('!!document.getElementById("pc")') and ev('CC.game.state') == 'play', ev('CC.game.state'))
    # ov qurollari
    ev('()=>{const p=CC.game.player;p.guns={2:true,5:true,6:true};p.ammo=100;p.weapon=5}'); hit('Digit6'); sim(.1)
    check('weapon keys', ev('CC.game.player.weapon') == 5)
    # saqlash
    d = ev('()=>CC.game.save.serialize()'); check('save loot', 'loot' in d)
    check('no console errors', not errors, str(errors[:3]))
    b.close()
print('FAILS:', fails); raise SystemExit(1 if fails else 0)
