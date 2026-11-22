#!/usr/bin/env python3
"""TEMPLATE: procedural SFX synthesis (numpy -> wav -> ffmpeg libopus, 48 kHz stereo, no downloads, nothing explicit).
Origin: ep10/build/synth_tail_sfx.py + synth_tree_sfx.py (helpers svf_bp / write are copied unchanged; the recipes below are EP10's whoosh / whack / snap).
Usage: python3 template/scripts/synth_sfx.py <out_dir>        (needs numpy, ffmpeg with libopus)
VARIABLES TO CHANGE per story: OUT_DIR (argv), SEED per sound, file names, durations in each recipe, and WHEN the sound plays (that lives in the placement table, not here).
STRANDED-BOUND: only the recipe *names/comments* (tail whoosh = the creature's tail, tree snap = the tree in scene 8). The DSP is generic: copy a recipe, rename, change durations / centre frequencies.
House rules for a new sound: peak normalised to 0.92; near-mono (R = 0.985 L); fade to 0 before the end; onset <= 5 ms so the first audible sample can be placed to +-50 ms
(the engine skips lead silence using a -40 dB threshold, so do not put a long silent head on a file).
"""
import numpy as np, subprocess, wave, tempfile, os, sys
from pathlib import Path
SR = 48000
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('sfx_out'); OUT.mkdir(parents=True, exist_ok=True)

def svf_bp(x, fc, q):   # state-variable band-pass with a time-varying centre frequency (fc, q = arrays, one value per sample)
    y = np.zeros_like(x); lp = bp = 0.0
    for i in range(len(x)):
        f = 2 * np.sin(np.pi * fc[i] / SR); hp = x[i] - lp - bp / q[i]; bp += f * hp; lp += f * bp; y[i] = bp
    return y

def write(name, mono, st_off=.985):
    mono = mono / np.max(np.abs(mono)) * .92; st = np.stack([mono, mono * st_off], 1)
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f: w = f.name
    with wave.open(w, 'wb') as o: o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((st * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', w, '-c:a', 'libopus', '-b:a', '96k', str(OUT / (name + '.opus'))], check=True); os.unlink(w)

# ---- recipe 1: whoosh (swept band-pass noise, swelling, cut at the end so the swell lands exactly on the hit it leads into)
def whoosh(name='SFX_whoosh_1', dur=.17, f0=350, f1=3200, q=2.2, seed=1):
    rng = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR; u = t / dur; fc = f0 * (f1 / f0) ** u
    x = svf_bp(rng.standard_normal(n), fc, np.full(n, q)); env = (.05 + .95 * u ** 1.3) * np.minimum(1, (1 - u) * 40) * np.minimum(1, t / .004)
    write(name, x * env)

# ---- recipe 2: dull heavy impact (click + falling low thump + short noise burst)
def impact(name='SFX_impact_1', dur=.35, seed=2):
    rng = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    click = svf_bp(rng.standard_normal(n), np.full(n, 2000.0), np.full(n, .9)) * np.exp(-t / .006)
    ph = 2 * np.pi * np.cumsum(55 + 35 * np.exp(-t / .05)) / SR; thump = np.sin(ph) * np.exp(-t / .11) * np.minimum(1, t / .002)
    burst = svf_bp(rng.standard_normal(n), 700 + 900 * np.exp(-t / .05), np.full(n, .7)) * np.exp(-t / .045)
    x = click / np.max(np.abs(click)) + 1.3 * thump + .55 * burst / np.max(np.abs(burst))
    write(name, np.tanh(1.6 * x) * np.minimum(1, (dur - t) / .05))

# ---- recipe 3: slow wood / stone groan (irregular pulse train through two body resonances)
def groan(name='SFX_groan_1', dur=1.5, f_lo=22, f_hi=48, res=(420.0, 980.0), seed=3):
    rng = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR; pulses = np.zeros(n); tt = .0
    while tt < dur:
        pulses[int(tt * SR)] = rng.uniform(.6, 1.0); f = f_lo + (f_hi - f_lo) * (tt / dur) ** .8 + 6 * np.sin(tt * 5.1); tt += (1 / f) * rng.uniform(.85, 1.15)
    body = svf_bp(pulses, np.full(n, res[0]) * (1 + .06 * np.sin(t * 2.3)), np.full(n, 9.0)) + .7 * svf_bp(pulses, np.full(n, res[1]) * (1 + .05 * np.sin(t * 3.1 + 1)), np.full(n, 12.0))
    body += .08 * svf_bp(rng.standard_normal(n), np.full(n, 700.0), np.full(n, 2.0))
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** .7 * (.75 + .25 * np.sin(t * 7.3)) * np.minimum(1, t / .02) * np.clip((dur - t) / .08, 0, 1)
    write(name, body * env)

if __name__ == '__main__':
    whoosh(); impact(); groan()
    print('wrote', sorted(p.name for p in OUT.glob('*.opus')))
