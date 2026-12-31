"""Skrinshot yordamchisi: python3 tests/shot.py out.png scenario.js [viewport WxH]"""
import sys, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
out, js = sys.argv[1], pathlib.Path(sys.argv[2]).read_text()
W, H = (map(int, sys.argv[3].split('x')) if len(sys.argv) > 3 else (1100, 620))
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': W, 'height': H}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto((root / 'index.html').as_uri()); pg.wait_for_function('window.CC && CC.game', timeout=90000); pg.wait_for_timeout(1500)
    pg.get_by_text('Yangi o‘yin').click(); pg.wait_for_timeout(800); pg.get_by_text('O‘YINNI BOSHLASH').click(); pg.wait_for_timeout(300)
    pg.evaluate('()=>{CC.game.state="play";CC.game.ui.close();CC.game.police.clear()}')
    pg.evaluate(js); print(pg.evaluate('window.__r')); pg.wait_for_timeout(300); pg.screenshot(path=out); print('errors:', errs[:4]); b.close()
