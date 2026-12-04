"""Screenshot a scene at chosen times to check layout before a full render.
Usage: python3 frames.py scene.html 3.5 10 22.4   -> scene_3.5.jpg ..."""
import asyncio, os, shutil, sys
from playwright.async_api import async_playwright
async def main(f, ts):
    async with async_playwright() as p:
        chrome = shutil.which('google-chrome')
        b = await p.chromium.launch(**({'executable_path': chrome} if chrome else {}))
        pg = await b.new_page(viewport={'width':1920,'height':1080})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + os.path.abspath(f)); await pg.wait_for_timeout(400)
        print('T', await pg.evaluate('JSON.stringify(typeof T!=="undefined"?T:null)'), errs)
        stem = os.path.splitext(os.path.basename(f))[0]
        for t in ts:
            await pg.evaluate(f'render({t})')
            await pg.screenshot(path=f'{stem}_{t}.jpg', type='jpeg', quality=80)
        await b.close()
asyncio.run(main(sys.argv[1], [float(x) for x in sys.argv[2:]]))
