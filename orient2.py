import pathlib,sys
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
out = pathlib.Path('/home/claude/shots')
types=sys.argv[1:]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':800,'height':450}); ev = pg.evaluate
    pg.goto((root/'index.html').as_uri()); pg.wait_for_function('window.CC && CC.game', timeout=90000); pg.wait_for_timeout(15000)
    pg.get_by_text('Yangi o‘yin').click(); pg.wait_for_timeout(800); pg.get_by_text('O‘YINNI BOSHLASH').click(); pg.wait_for_timeout(300)
    ev('()=>{const g=CC.game;g.state="play";g.ui.close();g.police.clear();g.world.time=14;g.traffic.cars.length=0;g.crowd.peds.length=0;g.animals.list.length=0;g.player.teleport(1180,690,0);g.player.camYaw=0}')
    for t in types:
        ev('(t)=>{const g=CC.game;g.traffic.cars.length=0;const c=new CC.Car(g,t,1180,698,0,"#c1121f");c.mode="parked";g.traffic.add(c)}',t)
        ev('()=>{const g=CC.game,p=g.player;p.teleport(1180,688,0);p.camYaw=0;for(let k=0;k<20;k++){g.time+=1/30;g.step(1/30)}g.render(.016)}')
        pg.wait_for_timeout(400); pg.screenshot(path=str(out/('f_'+t+'.png')))
    b.close()
