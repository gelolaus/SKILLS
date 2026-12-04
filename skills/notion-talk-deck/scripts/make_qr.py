"""Make a QR code for a slide and prove it scans before it goes in the deck.

Usage:
    python scripts/make_qr.py "https://example.com/event" [out_stem]

Writes <out_stem>.svg (one stroked path in #191918, no quiet zone, with a viewBox
so CSS scales it) and <out_stem>.png (with a quiet zone), then decodes the PNG
and exits non-zero if the decoded text is not exactly the URL.
Paste the SVG inline into the slide, inside a white rounded square.

Needs: pip install segno zxing-cpp pillow
"""
import re
import sys

try:
    import segno
    import zxingcpp
    from PIL import Image
except ImportError as e:
    sys.exit(f"missing dependency ({e.name}). Run: pip install segno zxing-cpp pillow")


def add_viewbox(svg):
    """Swap the fixed pixel size for a viewBox so the SVG scales to its container."""
    return re.sub(
        r'width="(\d+)" height="(\d+)"',
        lambda m: f'viewBox="0 0 {m.group(1)} {m.group(2)}" width="100%" height="100%"',
        svg,
        count=1,
    )


def main(argv):
    if len(argv) < 2 or argv[1] in ("-h", "--help"):
        print(__doc__)
        return 0 if len(argv) >= 2 else 2
    url = argv[1]
    stem = argv[2] if len(argv) > 2 else "qr"
    qr = segno.make(url, error="m")
    qr.save(f"{stem}.svg", border=0, scale=10, dark="#191918", xmldecl=False, nl=False)
    qr.save(f"{stem}.png", border=4, scale=10)
    with open(f"{stem}.svg", encoding="utf-8") as f:
        svg = add_viewbox(f.read())
    with open(f"{stem}.svg", "w", encoding="utf-8") as f:
        f.write(svg)
    decoded = [r.text for r in zxingcpp.read_barcodes(Image.open(f"{stem}.png"))]
    if decoded != [url]:
        print(f"QR did not verify: expected {url!r}, decoded {decoded!r}", file=sys.stderr)
        return 1
    print(f"ok  version {qr.version}  {stem}.svg  decodes to {url}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
