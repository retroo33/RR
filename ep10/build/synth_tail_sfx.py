#!/usr/bin/env python3
"""Synthesise SFX_tail_whoosh_1 / SFX_tail_whack_1 (numpy -> wav -> ffmpeg libopus, 48 kHz stereo) into ep10/audio/sfx/. No downloads, nothing explicit: wind-whip noise + a dull heavy impact (click + low thump + short noise burst)."""
import numpy as np, subprocess, wave, tempfile, os
from pathlib import Path
SR = 48000; OUT = Path(__file__).resolve().parent.parent / 'audio/sfx'; rng = np.random.default_rng(1008)
def svf_bp(x, fc, q):   # state-variable band-pass with a time-varying centre frequency
    y = np.zeros_like(x); lp = bp = 0.0
    for i in range(len(x)):
        f = 2 * np.sin(np.pi * fc[i] / SR); hp = x[i] - lp - bp / q[i]; bp += f * hp; lp += f * bp; y[i] = bp
    return y
def write(name, mono):
    mono = mono / np.max(np.abs(mono)) * .92; st = np.stack([mono, mono * .985], 1)   # near-mono (tiny level offset only)
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f: w = f.name
    with wave.open(w, 'wb') as o: o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((st * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', w, '-c:a', 'libopus', '-b:a', '96k', str(OUT / (name + '.opus'))], check=True); os.unlink(w)
# whoosh: 0.17 s (starts @210.08, ends exactly at the swat @210.25): band-pass noise sweeping 350 Hz -> 3.2 kHz, swelling and cut at the end
n = int(.17 * SR); t = np.arange(n) / SR; u = t / .17; fc = 350 * (3200 / 350) ** u; q = np.full(n, 2.2)
x = svf_bp(rng.standard_normal(n), fc, q); env = (.05 + .95 * u ** 1.3) * np.minimum(1, (1 - u) * 40); env *= np.minimum(1, t / .004)
write('SFX_tail_whoosh_1', x * env)
# whack: 0.35 s: sharp short transient (1-3 kHz, ~6 ms) + low thump (sine 90 -> 55 Hz falling fast) + a short band-limited noise burst, all fading to 0 by 0.35 s
n = int(.35 * SR); t = np.arange(n) / SR
click = svf_bp(rng.standard_normal(n), np.full(n, 2000.0), np.full(n, .9)) * np.exp(-t / .006)
ph = 2 * np.pi * np.cumsum(55 + 35 * np.exp(-t / .05)) / SR; thump = np.sin(ph) * np.exp(-t / .11) * np.minimum(1, t / .002)
burst = svf_bp(rng.standard_normal(n), 700 + 900 * np.exp(-t / .05), np.full(n, .7)) * np.exp(-t / .045)
x = 1.0 * click / np.max(np.abs(click)) + 1.3 * thump + .55 * burst / np.max(np.abs(burst)); x = np.tanh(1.6 * x) * np.minimum(1, (.35 - t) / .05)
write('SFX_tail_whack_1', x)
