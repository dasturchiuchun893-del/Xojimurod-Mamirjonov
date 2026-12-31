import pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
out = pathlib.Path('/home/claude/shots')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1100, 'height': 500}); ev = pg.evaluate
    pg.goto((root / 'index.html').as_uri()); pg.wait_for_function('window.CC && CC.game', timeout=90000); pg.wait_for_timeout(15000)
    pg.get_by_text('Yangi o‘yin').click(); pg.wait_for_timeout(800); pg.get_by_text('O‘YINNI BOSHLASH').click(); pg.wait_for_timeout(300)
    ev('()=>{const g=CC.game;g.state="play";g.ui.close();g.police.clear();g.world.time=14;g.traffic.cars.length=0;g.crowd.peds.length=0;g.animals.list.length=0;g.player.teleport(1180,690,0);g.player.camYaw=0}')
    ev('''()=>{const g=CC.game;["muscle","sport","super","moto","police","suv"].forEach((t,i)=>{const c=new CC.Car(g,t,1166+i*5,700,0,"#c1121f");c.mode="parked";g.traffic.add(c)})}''')
    for n,(z,yaw) in {'o1':(686,0),'o2':(716,3.14159)}.items():
        ev('([z,y])=>{const p=CC.game.player;p.teleport(1180,z,y);p.camYaw=y;const g=CC.game;for(let t=0;t<.5;t+=1/30){g.time+=1/30;g.step(1/30)}CC.game.render(.016)}',[z,yaw]); pg.wait_for_timeout(500); pg.screenshot(path=str(out / (n + '.png')))
    b.close()
