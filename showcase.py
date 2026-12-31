import pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
out = pathlib.Path('/home/claude/shots'); out.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1000, 'height': 560}); ev = pg.evaluate
    pg.goto((root / 'index.html').as_uri()); pg.wait_for_function('window.CC && CC.game', timeout=90000); pg.wait_for_timeout(1500)
    sim = lambda s: ev('(s)=>{const g=CC.game;for(let t=0;t<s;t+=1/30){g.time+=1/30;g.step(1/30);CC.Input.pressed={}}}', s)
    shot = lambda n: (ev('()=>{CC.game.render(.016)}'), pg.wait_for_timeout(300), pg.screenshot(path=str(out / (n + '.png'))))
    pg.get_by_text('Yangi o‘yin').click(); pg.wait_for_timeout(800); pg.get_by_text('O‘YINNI BOSHLASH').click(); pg.wait_for_timeout(300)
    ev('()=>{const g=CC.game;g.state="play";g.ui.close();g.police.clear();g.economy.money=90000;g.world.time=17.6}')
    ev('()=>{const g=CC.game,p=g.player;p.teleport(1100,725,Math.PI/2);p.camYaw=Math.PI;const c=new CC.Car(g,"muscle",1096,722,Math.PI/2,"#b8bcc4");g.traffic.add(c);c.mode="parked";g.life.dog="shepherd";g.life.dg={x:1103,z:723.6,yaw:-1.2,ph:0,mv:0,y:p.y}}'); sim(1); shot('s1-car-dog-player')
    ev('()=>{const g=CC.game,p=g.player;p.teleport(1186,757,0);p.camYaw=0}'); sim(1); shot('s2-pets')
    ev('()=>{const g=CC.game;g.player.teleport(1250,765,0);g.player.camYaw=0}'); sim(1); shot('s3-school')
    b.close()
