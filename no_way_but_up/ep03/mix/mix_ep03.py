#!/usr/bin/env python3
"""NWBU EP03 mix: voice + ambience + SFX + music -> mix wav + 3 stems (voice/sfx/music flac) + placement table + report.
Run from no_way_but_up/:  python3 ep03/mix/mix_ep03.py [--config ep03/mix/mix_config_ep03.json] [--force]
Logic kept from ep01/mix/mix_ep01.py (head trim, 40 ms HIT tail fade, BED loop + 0.15 fades, peak ceiling),
extended with per-event LUFS targets + peak caps, voice FX, HOLD loops and hard silence gates.
Missing files are skipped and reported, never synthesised."""
import argparse, json, os, re, subprocess, sys
import numpy as np

SR = 48000


def run(cmd, inp=None):
    return subprocess.run(cmd, input=inp, capture_output=True, check=True)


def decode(path, af=None):
    cmd = ["ffmpeg", "-v", "error", "-i", path] + (["-af", af] if af else []) + ["-f", "f32le", "-ac", "2", "-ar", str(SR), "-"]
    return np.frombuffer(run(cmd).stdout, dtype=np.float32).reshape(-1, 2).copy()


def lufs(x):
    if len(x) < int(0.4 * SR):
        x = np.vstack([x, np.zeros((int(0.4 * SR) - len(x), 2), np.float32)])
    p = subprocess.run(["ffmpeg", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                        "-af", "ebur128=peak=true", "-f", "null", "-"],
                       input=np.ascontiguousarray(x, dtype="<f4").tobytes(), capture_output=True)
    t = p.stderr.decode("utf8", "replace"); t = t[t.rfind("Summary:"):]
    mi = re.search(r"I:\s+(-?[\d.]+|-inf)\s+LUFS", t); mlra = re.search(r"LRA:\s+(-?[\d.]+)\s+LU", t)
    mp = re.search(r"Peak:\s+(-?[\d.]+|-inf)\s+dBFS", t)
    f = lambda m: None if (not m or m.group(1) == "-inf") else float(m.group(1))
    i = f(mi)
    if i is not None and i <= -69.9: i = None
    return i, f(mp)


def peak_db(x):
    m = float(np.max(np.abs(x))) if len(x) else 0.0
    return -999.0 if m <= 0 else 20 * np.log10(m)


def rms_db(x):
    return -999.0 if len(x) == 0 else float(20 * np.log10(np.sqrt(np.mean(x.astype(np.float64) ** 2)) + 1e-12))


def db(g): return 10 ** (g / 20.0)


def fade_curve(n, up):
    t = np.linspace(0, 1, n, dtype=np.float32) if n > 1 else np.ones(n, np.float32)
    return np.sin(t * np.pi / 2) if up else np.cos(t * np.pi / 2)


def apply_fades(x, fin, fout):
    x = x.copy(); fin = min(int(fin * SR), len(x)); fout = min(int(fout * SR), len(x))
    if fin > 0: x[:fin] *= fade_curve(fin, True)[:, None]
    if fout > 0: x[len(x) - fout:] *= fade_curve(fout, False)[:, None]
    return x


def place(buf, x, t):
    i = int(round(t * SR)); a = max(0, -i); b = min(len(x), len(buf) - i)
    if b > a: buf[i + a:i + b] += x[a:b]


def loop_to(x, n, seam=0.05):
    if len(x) >= n: return x[:n].copy()
    s = min(int(seam * SR), len(x) // 4); out = x.copy()
    while len(out) < n:
        a = out[-s:] * fade_curve(s, False)[:, None]; b = x[:s] * fade_curve(s, True)[:, None]
        out = np.vstack([out[:-s], a + b, x[s:]])
    return out[:n]


def trim_head(x, thr):
    amp = np.max(np.abs(x), axis=1); hit = np.nonzero(amp > db(thr))[0]
    lead = int(hit[0]) if len(hit) else len(x)
    return x[lead:], lead / SR


def max_short_term(x, win=3.0, step=0.5):
    best = None; w = int(win * SR)
    for i in range(0, max(1, len(x) - w + 1), int(step * SR)):
        l, _ = lufs(x[i:i + w])
        if l is not None and (best is None or l > best): best = l
    return best


def gain_for(clip, ev, defaults, kind):
    """-> gain_db, info.  target_lufs (clip integrated) or gain_db; capped by peak cap and max boost."""
    info = {}
    li, pk = lufs(clip); info["clip_lufs_raw"] = li; info["clip_peak_raw"] = None if pk is None else round(pk, 2)
    if ev.get("gain_db") is not None:
        g = ev["gain_db"]
    else:
        tgt = ev.get("target_lufs", defaults["sfx_default_lufs"])
        g = (tgt - li) if li is not None else 0.0
        if ev.get("max_st_lufs") is not None:
            st = max_short_term(clip)
            if st is not None: g = min(g, ev["max_st_lufs"] - st); info["raw_max_short_term_lufs"] = round(st, 1)
    cap = ev.get("peak_cap", defaults["bed_peak_cap"] if kind in ("BED", "HOLD") else defaults["sfx_peak_cap"])
    if pk is not None and g + pk > cap:
        info["limited_by"] = "peak_cap %.1f dBFS" % cap; g = cap - pk
    if g > defaults["max_boost_db"]:
        info["limited_by"] = "max_boost %.0f dB (needs %.1f)" % (defaults["max_boost_db"], g); g = defaults["max_boost_db"]
    return round(g, 2), info


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", default="ep03/mix/mix_config_ep03.json")
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    C = json.load(open(a.config)); D = C["defaults"]
    total = C["total_s"]; N = int(round(total * SR))
    adir = C["audio_dir"]; out = C["out_dir"]; slug = C["slug"]
    os.makedirs(out, exist_ok=True)
    outs = {"wav": f"{out}/{slug}.wav", "voice": f"{out}/{slug}_stem_voice.flac", "sfx": f"{out}/{slug}_stem_sfx.flac", "music": f"{out}/{slug}_stem_music.flac"}
    if not a.force and any(os.path.exists(p) for p in outs.values()): sys.exit("output exists; pass --force")
    table = []; missing = []

    # ---------------- voice ----------------
    voice_buf = np.zeros((N, 2), np.float32); voice_events = []
    for v in C["voice"]:
        path = os.path.join(adir, v["id"] + ".mp3")
        if not os.path.exists(path): missing.append(v["id"]); continue
        fx = v.get("fx"); raw = decode(path, ("apad=pad_dur=%.2f," % v.get("tail_pad_s", 0.0) + fx) if fx else None)
        raw, lead = trim_head(raw, D["trim_head_dbfs"])
        li, pk = lufs(raw)
        g = v["target_lufs"] - li; info = {}
        if pk is not None and g + pk > D["voice_peak_cap"]:
            info["limited_by"] = "peak_cap %.1f" % D["voice_peak_cap"]; g = D["voice_peak_cap"] - pk
        clip = apply_fades(raw * db(g), 0.0, 0.03)
        place(voice_buf, clip, v["t"])
        lo, po = lufs(clip)
        # internal gaps > 0.1 s (10 ms frames, -45 dBFS)
        fr = int(0.01 * SR); nfr = len(clip) // fr
        env = np.array([rms_db(clip[i * fr:(i + 1) * fr]) for i in range(nfr)]); quiet = env < -45
        gaps = []; i = 0
        while i < nfr:
            if quiet[i]:
                j = i
                while j < nfr and quiet[j]: j += 1
                if (j - i) * 0.01 >= 0.1 and i > 0 and j < nfr: gaps.append([round(i * 0.01, 2), round((j - i) * 0.01, 2)])
                i = j
            else: i += 1
        row = {"id": v["id"], "t_target": v["t"], "lead_trimmed_s": round(lead, 3), "fx": fx, "gain_db": round(g, 2),
               "lufs_after": lo, "peak_after_dbfs": None if po is None else round(po, 2), "clip_s": round(len(clip) / SR, 3),
               "internal_gaps_s [start,len]": gaps, **info}
        voice_events.append(row)

    # ---------------- sfx + ambience ----------------
    sfx_buf = np.zeros((N, 2), np.float32); exc_buf = np.zeros((N, 2), np.float32)
    for e in C["sfx"]:
        path = os.path.join(adir, e["file"] + ".mp3")
        row = {"id": e["id"], "file": e["file"], "type": e["type"], "t": e["t"], "end": e.get("end"), "note": e.get("note", "")}
        if not os.path.exists(path):
            row["status"] = "skipped_missing_file"; missing.append(e["file"]); table.append(row); continue
        raw = decode(path)
        thr = e.get("trim_dbfs", D["trim_head_dbfs"])
        raw, lead = trim_head(raw, thr); row["lead_trimmed_s"] = round(lead, 3)
        if e.get("src_from") is not None or e.get("src_len") is not None:
            s0 = int(e.get("src_from", 0) * SR); raw = raw[s0:s0 + int(e["src_len"] * SR)] if e.get("src_len") else raw[s0:]
        if e.get("src_tail") is not None:  # use only the last N seconds of the file
            raw = raw[-int(e["src_tail"] * SR):]
        kind = e["type"]; t0 = e["t"]; t1 = e.get("end")
        if kind == "BED":
            n = int(round((t1 - t0) * SR)); row["looped"] = len(raw) < n
            clip = apply_fades(loop_to(raw, n, e.get("seam", 0.5)), e.get("fade_in", 0.15), e.get("fade_out", 0.15))
        elif kind == "HOLD":  # play once, then loop the last hold_s seconds until end
            n = int(round((t1 - t0) * SR))
            if len(raw) >= n: clip = raw[:n]
            else:
                tail = raw[-int(e.get("hold_s", 2.0) * SR):]
                clip = np.vstack([raw[:-len(tail)], loop_to(tail, n - (len(raw) - len(tail)), 0.3)])
            row["held_from_s"] = round(len(raw) / SR, 2)
            clip = apply_fades(clip, e.get("fade_in", 0.15), e.get("fade_out", 0.15))
        else:  # HIT
            clip = raw
            if t1 is not None:
                nwin = int(round((t1 - t0) * SR))
                if len(clip) > nwin: clip = clip[:nwin]; row["cut_to_window"] = True
                row["shorter_than_window_s"] = round(max(0, nwin - len(clip)) / SR, 3)
            if e.get("align_end"):  # place so the clip ENDS at `end`
                t0 = t1 - len(clip) / SR; row["t_placed"] = round(t0, 3)
            tl = clip[-int(0.04 * SR):]; ends_loud = rms_db(tl) > D["trim_head_dbfs"]
            fo = e.get("fade_out", D["hit_tail_fade_s"] if (ends_loud or row.get("cut_to_window")) else 0.0)
            clip = apply_fades(clip, e.get("fade_in", 0.0), fo)
            if fo: row["tail_fade_s"] = fo
        g, info = gain_for(clip, e, D, kind)
        row.update(info); row["gain_db"] = g; row["status"] = "placed"; row["clip_s"] = round(len(clip) / SR, 3)
        place(exc_buf if e.get("silence_exception") else sfx_buf, clip * db(g), t0)
        table.append(row)

    # ---------------- music ----------------
    music_buf = np.zeros((N, 2), np.float32); music_rows = []
    for m in C["music"]:
        path = os.path.join(C["music_dir"], m["file"]); raw = decode(path)
        t0 = m["t"]; t1 = m["end"]; n = int(round((t1 - t0) * SR))
        seg = raw[:n] if len(raw) >= n else loop_to(raw, n, 0.3)
        seg = apply_fades(seg, m["fade_in"], m["fade_out"])
        tt = t0 + np.arange(len(seg)) / SR
        for (d0, d1, dd) in m.get("duck", []):  # dB dip with 0.15 s ramps
            env = np.interp(tt, [d0 - 0.15, d0, d1, d1 + 0.15], [1.0, db(dd), db(dd), 1.0]).astype(np.float32)
            seg = seg * env[:, None]
        li, pk = lufs(seg if not m.get("duck") else apply_fades(raw[:n] if len(raw) >= n else loop_to(raw, n, 0.3), m["fade_in"], m["fade_out"]))
        tgt = D["voice_ref_lufs"] - m["below_voice_db"]; g = tgt - li
        place(music_buf, seg * db(g), t0)
        music_rows.append({"id": m["id"], "file": m["file"], "placed": [t0, t1], "file_len_s": round(len(raw) / SR, 2), "looped": len(raw) < n,
                           "target_lufs": round(tgt, 1), "gain_db": round(g, 2), "fade_in": m["fade_in"], "fade_out": m["fade_out"], "duck": m.get("duck", [])})

    # ---------------- silence gates ----------------
    gate_report = []
    for s0, s1 in C["silences"]:
        i0 = int(round(s0 * SR)); i1 = int(round(s1 * SR))
        pre = {k: round(rms_db(b[i0:i1]), 1) for k, b in (("voice", voice_buf), ("sfx", sfx_buf), ("music", music_buf))}
        for b in (voice_buf, sfx_buf, music_buf): b[i0:i1] = 0
        gate_report.append({"window": [s0, s1], "rms_before_gate_dbfs": pre})
    sfx_buf += exc_buf  # exception events (S02 cup) are added after the gate

    # ---------------- sum, ceiling ----------------
    mix = voice_buf + sfx_buf + music_buf
    pk = peak_db(mix); ceil = C["peak_ceiling_dbfs"] - C["encode_margin_db"]; trim_db = min(0.0, ceil - pk); k = db(trim_db)
    for b in (voice_buf, sfx_buf, music_buf, mix): b *= k

    def enc(x, path, extra):
        run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-"] + extra + [path],
            np.ascontiguousarray(x, dtype="<f4").tobytes())
    enc(mix, outs["wav"], ["-c:a", "pcm_s16le"])
    for key, buf in (("voice", voice_buf), ("sfx", sfx_buf), ("music", music_buf)):
        enc(buf, outs[key], ["-c:a", "flac", "-sample_fmt", "s16"])
    dw = decode(outs["wav"])

    R = {"config": a.config, "total_s": total, "mix_trim_db_for_peak": round(trim_db, 2), "pre_trim_peak_dbfs": round(pk, 2), "files": outs}
    R["stems"] = {}
    for key, buf in (("voice", voice_buf), ("sfx_incl_ambience", sfx_buf), ("music", music_buf), ("mix_wav", dw)):
        li, tp = lufs(buf); R["stems"][key] = {"lufs_i": li, "sample_peak_dbfs": round(peak_db(buf), 2)}
    # cue table: onset of each voice file in the written voice stem vs target
    R["voice_cues"] = []
    for r in voice_events:
        i0 = int(max(0, r["t_target"] - 0.3) * SR); w = np.max(np.abs(voice_buf[i0:i0 + int(0.8 * SR)]), axis=1)
        h = np.nonzero(w > db(D["trim_head_dbfs"] + trim_db))[0]
        on = (i0 + int(h[0])) / SR if len(h) else None
        R["voice_cues"].append({"id": r["id"], "target": r["t_target"], "onset_in_mix": None if on is None else round(on, 3),
                                "delta_s": None if on is None else round(on - r["t_target"], 3)})
    R["silence_windows"] = []
    for s0, s1 in C["silences"]:
        i0 = int(round(s0 * SR)); i1 = int(round(s1 * SR)); sl = {"window": [s0, s1], "gate": gate_report[len(R["silence_windows"])]}
        sl["rms_mix_wav_dbfs"] = round(rms_db(dw[i0:i1]), 1)
        for key, buf in (("voice", voice_buf), ("sfx", sfx_buf), ("music", music_buf)): sl["rms_" + key + "_dbfs"] = round(rms_db(buf[i0:i1]), 1)
        # excluding the exception event region
        R["silence_windows"].append(sl)
    R["voice_events"] = voice_events; R["music"] = music_rows
    R["missing_files"] = missing
    R["sfx_limited"] = [[r["id"], r["limited_by"]] for r in table if r.get("limited_by")]
    R["sfx_unused_files"] = sorted(set(f[:-4] for f in os.listdir(adir) if f.endswith(".mp3")) - set(r["file"] for r in table) - set(v["id"] for v in C["voice"]))
    json.dump(R, open(f"{out}/{slug}_report.json", "w"), ensure_ascii=False, indent=1)
    json.dump({"voice": voice_events, "sfx": table, "music": music_rows}, open(f"{out}/placement.json", "w"), ensure_ascii=False, indent=1)
    with open(f"{out}/placement.md", "w") as f:
        f.write("# EP03 placement (generated by mix_ep03.py)\n\n## เสียงพากย์\n| ไฟล์ | วาง (วิ) | gain dB | LUFS หลัง | peak | fx |\n|---|---|---|---|---|---|\n")
        for r in voice_events: f.write(f"| {r['id']} | {r['t_target']} | {r['gain_db']} | {r['lufs_after']:.1f} | {r['peak_after_dbfs']} | {r['fx'] or '—'} |\n")
        f.write("\n## SFX / ambience\n| id | ไฟล์ | ชนิด | เริ่ม–จบ (วิ) | gain dB | สถานะ/หมายเหตุ |\n|---|---|---|---|---|---|\n")
        for r in table:
            end = f"–{r['end']}" if r.get("end") else ""
            f.write(f"| {r['id']} | {r['file']} | {r['type']} | {r.get('t_placed', r['t'])}{end} | {r.get('gain_db','—')} | {r['status']} {r.get('limited_by','')} {r['note']} |\n")
        f.write("\n## ดนตรี\n| id | ไฟล์ | วาง | target LUFS | gain | fade in/out | duck |\n|---|---|---|---|---|---|---|\n")
        for m in music_rows: f.write(f"| {m['id']} | {m['file']} | {m['placed']} | {m['target_lufs']} | {m['gain_db']} | {m['fade_in']}/{m['fade_out']} | {m['duck']} |\n")
    print(json.dumps({k: R[k] for k in ("mix_trim_db_for_peak", "stems", "silence_windows", "voice_cues", "missing_files", "sfx_limited", "sfx_unused_files")}, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
