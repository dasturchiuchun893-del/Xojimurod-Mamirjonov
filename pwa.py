from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']); c=b.new_context(); pg=c.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8080/'); pg.wait_for_function('window.CC && CC.game',timeout=90000); pg.wait_for_timeout(3000)
    print('btn', pg.get_by_text('Telefon / kompyuterga yuklash').count())
    print('sw', pg.evaluate("navigator.serviceWorker.ready.then(r=>!!r.active)"))
    pg.wait_for_timeout(15000)
    print('cached', pg.evaluate("caches.keys().then(async k=>{const c=await caches.open(k[0]);return [k[0],(await c.keys()).length]})"))
    print('manifest', pg.evaluate("fetch('manifest.json').then(r=>r.json()).then(m=>m.display)"))
    pg.get_by_text('Telefon / kompyuterga yuklash').click(); pg.wait_for_timeout(500)
    print('toast', pg.evaluate("document.body.innerText").count('Brauzer menyusi'), errs); b.close()
