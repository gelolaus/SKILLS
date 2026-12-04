# Demo videos

For a slide that needs a "screen recording" of something that is hard to record live. `assets/video-kit/` turns one HTML scene into a 1080p video with smooth camera moves, a cursor, typing and soft sound.

This part is optional. It needs a shell, Python and ffmpeg. If the user can record their own screen, that is usually better. Either way, the video goes on a `screen` slide.

## Make the scene

Copy the kit into a new folder and edit `example-scene.html`. Open it in a browser to see it.

- Everything is drawn by `render(t)`, where `t` is the second. No CSS animations, so every render is identical.
- `T` holds the timeline. Each moment is computed from the one before it, so longer text moves everything after it.
- `window.CFG` sets names and sidebar rows. Logos are lettered badges until you add files to `logos/` and list them in `CFG.logos`.
- Copy real apps from screenshots the user gives you. Don't guess what an app looks like.

## Render it

```bash
pip install playwright numpy && python -m playwright install chromium
python frames.py scene.html 3 10 18          # check a few moments first
python export_events.py scene.html           # sound cues
python soundtrack.py scene.html scene.wav
python render.py scene.html silent.mp4       # about 2 minutes for a 40 second scene
ffmpeg -y -i silent.mp4 -i scene.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-15:TP=-1.5:LRA=9" -ar 48000 -c:a aac -b:a 256k -shortest -movflags +faststart demo.mp4
```

## Put it on the slide

Build a `screen` slide with `photo: 'upload'`. Ask the user to drag `demo.mp4` onto that gray box in Figma, then set it to autoplay with sound in the prototype panel and test it once in Present mode. Uploading video needs a paid Figma plan. Without one, put a still frame there and play the file next to the deck.

## What people like

- Slow camera moves with a reason. Zoom in on what is being talked about.
- Few clicks. Click only what the story needs, then move the cursor out of the way.
- Soft clicks and a quiet piano. No keyboard sounds and no whooshes.
- The same names and dates as the slides.
- A short ending: one line that says what just happened.
