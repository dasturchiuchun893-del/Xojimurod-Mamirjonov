"""Yangi tuman, maktab, zal, MMA, ovqat, politsiya testi: python3 tests/world3.py"""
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
    ev('()=>{const g=CC.game;g.state="play";g.ui.close();g.police.clear();g.economy.money=50000;g.player.health=100}')
    W = 'CC.game.world.places.'
    for id in ['school', 'gym', 'mma', 'grocery', 'stadium']:
        check('place ' + id, ev('!!' + W + id))
    # tashqi ko'rinish
    ev('()=>{const g=CC.game;g.player.teleport(1200,700,Math.PI);g.player.camYaw=Math.PI}'); sim(1); shot('d1-outside')
    # har bir bino ichiga kirish va F
    def enter(id):
        ev('(id)=>{const g=CC.game,q=g.world.places[id];g.player.teleport(q.inner.x,q.inner.z,0);g.player.camYaw=0}', id); sim(.3)
        pr = ev('CC.game.prompt'); hit('KeyF'); sim(.1)
        return pr
    for id, key in [('grocery', 'Yegulik'), ('gym', 'ZAL'), ('mma', 'MMA'), ('school', 'Maktab')]:
        pr = enter(id); check('prompt ' + id, key in pr, pr); check('ui ' + id, ev('CC.game.state') == 'paused'); shot('d2-' + id)
        ev('()=>{CC.game.resume()}')
    # ichkarini ko'rish
    ev('()=>{const g=CC.game;g.player.teleport(1250,760,0);g.player.camYaw=0}'); sim(.5); shot('d3-school-in')
    ev('()=>{const g=CC.game;g.player.teleport(1142,760,0);g.player.camYaw=0}'); sim(.5); shot('d3-mma-in')
    # ovqat
    L = 'CC.game.life.'
    ev('()=>{CC.game.life.hunger=10}'); enter('grocery'); pg.get_by_text('Somsa').first.locator('..').locator('..').get_by_role('button').first.click(); pg.wait_for_timeout(200)
    check('ate somsa', ev(L + 'hunger') > 30, str(ev(L + 'hunger')))
    ev('()=>{CC.game.resume()}')
    ev('()=>{const l=CC.game.life;l.inv={guruch:2,gosht:1,sabzi:1,un:0,tuxum:0};l.hunger=20;l.go(v=>l.cookView(v),null)}'); pg.get_by_text('Pishirish').first.click(); pg.wait_for_timeout(200); sim(3.5)
    check('cooked palov', ev(L + 'hunger') > 75, str(ev(L + 'hunger')))
    # zal
    ev('()=>{const l=CC.game.life;l.hunger=80}'); enter('gym'); pg.get_by_text('Shtanga').first.locator('..').locator('..').get_by_role('button').first.click(); pg.wait_for_timeout(300)
    ev('()=>{const b=[...document.querySelectorAll("button")].find(x=>x.textContent.startsWith("BOS"));for(let i=0;i<30;i++)b.click()}')
    pg.wait_for_timeout(300); check('gym str up', ev(L + 'str') >= 2, str(ev(L + 'str')))
    ev('()=>{CC.game.resume()}')
    # MMA
    ev('()=>{CC.game.life.hunger=80;CC.game.life.str=20}'); enter('mma'); pg.get_by_text('Yangi boshlovchi').first.locator('..').locator('..').get_by_role('button').first.click(); pg.wait_for_timeout(300)
    shot('d4-fight')
    for i in range(40):
        if ev(L + 'fight&&' + L + 'fight.over'): break
        pg.get_by_role('button', name='Zarba').first.click(); pg.wait_for_timeout(280)
    check('mma finished', ev('!!' + L + 'fight&&' + L + 'fight.over!==0'), str(ev(L + 'fight&&' + L + 'fight.over')))
    ev('()=>{CC.game.resume()}')
    # maktab
    ev('()=>{CC.game.world.time=9.1;CC.game.social.day=0;CC.game.life.pend=12}'); sim(.2); enter('school')
    pg.get_by_role('button', name='Yozilish').click(); pg.wait_for_timeout(300)
    check('enrolled', ev(L + 'enrolled') and ev(L + 'age') == 12)
    pg.get_by_role('button', name='$25').click(); pg.wait_for_timeout(200); check('kit', ev(L + 'kit'))
    pg.get_by_role('button', name='Darsga kirish').click(); pg.wait_for_timeout(1500)
    shot('d5-lesson')
    check('lesson view', ev(L + 'les&&' + L + 'les.step') == 'write')
    for i in range(40):
        if ev(L + 'les.shown>=' + L + 'les.full.length'): break
        pg.wait_for_timeout(200)
    pg.get_by_role('button', name='Tinglash').click(); pg.get_by_role('button', name='Davom').click(); pg.wait_for_timeout(200)
    ev('()=>{const L=CC.game.life.les;L.q.opts.forEach(()=>0)}')
    pg.locator('.row button').first.click(); pg.wait_for_timeout(200); pg.get_by_role('button', name='O‘tirish').click(); pg.wait_for_timeout(200)
    pg.get_by_role('button', name='Darsdan chiqish').click(); pg.wait_for_timeout(300)
    check('grade + hw', len(ev(L + 'grades')) == 1 and ev('!!' + L + 'hw'))
    ev('()=>{CC.game.resume();CC.game.life.phone(null,"hw")}'); pg.wait_for_timeout(200)
    for i in range(3):
        ev('()=>{const l=CC.game.life,q=l.hw.qs[l.hwQ];[...document.querySelectorAll(".row button")][q.a].click()}'); pg.wait_for_timeout(300)
    check('hw done', ev(L + 'hw.done'))
    ev('()=>{CC.game.life.phone(null,"chat");CC.game.life.addChat();CC.game.ui.refresh()}'); shot('d6-chat')
    ev('()=>{CC.game.resume()}')
    # signal: dars soati
    ev('()=>{CC.game.world.time=8.9}'); sim(.2); ev('()=>{CC.game.world.time=9.01}'); sim(.2); check('bell key', ev(L + 'lesKey') == 1)
    check('hud school', 'MAKTAB' in ev('CC.game.life.hud()') or ev(L + 'att["0:0"]'))
    # politsiya
    ev('()=>{const g=CC.game;g.player.teleport(480,480,0)}'); sim(3)
    ev('()=>{CC.game.life.startCop()}'); sim(6)
    check('cop task', ev('!!CC.game.life.cop.task'), 'task')
    ev('()=>{const g=CC.game,c=g.life.cop,n=c.task;g.player.teleport(n.x+1,n.z,0)}'); sim(.1); pr = ev('CC.game.prompt'); check('arrest prompt', 'Hibsga' in pr, pr)
    m0 = ev('CC.game.economy.money'); hit('KeyF'); sim(.1); check('arrested paid', ev('CC.game.economy.money') > m0)
    # stadion to'pi
    ev('()=>{const g=CC.game,b=g.life.ball;g.player.teleport(1148,640,0);b.x=1149.5;b.z=640}'); sim(.2); pr = ev('CC.game.prompt'); check('kick prompt', 'tepish' in pr, pr)
    ev('()=>{const g=CC.game,b=g.life.ball;b.x=1240;b.z=640;b.vx=20;b.vz=0;b.vy=1}'); g0 = ev(L + 'goals'); sim(1.2); check('goal', ev(L + 'goals') == g0 + 1)
    ev('()=>{CC.game.player.teleport(1150,700,Math.PI);CC.game.player.camYaw=Math.PI}'); sim(.5); shot('d7-stadium')
    # NPC svetoforda to'xtaydi
    ev('()=>{const g=CC.game;g.player.teleport(400,400,0)}'); sim(30)
    # ochlik
    ev('()=>{CC.game.life.hunger=50}'); sim(10); check('hunger decays', ev(L + 'hunger') < 50)
    # saqlash
    s = ev('()=>CC.game.save.serialize()'); check('save life', s.get('life', {}).get('enrolled') is True)
    ev('(s)=>{CC.game.save.apply(s)}', s); check('restore', ev(L + 'age') == 12 and ev(L + 'str') >= 2)
    check('no console errors', not errors, str(errors[:3]))
    b.close()
print('FAILS:', fails)
