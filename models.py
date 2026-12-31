import pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
out = pathlib.Path('/home/claude/shots'); out.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1100, 'height': 600}); ev = pg.evaluate; errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type in ('error', 'warning') else None)
    pg.goto((root / 'index.html').as_uri()); pg.wait_for_function('window.CC && CC.game', timeout=90000); pg.wait_for_timeout(15000)
    pg.get_by_text('Yangi o‘yin').click(); pg.wait_for_timeout(800); pg.get_by_text('O‘YINNI BOSHLASH').click(); pg.wait_for_timeout(300)
    ev('()=>{const g=CC.game;g.state="play";g.ui.close();g.police.clear();g.world.time=15;const p=g.player;p.teleport(1180,700,0);p.camYaw=0;g.traffic.cars.length=0;g.crowd.peds.length=0;g.animals.list.length=0}')
    ev('''()=>{const g=CC.game,types=["sedan","suv","police","muscle","super","moto","pickup","van"];types.forEach((t,i)=>{const c=new CC.Car(g,t,1160+i*5.5,712,Math.PI,["#c1121f","#2a7bff","#fff","#e8c200","#111","#1d9a4a","#888","#fff"][i]);c.mode="parked";g.traffic.add(c)});
      const orig=g.life.draw.bind(g.life);g.life.draw=function(R,t){orig(R,t);["shiba","husky","pug","stag","cow","bull","horse"].forEach((n,i)=>CC.Chars.drawAnimal(R,n,1160+i*4,0,730,Math.PI,i%2?0:3,t,1,0));["treadmill","dumbbell","desk"].forEach((n,i)=>CC.Chars.drawProp(R,n,1160+i*3,0,740,Math.PI,1))}}''')
    ev('()=>{const g=CC.game;for(let t=0;t<1;t+=1/30){g.time+=1/30;g.step(1/30)}}')
    for n,(x,z,yaw) in {'m1':(1175,696,0),'m2':(1175,745,3.14159)}.items():
        ev('([x,z,y])=>{const p=CC.game.player;p.teleport(x,z,y);p.camYaw=y}',[x,z,yaw]); ev('()=>{const g=CC.game;for(let t=0;t<.5;t+=1/30){g.time+=1/30;g.step(1/30)}}')
        ev('()=>{CC.game.render(.016)}'); pg.wait_for_timeout(400); pg.screenshot(path=str(out / (n + '.png')))
    print(errs[:6]); b.close()
