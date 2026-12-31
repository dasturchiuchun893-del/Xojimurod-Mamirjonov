import pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':900,'height':500}); ev = pg.evaluate
    pg.goto((root/'index.html').as_uri()); pg.wait_for_function('window.CC && CC.game', timeout=90000); pg.wait_for_function('CC.Chars.hasModel("counter")',timeout=200000)
    pg.get_by_text('Yangi o‘yin').click(); pg.wait_for_timeout(800); pg.get_by_text('O‘YINNI BOSHLASH').click(); pg.wait_for_timeout(300)
    ev('()=>{const g=CC.game;g.state="play";g.ui.close();g.crowd.peds.length=0;g.police.clear();g.world.time=13;g.traffic.cars.length=0;g.player.teleport(1180,690,0);g.player.camYaw=0;const c=new CC.Car(g,"tank",1180,704,0,"#4b5a3a");c.mode="parked";g.traffic.add(c);g.world.hprops=[{n:"couch",x:1168,y:0,z:700,yaw:Math.PI,s:[2,1.2,1]},{n:"couch",x:1192,y:0,z:700,yaw:0,s:[2,1.2,1]}]}')
    ev('()=>{const g=CC.game;for(let k=0;k<20;k++){g.time+=1/30;g.step(1/30)}g.render(.016)}'); pg.wait_for_timeout(500); pg.screenshot(path='/home/claude/shots/t2.png'); b.close()
