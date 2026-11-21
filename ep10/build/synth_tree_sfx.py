#!/usr/bin/env python3
"""Stage 8e: synthesise SFX_tree_snap_1 / SFX_tree_creak_1 (numpy -> wav -> ffmpeg libopus, 48 kHz stereo) into ep10/audio/sfx/. No downloads.
snap  (0.30 s, plays @210.30): a dry wood crack = a dense cluster of short broadband clicks (splinters, 0-45 ms) + one sharp crack transient + a short hollow knock (~170 Hz body) + a 2-5 kHz splinter hiss, all gone by 0.30 s
      (ends at 210.60, before tree_hit 210.68; its first 45 ms are mostly above 1.5 kHz while the tail whack under it is a low thump).
creak (1.50 s, plays 210.50-212.00): slow stick-slip wood groan = an irregular pulse train (22 -> 48 Hz, jittered) through two body resonances (420 / 980 Hz), swelling in and fading out; soft."""
import numpy as np, subprocess, wave, tempfile, os
from pathlib import Path
SR = 48000; OUT = Path(__file__).resolve().parent.parent / 'audio/sfx'; rng = np.random.default_rng(2008)
def svf_bp(x, fc, q):
    y = np.zeros_like(x); lp = bp = 0.0
    for i in range(len(x)):
        f = 2 * np.sin(np.pi * fc[i] / SR); hp = x[i] - lp - bp / q[i]; bp += f * hp; lp += f * bp; y[i] = bp
    return y
def write(name, mono, st_off=.985):
    mono = mono / np.max(np.abs(mono)) * .92; st = np.stack([mono, mono * st_off], 1)
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f: w = f.name
    with wave.open(w, 'wb') as o: o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((st * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', w, '-c:a', 'libopus', '-b:a', '96k', str(OUT / (name + '.opus'))], check=True); os.unlink(w)
# ---- snap
n = int(.30 * SR); t = np.arange(n) / SR; x = np.zeros(n)
for k in range(26):   # splinter clicks: clustered at the start, thinning out
    t0 = .045 * (k / 26) ** 1.6 + rng.uniform(0, .004); i0 = int(t0 * SR); L = int(SR * rng.uniform(.0015, .004)); a = rng.uniform(.35, 1) * (1 - .6 * k / 26)
    seg = rng.standard_normal(L) * np.exp(-np.arange(L) / (L / 4)); x[i0:i0 + L] += a * seg[:max(0, min(L, n - i0))]
x = svf_bp(x, np.full(n, 2600.0), np.full(n, .8)) * 1.4 + x * .4
crack = np.zeros(n); crack[int(.012 * SR):int(.012 * SR) + 240] = rng.standard_normal(240) * np.exp(-np.arange(240) / 60); x += 2.2 * crack
ph = 2 * np.pi * np.cumsum(170 + 60 * np.exp(-t / .03)) / SR; knock = np.sin(ph) * np.exp(-np.maximum(0, t - .012) / .06) * (t > .012)
hiss = svf_bp(rng.standard_normal(n), np.full(n, 3800.0), np.full(n, 1.2)) * np.exp(-t / .07)
x = x + .55 * knock / np.max(np.abs(knock)) * np.max(np.abs(x)) + .35 * hiss / np.max(np.abs(hiss)) * np.max(np.abs(x))
x *= np.minimum(1, t / .0005) * np.clip((.30 - t) / .06, 0, 1)
write('SFX_tree_snap_1', np.tanh(1.3 * x / np.max(np.abs(x))))
# ---- creak
n = int(1.5 * SR); t = np.arange(n) / SR; pulses = np.zeros(n); tt = .0
while tt < 1.5:
    i = int(tt * SR); pulses[i] = rng.uniform(.6, 1.0); f = 22 + 26 * (tt / 1.5) ** .8 + 6 * np.sin(tt * 5.1); tt += (1 / f) * rng.uniform(.85, 1.15)
body = svf_bp(pulses, np.full(n, 420.0) * (1 + .06 * np.sin(t * 2.3)), np.full(n, 9.0)) + .7 * svf_bp(pulses, np.full(n, 980.0) * (1 + .05 * np.sin(t * 3.1 + 1)), np.full(n, 12.0))
body += .08 * svf_bp(rng.standard_normal(n), np.full(n, 700.0), np.full(n, 2.0))
env = np.sin(np.pi * np.clip(t / 1.5, 0, 1)) ** .7 * (.75 + .25 * np.sin(t * 7.3)) * np.minimum(1, t / .02) * np.clip((1.5 - t) / .08, 0, 1)
write('SFX_tree_creak_1', body * env)
