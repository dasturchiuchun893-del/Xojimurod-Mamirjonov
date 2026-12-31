"""Avtomatik test: python3 tests/smoke.py  (Playwright + Chromium kerak)"""
import os, sys, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
shots = pathlib.Path(os.environ.get('SHOTS', root / 'tests' / 'shots')); shots.mkdir(parents=True, exist_ok=True)
fails = []
def check(name, ok, info=''):
    print(('PASS ' if ok else 'FAIL ') + name, info)
    if not ok: fails.append(name)

with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e) + ' | ' + str(e.stack)))
    pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    pg.goto(os.environ.get('URL', (root / 'index.html').as_uri()))
    pg.wait_for_function('window.CC && CC.game', timeout=60000)
    pg.wait_for_timeout(2500)
    shot = lambda n: pg.screenshot(path=str(shots / (n + '.png')))
    ev = pg.evaluate
    # o'yin vaqtini deterministik yurgizish (sekin dasturiy GPU uchun)
    sim = lambda sec, keys=[]: ev('([s,k])=>{const g=CC.game,I=CC.Input;k.forEach(c=>{I.keys[c]=true;I.pressed[c]=true});for(let t=0;t<s;t+=1/30){g.time+=1/30;g.step(1/30);I.pressed={}}k.forEach(c=>I.keys[c]=false)}', [sec, keys])
    check('menu', ev('CC.game.state') == 'menu'); shot('01-menu')
    pg.get_by_text('Yangi o‘yin').click(); pg.wait_for_timeout(1200); check('creator', ev('CC.game.state') == 'creator'); shot('02-creator')
    pg.get_by_text('O‘YINNI BOSHLASH').click(); pg.wait_for_timeout(300)
    ev('()=>{CC.game.state="play";CC.game.ui.close()}'); pg.wait_for_timeout(1500); shot('03-start')
    z = ev('CC.game.player.z'); pg.keyboard.down('KeyW')
    try: pg.wait_for_function('z => Math.abs(CC.game.player.z - z) > .5', arg=z, timeout=45000); moved = True  # dasturiy GPU sekin
    except Exception: moved = False
    pg.keyboard.up('KeyW'); check('real keyboard', moved)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(500); check('Esc opens menu', ev('CC.game.state') == 'paused')
    pg.get_by_text('Davom etish').click(); pg.wait_for_timeout(300); check('resume', ev('CC.game.state') == 'play')
    ev('CC.game.player.teleport(CC.game.world.places.safehouse.x, CC.game.world.places.safehouse.z, 3.14159)')
    z = ev('CC.game.player.z'); sim(1.5, ['KeyW']); z2 = ev('CC.game.player.z'); check('walk', abs(z2 - z) > 3, f'{z:.1f}->{z2:.1f}')
    sim(.2, ['Space']); check('jump', ev('CC.game.player.y') > .4); sim(1)
    ev('()=>{const g=CC.game,c=g.traffic.cars.find(c=>c.color=="#1b6ca8"&&c.mode=="parked");g.player.teleport(c.x,c.z-2.2)}')
    sim(.1, ['KeyE']); check('enter car', ev('!!CC.game.player.car'))
    a = ev('[CC.game.player.x,CC.game.player.z]'); sim(2, ['KeyW']); c = ev('[CC.game.player.x,CC.game.player.z]'); check('drive', abs(c[0]-a[0]) + abs(c[1]-a[1]) > 6, str(c))
    ev('()=>{const g=CC.game,p=g.player;g.police.clear();p.car.x=240;p.car.z=323.8;p.car.yaw=Math.PI/2;p.car.vx=p.car.vz=0;p.x=240;p.z=323.8;p.camYaw=Math.PI/2}')
    sim(1.5, ['KeyW']); pg.wait_for_timeout(1500); shot('04-driving')
    sim(.1, ['KeyE']); sim(1)
    if ev('!!CC.game.player.car'): sim(2, ['Space']); sim(.1, ['KeyE'])
    check('exit car', ev('!CC.game.player.car'))
    # barcha missiyalarni qadam-baqadam o'tkazish
    res = ev('''()=>{const g=CC.game,out=[];g.economy.level=5;
      const order=CC.MISSIONS.filter(m=>m.main).concat(CC.MISSIONS.filter(m=>!m.main));
      for(const m of order){g.police.clear();g.exitCar();g.dead=0;g.missions.cool=0;g.missions.start(m);let n=0;
        while(g.missions.active&&n++<400){const a=g.missions.active,s=a.step,p=g.player;p.health=100;g.police.arrest=0;g.dead=0;
          const go=(q)=>{if(p.car){p.car.x=q.x;p.car.z=q.z;p.car.vx=p.car.vz=0;p.car.hp=p.car.maxHp();p.car.dead=false}p.x=q.x;p.z=q.z};
          if(s.needCar&&!p.car){const c=g.traffic.add(new CC.Car(g,'sedan',p.x,p.z,0));c.keep=true;p.car=c;c.mode='driven'}
          if(s.onFoot&&p.car)g.exitCar();
          if(s.t==='car'){g.exitCar();p.car=a.car;a.car.mode='driven';a.car.keep=true}
          else if(s.t==='deliver'){p.car=a.car;a.car.mode='driven';go(s.at)}
          else if(s.t==='fight')a.foes.forEach(f=>{f.down=1;f.downT=0});
          else if(s.t==='escape')g.police.clear();
          else go(g.missions.target());
          g.missions.update(s.t==='hold'?1:.02)}
        out.push([m.id,!g.missions.active])}
      return {out,done:g.missions.done.length,money:g.economy.money,level:g.economy.level}}''')
    for i, ok in res['out']: check('mission ' + i, ok)
    check('story complete', res['done'] == 7, str(res))
    # politsiya
    ev('()=>{const g=CC.game;g.exitCar();g.police.clear();g.player.teleport(240,332);g.police.setWanted(5);g.player.health=100}')
    for i in range(12):
        ev('CC.game.player.health=100;CC.game.police.arrest=0'); sim(1)
    st = ev('({s:CC.game.police.stars,c:CC.game.police.cars().length,h:!!CC.game.police.heli,o:CC.game.crowd.officers.length,d:Math.min(...CC.game.police.cars().map(c=>Math.hypot(c.x-240,c.z-332)))})')
    check('wanted 5: cops+helicopter', st['s'] == 5 and st['c'] >= 3 and st['h'], str(st))
    check('cops approach', st['d'] < 40, str(st))
    ev('CC.game.player.camYaw=Math.PI/2;CC.game.player.camPitch=.35'); pg.wait_for_timeout(2000); shot('05-police')
    ev('()=>{const g=CC.game;g.police.arrest=0;g.player.damage(9999)}'); sim(4); check('wasted/respawn', ev('CC.game.player.health==100&&CC.game.police.stars==0'))
    ev('()=>{const g=CC.game;g.police.setWanted(1);g.police.seeT=99;g.police.seen=false;g.police.spawnT=999;g.traffic.cars=g.traffic.cars.filter(c=>c.type!="police")}'); sim(14); check('escape police', ev('CC.game.police.stars') == 0)
    # iqtisod, do'konlar, saqlash
    r = ev('''()=>{const g=CC.game,e=g.economy;e.money=1e6;e.level=10;e.buyProperty('cottage');e.buyProperty('pizza');e.tick=59.9;e.update(.2);const s=e.stash.pizza;e.buyVehicle('super');
      const rec=e.garage[e.garage.length-1];rec.tune.engine=3;g.save.write(true);const m=e.money;e.money=0;e.garage=[];const ok=g.save.apply(g.save.read());return {s,ok,m,m2:g.economy.money,n:g.economy.garage.length,t:g.economy.garage[g.economy.garage.length-1].tune.engine}}''')
    check('economy+save/load', r['s'] == 350 and r['ok'] and r['m'] == r['m2'] and r['t'] == 3, str(r))
    check('bad save rejected', ev('CC.game.save.apply({version:9})') is False)
    for sid in ['dealer','tuning','clothing','gunshop','hospital','police','bank','safehouse','casino']:
        ev('id=>{CC.game.state="play";CC.game.pause(()=>CC.game.ui.shop(id))}', sid)
        check('shop ' + sid, ev('document.querySelectorAll("#screen button").length') > 0)
        if sid == 'dealer': shot('06-dealer')
    ev('()=>CC.game.ui.map()'); pg.wait_for_timeout(500); shot('07-map')
    for f in ['pause','missionList','assets']: ev('f=>CC.game.ui[f]()', f)
    ev('()=>{const g=CC.game;g.resume();g.state="play";g.resetEntities();g.populate();g.world.time=22;g.world.setWeather("rain");g.world.wx={cloud:1,rain:1,fog:.3,wet:1};const c=g.traffic.add(new CC.Car(g,"sport",400,323.8,Math.PI/2,"#d7263d"));c.tune={neon:1,spoiler:1};c.mode="driven";c.keep=true;g.player.car=c;g.player.x=400;g.player.z=323.8;g.player.camYaw=Math.PI/2;g.player.camPitch=.2}')
    sim(.5); pg.wait_for_timeout(2000); shot('08-night-rain')
    ev('()=>{const g=CC.game;g.world.time=17.6;g.world.setWeather("clear");g.world.wx={cloud:.2,rain:0,fog:0,wet:0};g.player.camPitch=.5;g.player.camDist=1.8}'); sim(.3); pg.wait_for_timeout(2000); shot('09-evening')
    # uzoq erkin simulyatsiya
    sim(60, ['KeyW']); check('long sim', ev('Number.isFinite(CC.game.player.x)&&CC.game.traffic.cars.every(c=>Number.isFinite(c.x+c.z+c.yaw))'))
    gl = ev('CC.game.renderer.gl.getError()'); check('no GL errors', gl == 0, str(gl))
    check('no console errors', not errors, str(errors[:5]))
    b.close()
print('\nFAILED:' if fails else '\nALL TESTS PASSED', ', '.join(fails)); sys.exit(1 if fails else 0)
