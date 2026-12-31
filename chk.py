import pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(); logs=[]; pg.on('console',lambda m: logs.append(m.text)); pg.on('pageerror',lambda e:logs.append(str(e)))
    pg.goto((root/'index.html').as_uri()); pg.wait_for_function('window.CC && CC.game', timeout=90000); pg.wait_for_function('CC.Chars.hasModel("couch")',timeout=120000)
    print(pg.evaluate('()=>["couch","tank","bed","counter","desk"].map(n=>CC.Chars.hasModel(n))'), logs[:5]); b.close()
