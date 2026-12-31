import pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':900,'height':500}); ev = pg.evaluate
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto((root/'index.html').as_uri()); pg.wait_for_function('window.CC && CC.game', timeout=90000); pg.wait_for_timeout(15000)
    pg.get_by_text('Yangi o‘yin').click(); pg.wait_for_timeout(800); pg.get_by_text('O‘YINNI BOSHLASH').click(); pg.wait_for_timeout(300)
    print(ev('()=>{const w=CC.game.world;return [(w.hprops||[]).length,(w.computers||[]).length, CC.Chars.ready("sport"), CC.Chars.hasModel("desk")]}'))
    ev('()=>{const g=CC.game,w=g.world,o=w.hprops[0];g.state="play";g.ui.close();g.crowd.peds.length=0;g.police.clear();g.player.teleport(o.x+3.2,o.z,-Math.PI/2);g.player.camYaw=-Math.PI/2;for(let k=0;k<30;k++){g.time+=1/30;g.step(1/30)}g.render(.016)}')
    pg.wait_for_timeout(500); pg.screenshot(path='/home/claude/shots/pc1.png'); print(errs)
    b.close()
