"""Render a deterministic HTML scene (window.render(t), window.TOTAL) to a silent 1080p60 MP4.
Usage: python3 render.py scene.html out_silent.mp4 [fps]"""
import asyncio, os, shutil, subprocess, sys
from playwright.async_api import async_playwright
SRC, OUT = os.path.abspath(sys.argv[1]), sys.argv[2]
FPS = int(sys.argv[3]) if len(sys.argv) > 3 else 60
async def main():
    ff = subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-',
        '-c:v','libx264','-preset','medium','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',OUT+'.tmp.mp4'],stdin=subprocess.PIPE)
    async with async_playwright() as p:
        chrome = shutil.which('google-chrome')
        b = await p.chromium.launch(**({'executable_path': chrome} if chrome else {}))
        pg = await b.new_page(viewport={'width':1920,'height':1080})
        await pg.goto('file://' + SRC); await pg.wait_for_timeout(500)
        dur = await pg.evaluate('window.TOTAL')
        for i in range(int(FPS*dur)):
            await pg.evaluate(f'render({i/FPS})')
            ff.stdin.write(await pg.screenshot(type='jpeg', quality=92))
        await b.close()
    ff.stdin.close(); rc = ff.wait()
    if rc == 0: os.replace(OUT+'.tmp.mp4', OUT)
    print('ffmpeg', rc)
asyncio.run(main())
