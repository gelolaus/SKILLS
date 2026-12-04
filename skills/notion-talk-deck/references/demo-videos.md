# Demo videos (macOS screen-recording style)

Use this when a slide needs a "screen recording" of agents working in Notion or an AI app. The kit in `assets/video-kit/` turns an HTML scene into frames with Playwright, then an MP4 with ffmpeg, plus a synthesized soundtrack. It is optional: if the user would rather record their screen, or the machine lacks ffmpeg, put a placeholder `demo-video` slide in the deck and list the video in the speaker notes.

Start by copying `example-scene.html` next to `lib.js` and `base.css`, then change the story.

## How a scene works

- One HTML page, 1920 x 1080, white desktop. Windows are absolutely positioned divs with macOS chrome (`.win`, `.tb`, traffic lights `.tl`; inactive windows get gray lights).
- Everything is a pure function of time. `window.render(t)` sets the whole frame for second `t`, and `window.TOTAL` is the length. There are no CSS animations or timers, which is what makes renders exact and repeatable.
- A timeline object `T` holds the beats (`T.send`, `T.done`, ...), each computed from the previous one, so editing text re-times everything.
- `window.CFG` (set before loading `lib.js`) names the person, workspace, teamspace, avatar, and sidebar rows. Logos are drawn as neutral lettered badges unless you add a file you are allowed to use to `logos/` and list its name in `CFG.logos`.
- Helpers in `lib.js`: `camera(t, keys)` zooms to a rect with smooth easing, `cursor(t, keys, clicks, hideBefore, hideAfter)` moves in arcs with a click dip and ring, `typer`/`typed`/`caret` type like a human, `stream` reveals a reply word by word, `pop` fades a message in, plus Notion chrome (`notionSide`, `notionTabs`, `notionCrumbs`, icon paths `NP`).
- `window.EVENTS()` returns `{events: [[time, kind], ...], total}` used for sound. Kinds: `click`, `send`, `pop`, `ding`, `row`, `shimmer`, `tick`.

## Pipeline

Needs Python with `playwright`, `numpy`, and `ffmpeg` on the PATH.

```bash
pip install playwright numpy
python -m playwright install chromium
python frames.py scene.html 3 10 18 30            # look at key frames first
python export_events.py scene.html                # writes events.json
python soundtrack.py scene.html scene.wav         # felt piano and soft effects
python render.py scene.html scene_silent.mp4      # 1080p60, about 2 minutes for 40 s
ffmpeg -y -i scene_silent.mp4 -i scene.wav -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-15:TP=-1.5:LRA=9" -ar 48000 -c:a aac -b:a 256k -shortest -movflags +faststart "Demo name.mp4"
```

Check one frame from the final MP4 (`ffmpeg -ss 20 -i "Demo name.mp4" -frames:v 1 check.jpg`) and the loudness (about -15 LUFS) before handing it over. Preview scenes first with `frames.py`; a full render is the slow step.

## Lessons from review rounds

- **Sound:** no keyboard sounds (they read as unsettling) and no whooshes or sweeps. Keep soft trackpad clicks, woody taps, mellow two-note confirmations, and the piano bed. Anything that sounds machine-made gets rejected.
- **Cursor:** click only what the story needs. Clicking a database row opens a side peek that confuses viewers; let new rows simply appear highlighted while the cursor moves out of frame.
- **Focus:** clicking a window brings it forward. Aim the click at the page body, never another window's tab.
- **Real UI:** recreate apps 1:1 from screenshots the user provides. Do not invent chrome.
- **End card:** Notion mark, a two-line headline, then large pills (about 32 px text) naming the tools. No subheader line.
- **Consistency:** the same names, venue, and dates as the slides. If an event detail changes, re-render.
- Open with a 0.6 second fade-in and keep camera moves slow and intentional.

## Putting it in the deck

HTML deck: save the MP4 beside the deck and replace the placeholder in the `demo-video` slide with `<video src="demo.mp4" controls playsinline style="left:0;top:0;width:1920px;height:1080px"></video>`. Add `autoplay` only if the user wants it to start on arrival, and remember browsers block autoplay with sound until the page has been clicked once.

Figma deck: see `references/figma.md`. Remind the user to click through video slides once in presentation mode to confirm sound.
