"""Exercise the exported MaapMitra UI in Chromium with deterministic rates.

Run after `npm run build:web` using Python Playwright. The optional
MAAPMITRA_CHROMIUM environment variable points to an installed Chromium.
Viewport reduction simulates the smaller visible area with a keyboard;
this is not a native Android IME or iOS device test.
"""
import functools
import http.server
import json
import os
from pathlib import Path
import threading
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
RATE_ROWS=[{"base":"INR","quote":code,"date":"2026-12-25","rate":rate}
           for code,rate in [("USD",.01),("GBP",.008),("EUR",.009),("AUD",.015),("TRY",.4)]]
PASSED=[]
class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def check(name):
    PASSED.append(name)
    print("PASS",name,flush=True)

def add_rate_route(page, available=True):
    page.route("https://api.frankfurter.dev/**", lambda route:route.fulfill(
        status=200 if available else 503, json=RATE_ROWS if available else [],
        headers={"Access-Control-Allow-Origin":"*"}))

def fresh(context,url,available=True):
    page=context.new_page()
    page.set_default_timeout(8000)
    add_rate_route(page, available)
    page.goto(url)
    expect(page.get_by_text("मापमित्र · Everyday conversions",exact=True)).to_be_visible()
    return page

def category(page,name):
    page.get_by_role("button",name=name,exact=True).click()

def select_unit(page,direction,query,label):
    page.get_by_role("button",name=direction+" unit:",exact=False).click()
    field=page.get_by_label("Search units",exact=True)
    field.fill(query)
    page.get_by_role("button",name=label,exact=True).click()

def in_viewport(page,locator):
    expect(locator).to_be_visible()
    box=locator.bounding_box()
    size=page.viewport_size
    assert box and box["x"]>=-1 and box["x"]+box["width"]<=size["width"]+1 and box["y"]>=-1 and box["y"]+box["height"]<=size["height"]+1,(box,size)

def test_search(page,width,height):
    # All three search entry points, not just the original bottom-of-page search.
    for mode in ("results","to","from"):
        if mode=="results":
            page.get_by_role("button",name="Search conversions",exact=True).click()
        else:
            direction="To" if mode=="to" else "From"
            page.get_by_role("button",name=direction+" unit:",exact=False).click()
        field=page.get_by_label("Search units",exact=True)
        field.fill("  bRiTiSh   PoUnD  ")
        # Emulate a keyboard taking a large portion of the screen.
        page.set_viewport_size({"width":width,"height":height})
        row=page.get_by_role("button",name="GBP · British Pound",exact=True)
        in_viewport(page,field)
        in_viewport(page,row)
        if os.environ.get("MAAPMITRA_SCREENSHOT_DIR") and width==320 and mode=="results":
            page.screenshot(path=str(Path(os.environ["MAAPMITRA_SCREENSHOT_DIR"])/"search-small.png"))
        in_viewport(page,page.get_by_role("button",name="Close search",exact=True))
        field.fill("not-a-currency")
        expect(page.get_by_text("No matching units.",exact=True)).to_be_visible()
        page.get_by_role("button",name="Clear search",exact=True).click()
        expect(field).to_have_value("")
        field.fill("GBP")
        row.click()
        expect(page.get_by_label("Search units",exact=True)).to_have_count(0)
        page.set_viewport_size({"width":width,"height":844})
        expect(page.get_by_label("Amount to convert")).to_have_value("100")
        if mode=="from":
            expect(page.get_by_role("button",name="From unit: GBP · British Pound. Change unit",exact=True)).to_be_visible()
            expect(page.get_by_role("button",name="To unit: INR · Indian Rupee. Change unit",exact=True)).to_be_visible()
        else:
            expect(page.get_by_role("button",name="To unit: GBP · British Pound. Change unit",exact=True)).to_be_visible()
        check(f"{mode} search, no match, clear, select at {width}x{height} visible pixels")
    page.get_by_role("button",name="To unit:",exact=False).click()
    page.get_by_label("Search units").fill("EUR")
    page.get_by_role("button",name="Close search").click()
    expect(page.get_by_role("button",name="To unit: INR · Indian Rupee. Change unit",exact=True)).to_be_visible()
    check(f"search cancel does not change conversion ({width}px)")

def main():
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(QuietHandler,directory=ROOT/"dist"))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f"http://127.0.0.1:{server.server_port}"
    with sync_playwright() as playwright:
        chromium=os.environ.get("MAAPMITRA_CHROMIUM")
        browser=playwright.chromium.launch(executable_path=chromium or None,headless=True,args=["--no-sandbox","--disable-dev-shm-usage","--no-zygote"])
        # Same browser process, independent local storage contexts.
        context=browser.new_context(viewport={"width":390,"height":844},permissions=["clipboard-read","clipboard-write"])
        page=fresh(context,url)
        exceptions=[]
        page.on("pageerror",lambda error:exceptions.append(str(error)))
        expect(page.get_by_label("Amount to convert")).to_have_value("100")
        expect(page.get_by_text("100 INR → 1.00 USD",exact=True)).to_be_visible()
        expect(page.get_by_label("Converted value",exact=True)).to_have_text("1.00")
        assert not page.get_by_text("v1.3.0",exact=False).count()
        check("currency default, fetched quote, favourite, header without version")
        test_search(page,390,430)
        # Reset target pair via source picker and check swap and copy.
        page.reload()
        expect(page.get_by_label("Converted value",exact=True)).to_have_text("1.00")
        page.get_by_label("Amount to convert").fill("250")
        expect(page.get_by_label("Converted value",exact=True)).to_have_text("2.50")
        page.get_by_label("Swap source and target").click()
        expect(page.get_by_label("Amount to convert")).to_have_value("2.5")
        expect(page.get_by_label("Converted value",exact=True)).to_have_text("250.00")
        page.get_by_label("Copy converted value").click()
        expect(page.get_by_text("Copied to clipboard",exact=True)).to_be_visible()
        assert page.evaluate("navigator.clipboard.readText()")=="250.00 INR"
        check("edit amount, reverse pair, result copy")
        page.get_by_label("Clear amount").click()
        expect(page.get_by_label("Amount to convert")).to_have_value("")
        expect(page.get_by_label("Converted value",exact=True)).to_have_text("—")
        page.get_by_label("Amount to convert").fill("1.2.3")
        expect(page.get_by_text("Enter a valid number up to 10¹⁵.")).to_be_visible()
        page.get_by_label("Amount to convert").fill("10000000000000000")
        expect(page.get_by_text("Enter a valid number up to 10¹⁵.")).to_be_visible()
        check("empty, malformed and excessive amount")
        defaults=[("Length","100"),("Land","1"),("Weight","1"),("Temperature","25"),("Area","1000"),("Volume","1"),("Speed","60"),("Time","1"),("Numbers","1"),("Data","1"),("Fuel Economy","15")]
        for name,amount in defaults:
            category(page,name)
            expect(page.get_by_label("Amount to convert")).to_have_value(amount)
            assert page.get_by_label("Converted value",exact=True).inner_text()!="—"
            check(f"{name} default and offline conversion")
        category(page,"Land")
        expect(page.get_by_label("Converted value",exact=True)).to_have_text("40")
        expect(page.get_by_text("Land units vary by region",exact=True)).to_be_visible()
        select_unit(page,"From","katha assam","Katha (Assam)")
        select_unit(page,"To","katha west bengal","Katha (West Bengal)")
        expect(page.get_by_label("Converted value",exact=True)).to_have_text("4")
        page.get_by_label("Amount to convert").fill("2")
        expect(page.get_by_label("Converted value",exact=True)).to_have_text("8")
        page.get_by_role("button",name="Save current conversion to home-screen favourite").click()
        expect(page.get_by_text("2 katha AS → 8 katha WB",exact=True)).to_be_visible()
        page.get_by_label("Amount to convert").fill("-1")
        expect(page.get_by_text("Enter a land area of zero or greater.")).to_be_visible()
        expect(page.get_by_label("Converted value",exact=True)).to_have_text("—")
        page.get_by_label("Amount to convert").fill("0")
        expect(page.get_by_label("Converted value",exact=True)).to_have_text("0")
        check("Land offline region search, correct cross-region conversion, saved favourite, negative and zero")
        category(page,"Length")
        select_unit(page,"To","inches","Inches")
        expect(page.get_by_label("Converted value",exact=True)).to_have_text("39.370079")
        page.get_by_label("Amount to convert").fill("175")
        page.get_by_role("button",name="Save current conversion to home-screen favourite").click()
        expect(page.get_by_text("175 cm → 68.9 in",exact=True)).to_be_visible()
        category(page,"Fuel Economy")
        page.get_by_label("Amount to convert").fill("0")
        expect(page.get_by_text("Enter a fuel economy value greater than zero.")).to_be_visible()
        expect(page.get_by_label("Converted value",exact=True)).to_have_text("—")
        page.get_by_label("Amount to convert").fill("15")
        expect(page.get_by_label("Converted value",exact=True)).to_have_text("35.28")
        category(page,"Temperature")
        page.get_by_label("Amount to convert").fill("40")
        page.get_by_label("Toggle negative sign").click()
        expect(page.get_by_label("Amount to convert")).to_have_value("-40")
        expect(page.get_by_label("Converted value",exact=True)).to_have_text("-40")
        check("length favourite, fuel zero rejection, negative temperature")
        category(page,"Currency")
        page.get_by_role("button",name="Theme:",exact=False).click()
        page.get_by_role("button",name="Dark theme").click()
        for opacity,alpha in [(25,.25),(50,.50),(75,.75),(100,1),(50,.50)]:
            page.get_by_role("radio",name=f"{opacity}% widget opacity",exact=True).click()
            color=page.get_by_text("100 cm → 39.37 in",exact=True).locator("..").evaluate("e => getComputedStyle(e).backgroundColor")
            if alpha==1:assert color=="rgb(231, 247, 240)",color
            else:
                assert color.startswith("rgba(231, 247, 240,"),color
                assert abs(float(color.split(",")[-1].rstrip(")"))-alpha)<.01,color
            check(f"appearance preview at {opacity}% opacity")
        if os.environ.get("MAAPMITRA_SCREENSHOT_DIR"):
            page.screenshot(path=str(Path(os.environ["MAAPMITRA_SCREENSHOT_DIR"])/"appearance.png"))
        page.get_by_role("button",name="Done",exact=True).click()
        page.reload()
        expect(page.get_by_role("button",name="Theme: dark. Change theme",exact=True)).to_be_visible()
        page.get_by_role("button",name="Theme:",exact=False).click()
        choice=page.get_by_role("radio",name="50% widget opacity",exact=True)
        expect(choice).to_have_attribute("aria-checked","true")
        assert page.evaluate("localStorage.getItem('maapmitra.widget-opacity.v1')")=="50"
        page.get_by_role("button",name="Done",exact=True).click()
        category(page,"Length")
        expect(page.get_by_text("175 cm → 68.9 in",exact=True)).to_be_visible()
        page.get_by_role("button",name="Edit saved favourite").click()
        expect(page.get_by_label("Amount to convert")).to_have_value("175")
        check("theme, opacity and custom favourite persist across restart")
        # Cached and missing exchange rates.
        page.unroute("https://api.frankfurter.dev/**")
        add_rate_route(page,False)
        category(page,"Currency")
        page.get_by_label("Refresh exchange rates").click()
        expect(page.get_by_text("Saved rates · update unavailable",exact=False)).to_be_visible()
        expect(page.get_by_label("Converted value",exact=True)).to_have_text("1.00")
        check("offline currency uses prior cached reference rates")
        assert not exceptions,exceptions
        page.close()
        context.close()
        for width,height,dark in [(320,310,True),(360,380,False),(430,480,True),(768,560,False)]:
            context=browser.new_context(viewport={"width":width,"height":844},color_scheme="dark" if dark else "light")
            page=fresh(context,url)
            test_search(page,width,height)
            category(page,"Land")
            page.get_by_role("button",name="From unit:",exact=False).click()
            field=page.get_by_label("Search units",exact=True)
            field.fill("bigha rajasthan 127.5")
            page.set_viewport_size({"width":width,"height":height})
            row=page.get_by_role("button",name="Bigha (Rajasthan, 127.5 ft chain)",exact=True)
            in_viewport(page,field)
            in_viewport(page,row)
            row.click()
            page.set_viewport_size({"width":width,"height":844})
            expect(page.get_by_role("button",name="From unit: Bigha (Rajasthan, 127.5 ft chain). Change unit",exact=True)).to_be_visible()
            check(f"land regional search and selection at {width}x{height} visible pixels")
            context.close()
        context=browser.new_context(viewport={"width":320,"height":420})
        page=fresh(context,url,False)
        expect(page.get_by_text("Rates unavailable",exact=True)).to_be_visible()
        expect(page.get_by_label("Converted value",exact=True)).to_have_text("—")
        category(page,"Length")
        expect(page.get_by_label("Converted value",exact=True)).to_have_text("1")
        page.get_by_role("button",name="Theme:",exact=False).click()
        choice=page.get_by_role("radio",name="25% widget opacity",exact=True)
        choice.click()
        page.get_by_role("button",name="Done",exact=True).click()
        expect(page.get_by_text("Appearance",exact=True)).not_to_be_visible()
        amount_field=page.get_by_label("Amount to convert")
        amount_field.click()
        expect(amount_field).to_be_focused()
        page.set_viewport_size({"width":320,"height":310})
        page.wait_for_timeout(500)
        in_viewport(page,amount_field)
        check("fresh offline start, offline measurement, short-screen settings and amount focus")
        context.close()
        context=browser.new_context(viewport={"width":390,"height":844})
        context.add_init_script("""localStorage.setItem('maapmitra.favourites.v1',JSON.stringify({
            currency:{categoryId:'currency',from:'INR',to:'USD',amount:'200'},
            unit:{categoryId:'length',from:'cm',to:'in',amount:'140'},
            fuel:{categoryId:'fuel',from:'kml',to:'mpgUS',amount:'18'}}));""")
        page=fresh(context,url)
        expect(page.get_by_text("100 INR → 1.00 USD",exact=True)).to_be_visible()
        category(page,"Length")
        expect(page.get_by_text("100 cm → 39.37 in",exact=True)).to_be_visible()
        record=page.evaluate("JSON.parse(localStorage.getItem('maapmitra.favourites.v2'))")
        assert record["fuel"]["amount"]=="18",record
        check("legacy migration preserves a custom fuel favourite")
        context.close()
        browser.close()
    server.shutdown()
    print(f"ALL {len(PASSED)} browser scenario checks passed",flush=True)
if __name__=="__main__":
    main()
