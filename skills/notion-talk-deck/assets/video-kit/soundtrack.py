"""Corporate, Notion-style soundtrack: felt piano + soft bass + brushes + room reverb.
SFX: soft trackpad clicks, woody UI taps, mellow confirmations. Key sounds and whooshes are muted on purpose (they sounded scary and "AI-generated").

Usage: python soundtrack.py scene.html out.wav   (run export_events.py on the scene first)
Needs: pip install numpy
"""
import json, os, wave
import numpy as np

SR = 48000
rng = np.random.default_rng(11)
note = lambda m: 440 * 2 ** ((m - 69) / 12)

def fir_lp(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (f / cutoff) ** 4), len(x))

def fir_hp(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); r = (f / max(cutoff, 1)) ** 4
    return np.fft.irfft(X * r / (1 + r), len(x))

def bp(x, lo, hi): return fir_lp(fir_hp(x, lo), hi)

def add(buf, sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i < 0 or i >= len(buf): return
    n = min(len(sig), len(buf) - i)
    l = np.cos((pan + 1) * np.pi / 4) * 1.414; r = np.sin((pan + 1) * np.pi / 4) * 1.414
    buf[i:i + n, 0] += sig[:n] * gain * l; buf[i:i + n, 1] += sig[:n] * gain * r

def reverb_ir(seconds=1.6, damp=4500):
    n = int(seconds * SR); t = np.arange(n) / SR
    irs = []
    for _ in range(2):
        nz = rng.standard_normal(n) * np.exp(-t / (seconds / 5.5))
        nz = fir_lp(nz, damp); nz[: int(0.012 * SR)] = 0  # predelay
        irs.append(nz / np.sqrt((nz ** 2).sum()))
    return irs

def convolve(x, ir):
    n = len(x) + len(ir) - 1; N = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[: len(x)]

def apply_reverb(buf, wet, seconds=1.6, damp=4500):
    irL, irR = reverb_ir(seconds, damp)
    out = buf.copy()
    out[:, 0] += convolve(buf[:, 0], irL) * wet; out[:, 1] += convolve(buf[:, 1], irR) * wet
    return out

# ---------------- instruments ----------------
def felt_piano(freq, dur, vel=0.7):
    n = int((dur + 1.2) * SR); t = np.arange(n) / SR
    B = 0.00035; s = np.zeros(n)
    base_tau = np.interp(freq, [60, 1000], [3.2, 0.9])
    for k in range(1, 11):
        fk = k * freq * np.sqrt(1 + B * k * k)
        if fk > 7000: break
        amp = (1 / k ** 1.5) * (0.55 + 0.45 * vel) ** (k * 0.35)
        tau = base_tau / (k ** 0.7)
        for det in (-0.7, 0.7):
            s += amp * np.sin(2 * np.pi * fk * (1 + det / 1730) * t + rng.random() * 6) * np.exp(-t / tau)
    s *= np.minimum(1, t / 0.004)
    hammer = fir_lp(rng.standard_normal(int(0.02 * SR)), 1800) * np.exp(-np.arange(int(0.02 * SR)) / SR / 0.004) * 0.25
    s[: len(hammer)] += hammer
    rel = np.clip(1 - (t - dur) / 0.45, 0, 1); s *= rel  # damper
    s = fir_lp(s, 900 + 2600 * vel)  # felt: darker when soft
    return s * vel * 0.16

def sub_bass(freq, dur):
    n = int((dur + .3) * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * freq * t) + 0.12 * np.sin(4 * np.pi * freq * t)
    return s * np.minimum(1, t / 0.02) * np.clip(1 - (t - dur) / 0.25, 0, 1) * 0.2

def brush(dur=0.22):
    n = int(dur * SR); t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 2500, 9000) * np.sin(np.pi * np.minimum(1, t / dur)) ** 1.5 * 0.035

def soft_kick():
    n = int(0.4 * SR); t = np.arange(n) / SR
    f = 52 + 38 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.14) * 0.35

def music(total):
    buf = np.zeros((int((total + 3) * SR), 2))
    bpm = 86; beat = 60 / bpm; bar = 4 * beat
    # Fmaj9 - Am7 - Dm9 - Bbmaj9  (warm, optimistic)
    chords = [(41, [57, 60, 64, 67]), (45, [55, 60, 64, 69]), (38, [57, 60, 64, 65]), (46, [57, 60, 62, 65])]
    motif = [(0, 72), (1.5, 74), (2, 76), (3, 79)]
    motif2 = [(0, 76), (1, 74), (1.5, 72), (2.5, 69)]
    nb = int(total / bar) + 2
    for b in range(nb):
        t0 = b * bar; root, ch = chords[b % 4]
        add(buf, felt_piano(note(root), bar * 0.95, 0.55), t0, 1.0, -0.15)
        add(buf, felt_piano(note(root + 7), bar * 0.45, 0.4), t0 + beat * 2, 0.8, -0.15)
        # broken-chord eighths, gentle syncopation
        pat = [0, 2, 1, 3, 2, 1, 3, 2]
        for k, idx in enumerate(pat):
            if k in (3, 6) and b % 2: continue
            v = 0.32 + 0.12 * rng.random() + (0.08 if k % 2 == 0 else 0)
            add(buf, felt_piano(note(ch[idx]), beat * 0.9, v), t0 + k * beat / 2 + rng.uniform(0, .008), 1.0, 0.1 + 0.1 * (idx - 1.5) / 1.5)
        if b >= 1:
            mot = motif if b % 2 else motif2
            for off, m in mot:
                add(buf, felt_piano(note(m), beat * 1.1, 0.58 + 0.1 * rng.random()), t0 + off * beat, 1.0, 0.2)
            add(buf, sub_bass(note(root - 12), bar * 0.9), t0, 1.0)
        if b >= 2:
            add(buf, soft_kick(), t0, 1.0); add(buf, soft_kick(), t0 + beat * 2.5, 0.7)
            for k in range(8):
                add(buf, brush(0.18 if k % 2 else 0.26), t0 + k * beat / 2 + (0.03 if k % 2 else 0), 0.9 if k in (2, 6) else 0.5, 0.3)
    # ending: sustained Fmaj9 resolution
    end_t = total - 2.6
    for i, m in enumerate([41, 53, 60, 64, 67, 72]):
        add(buf, felt_piano(note(m), 2.4, 0.5), end_t + i * 0.05, 1.0, (i - 2.5) / 6)
    buf = apply_reverb(buf, 0.32, 2.2, 3800)
    t = np.arange(len(buf)) / SR
    fade = np.minimum(1, t / 1.0) * np.clip((total + 0.2 - t) / 1.2, 0, 1)
    return buf * fade[:, None]

# ---------------- SFX (soft, professional) ----------------
def thock(soft=False):
    n = int(0.09 * SR); t = np.arange(n) / SR
    f0 = rng.uniform(150, 210)
    body = np.sin(2 * np.pi * f0 * t) * np.exp(-t / 0.018) + 0.5 * np.sin(2 * np.pi * f0 * 2.3 * t) * np.exp(-t / 0.01)
    tick = fir_lp(rng.standard_normal(n), rng.uniform(1600, 2300)) * np.exp(-t / 0.003) * 0.6
    bottom = np.zeros(n); k = int(rng.uniform(0.006, 0.01) * SR)
    bottom[k:] = fir_lp(rng.standard_normal(n - k), 900) * np.exp(-np.arange(n - k) / SR / 0.012) * 0.5
    s = (body * 0.8 + tick + bottom)
    return s * (0.22 if soft else 0.32)

def tclick():  # trackpad press + release
    n = int(0.08 * SR); t = np.arange(n) / SR
    a = bp(rng.standard_normal(n), 900, 4500) * np.exp(-t / 0.0025) * 0.5 + np.sin(2 * np.pi * 330 * t) * np.exp(-t / 0.008) * 0.25
    out = a.copy(); k = int(0.045 * SR); out[k:] += a[: n - k] * 0.35
    return out * 0.55

def tap():  # woody UI tap (replaces pop)
    n = int(0.12 * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * 784 * t) * np.exp(-t / 0.022) + 0.35 * np.sin(2 * np.pi * 2350 * t) * np.exp(-t / 0.006)
    return fir_lp(s, 3500) * 0.14

def confirm():  # mellow two-note mallet (replaces bell)
    out = np.zeros(int(0.7 * SR))
    for i, m in enumerate([76, 83]):  # E5 -> B5, gentle fifth
        n = int(0.6 * SR); t = np.arange(n) / SR; f = note(m)
        s = (np.sin(2 * np.pi * f * t) + 0.18 * np.sin(2 * np.pi * 3.0 * f * t) * np.exp(-t / 0.03)) * np.exp(-t / 0.16) * np.minimum(1, t / 0.002)
        k = int(i * 0.075 * SR); out[k:k + n] += fir_lp(s, 4000)[: len(out) - k] * (0.12 if i == 0 else 0.1)
    return out

def send():
    n = int(0.28 * SR); t = np.arange(n) / SR
    s = np.zeros(n); tp = tap(); s[:len(tp)] += tp * 0.8
    lo = fir_lp(np.sin(2 * np.pi * 523.25 * t) * np.exp(-t / 0.03), 2500) * 0.05; s += lo
    return s

def row():
    n = int(0.2 * SR); t = np.arange(n) / SR
    return fir_lp(np.sin(2 * np.pi * 659 * t) * np.exp(-t / 0.035) + 0.3 * np.sin(2 * np.pi * 988 * t) * np.exp(-t / 0.02), 3000) * 0.08

def whoosh():
    n = int(0.8 * SR); t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 200, 1400) * np.sin(np.pi * t / t[-1]) ** 3 * 0.045

def slide():
    n = int(0.3 * SR); t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 400, 2500) * np.sin(np.pi * t / t[-1]) ** 2 * 0.03

def shimmer():
    out = np.zeros(int(1.4 * SR))
    for i, m in enumerate([72, 76, 79, 84]):
        p = felt_piano(note(m), 0.5, 0.45); k = int(i * 0.08 * SR); out[k:k + len(p)] += p[: len(out) - k] * 1.4
    return out

def tick():
    n = int(0.06 * SR); t = np.arange(n) / SR
    return fir_lp(np.sin(2 * np.pi * 1100 * t) * np.exp(-t / 0.01), 3000) * 0.06

SFX = {'click': (tclick, 1.0), 'key': (lambda: np.zeros(10), 0), 'key2': (lambda: np.zeros(10), 0), 'pop': (tap, 1.0), 'tick': (tick, 1.0),
       'send': (send, 1.0), 'ding': (confirm, 1.0), 'row': (row, 1.0), 'whoosh': (lambda: np.zeros(10), 0), 'shimmer': (shimmer, 1.0),
       'slide': (lambda: np.zeros(10), 0), 'end': (lambda: np.zeros(10), 0)}

def build(name, out):
    ev = json.load(open('events.json'))[os.path.basename(name)]; total = ev['total']
    m = music(total)
    fx = np.zeros_like(m)
    for t, kind in ev['events']:
        fn, g = SFX[kind]
        add(fx, fn(), t, g * rng.uniform(.85, 1.0), rng.uniform(-.2, .2) if kind.startswith('key') else 0)
    fx = apply_reverb(fx, 0.12, 0.6, 5000)
    m = m / (np.abs(m).max() + 1e-9) * 0.5
    env = np.abs(fx).mean(axis=1); w = int(0.12 * SR); env = np.convolve(env, np.ones(w) / w, 'same')
    duck = 1 - np.clip(env * 5, 0, 0.3)
    mix = (m * duck[:, None] + fx * 1.6)[: int(total * SR)]
    # master: rumble cut, gentle glue compression, soft saturation, subtle air
    for c in range(2): mix[:, c] = fir_hp(mix[:, c], 35)
    lvl = np.sqrt(np.convolve((mix ** 2).mean(axis=1), np.ones(int(0.05 * SR)) / (0.05 * SR), 'same')) + 1e-6
    thr = np.percentile(lvl, 70); gr = np.where(lvl > thr, (thr / lvl) ** (1 - 1 / 2.0), 1.0)
    gr = np.convolve(gr, np.ones(int(0.03 * SR)) / (0.03 * SR), 'same'); mix *= gr[:, None]
    mix = mix / np.abs(mix).max() * 1.2; mix = np.tanh(mix) / np.tanh(1.2)
    side = (mix[:, 0] - mix[:, 1]) / 2; mid = (mix[:, 0] + mix[:, 1]) / 2; side *= 1.15
    mix = np.stack([mid + side, mid - side], 1)
    t = np.arange(len(mix)) / SR; mix *= np.clip((total - t) / 0.25, 0, 1)[:, None]
    mix = mix / np.abs(mix).max() * 0.9
    with wave.open(out, 'wb') as wv:
        wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((mix * 32767).astype('<i2').tobytes())
    print(out, round(total, 2))

if __name__ == '__main__':
    # Usage: python3 soundtrack.py scene.html out.wav  (reads events.json from export_events.py)
    import sys
    build(sys.argv[1], sys.argv[2])
