"""Export each scene's sound-effect timeline (window.EVENTS()) to events.json for soundtrack.py.
Usage: python3 export_events.py scene1.html [scene2.html ...]  -> writes events.json keyed by file name"""
import asyncio, json, os, shutil, sys
from playwright.async_api import async_playwright
async def main():
    out = {}
    async with async_playwright() as p:
        chrome = shutil.which('google-chrome')
        b = await p.chromium.launch(**({'executable_path': chrome} if chrome else {})); pg = await b.new_page()
        for f in sys.argv[1:]:
            await pg.goto('file://' + os.path.abspath(f)); await pg.wait_for_timeout(300)
            out[os.path.basename(f)] = await pg.evaluate('window.EVENTS()')
        await b.close()
    json.dump(out, open('events.json','w')); print({k:(len(v['events']), round(v['total'],2)) for k,v in out.items()})
asyncio.run(main())
