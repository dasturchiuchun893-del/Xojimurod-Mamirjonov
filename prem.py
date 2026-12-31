from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']); pg=b.new_page(viewport={'width':900,'height':500}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('http://localhost:8080/'); pg.wait_for_function('window.CC && CC.game',timeout=90000); pg.wait_for_function('CC.Chars.hasModel("damas")',timeout=200000)
    pg.get_by_text('Yangi o‘yin').click(); pg.wait_for_timeout(600); pg.get_by_text('O‘YINNI BOSHLASH').click(); pg.wait_for_timeout(300)
    print(pg.evaluate('''()=>{const g=CC.game,e=g.economy,r={};g.state="play";g.ui.close();
      r.noGems=(e.gems|0)===0; r.payFail=e.pay({gems:150})===false;
      r.redeem=CC.PAY.redeem("test100",e); e.gems+=r.redeem; r.again=CC.PAY.redeem("TEST100",e);
      r.pay=e.pay({gems:60})&&e.gems===40; e.money=100000; e.level=9;
      const n=e.garage.length; e.buyVehicle("damas"); r.damas=e.garage.length===n+1&&e.money<100000;
      r.tankNoGems=(e.gems=0,e.buyVehicle("tank"),e.garage.length===n+1);
      e.gems=500; e.buyVehicle("tank"); r.tank=e.garage.length===n+2&&e.gems===100;
      g.ui.premium(()=>g.ui.close()); r.ui=document.body.innerText.includes("Premium do");
      return r}'''))
    print(errs[:4]); b.close()
