import pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
out = pathlib.Path('/home/claude/shots'); out.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1000, 'height': 560}); ev = pg.evaluate; errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type in ('error', 'warning') else None)
    pg.goto((root / 'index.html').as_uri()); pg.wait_for_function('window.CC && CC.game', timeout=90000); pg.wait_for_timeout(12000)
    print('ready', ev('()=>["woman1","woman2","worker","farmer","business","punk","man","adventurer"].map(n=>CC.Chars.ready(n))'))
    pg.get_by_text('Yangi o‘yin').click(); pg.wait_for_timeout(800); pg.get_by_text('O‘YINNI BOSHLASH').click(); pg.wait_for_timeout(300)
    ev('()=>{const g=CC.game;g.state="play";g.ui.close();g.police.clear();g.world.time=17.6;const p=g.player;p.teleport(1175,722,0);p.camYaw=0}')
    ev('()=>{CC.game.__demo=true;const g=CC.game,orig=g.life.draw.bind(g.life);g.life.draw=function(R,t){orig(R,t);const N=["woman1","woman2","worker","farmer","business","punk","man","adventurer"];N.forEach((n,i)=>{CC.People.draw(R,{glb:n,height:1,gender:"m",build:1,skin:"#d9a57e",hair:"#111",hairStyle:0,top:"tee",shirt:"#fff",bottom:"jeans",pants:"#123",shoeType:"x",shoes:"#000",hat:0,glasses:0},{x:1170+i*1.6,y:0,z:735,yaw:Math.PI,move:i%2?1:0,phase:0})})}}')
    ev('()=>{const g=CC.game;for(let t=0;t<1;t+=1/30){g.time+=1/30;g.step(1/30)}}')
    ev('()=>{CC.game.render(.016)}'); pg.wait_for_timeout(400); pg.screenshot(path=str(out / 'c1.png')); print(errs[:5]); b.close()
