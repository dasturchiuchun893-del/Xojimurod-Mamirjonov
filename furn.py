import pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':900,'height':500}); ev = pg.evaluate
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto((root/'index.html').as_uri()); pg.wait_for_function('window.CC && CC.game', timeout=90000); pg.wait_for_function('CC.Chars.hasModel("counter")',timeout=150000)
    pg.get_by_text('Yangi o‘yin').click(); pg.wait_for_timeout(800)
    print(pg.inner_text('body')[:600].replace('\n',' | '))
    pg.get_by_text('O‘YINNI BOSHLASH').click(); pg.wait_for_timeout(300)
    print(ev('()=>{const w=CC.game.world;return (w.hprops||[]).map(o=>o.n+":"+o.x.toFixed(0)+","+o.z.toFixed(0)).slice(0,12)}'))
    def shot(name,js):
        ev(js); pg.wait_for_timeout(300); ev('()=>{const g=CC.game;for(let k=0;k<20;k++){g.time+=1/30;g.step(1/30)}g.render(.016)}'); pg.wait_for_timeout(400); pg.screenshot(path=f'/home/claude/shots/{name}.png')
    base='()=>{const g=CC.game;g.state="play";g.ui.close();g.crowd.peds.length=0;g.police.clear();'
    shot('t_tank', base+'const t=g.traffic.cars.find(c=>c.type=="tank");g.player.teleport(t.x,t.z-9,0);g.player.camYaw=0}')
    for n in ['couch','bed','counter']:
        shot('h_'+n, base+f'const o=g.world.hprops.find(o=>o.n=="{n}");g.player.teleport(o.x,o.z+5,Math.PI);g.player.camYaw=Math.PI}}')
    print(errs[:5]); b.close()
