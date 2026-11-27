#!/usr/bin/env python3
"""NWBU EP01 mix: voice + music + SFX -> mix (wav+mp3) + stems (flac) + placement table + report.
Run from no_way_but_up/:  python3 ep01/mix/mix_ep01.py [--config ep01/mix/mix_config_ep01.json] [--calibrate] [--force]
--calibrate : print suggested music gain_db (target = voice_ref - music_target_below_voice_db) and exit.
Does not touch episode_config.json / build_audio.py. Missing SFX files are skipped (never synthesised)."""
import argparse, json, os, re, subprocess, sys
import numpy as np

SR = 44100


def run(cmd, inp=None):
    return subprocess.run(cmd, input=inp, capture_output=True, check=True)


def decode(path):
    """-> float32 (n,2) at 44.1 kHz"""
    r = run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"])
    return np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, 2).copy()


def lufs(x):
    if len(x) < int(0.4 * SR):
        x = np.vstack([x, np.zeros((int(0.4 * SR) - len(x), 2), np.float32)])
    p = subprocess.run(["ffmpeg", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                        "-af", "ebur128=peak=true", "-f", "null", "-"],
                       input=np.ascontiguousarray(x, dtype="<f4").tobytes(), capture_output=True)
    t = p.stderr.decode("utf8", "replace")
    t = t[t.rfind("Summary:"):]
    mi = re.search(r"I:\s+(-?[\d.]+|-inf)\s+LUFS", t)
    mp = re.search(r"Peak:\s+(-?[\d.]+|-inf)\s+dBFS", t)
    f = lambda m: None if (not m or m.group(1) == "-inf") else float(m.group(1))
    i = f(mi)
    if i is not None and i <= -69.9:
        i = None  # gate floor = nothing above -70
    return i, f(mp)


def peak_db(x):
    m = float(np.max(np.abs(x))) if len(x) else 0.0
    return -999.0 if m <= 0 else 20 * np.log10(m)


def db(g):
    return 10 ** (g / 20.0)


def fade_curve(n, up):
    t = np.linspace(0, 1, n, dtype=np.float32) if n > 1 else np.ones(n, np.float32)
    return np.sin(t * np.pi / 2) if up else np.cos(t * np.pi / 2)


def apply_fades(x, fin, fout):
    x = x.copy()
    fin = min(int(fin * SR), len(x)); fout = min(int(fout * SR), len(x))
    if fin > 0: x[:fin] *= fade_curve(fin, True)[:, None]
    if fout > 0: x[len(x) - fout:] *= fade_curve(fout, False)[:, None]
    return x


def place(buf, x, t):
    i = int(round(t * SR))
    a = max(0, -i); b = min(len(x), len(buf) - i)
    if b > a: buf[i + a:i + b] += x[a:b]


def loop_to(x, n, seam=0.05):
    """loop x to n samples with equal-power seam crossfades (no ffmpeg loop filter needed)"""
    if len(x) >= n: return x[:n].copy()
    s = min(int(seam * SR), len(x) // 4)
    out = x.copy()
    while len(out) < n:
        a = out[-s:] * fade_curve(s, False)[:, None]
        b = x[:s] * fade_curve(s, True)[:, None]
        out = np.vstack([out[:-s], a + b, x[s:]])
    return out[:n]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", default="ep01/mix/mix_config_ep01.json")
    ap.add_argument("--calibrate", action="store_true")
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    C = json.load(open(a.config))
    total = C["total_s"]; N = int(round(total * SR))
    sc = {s["id"]: s for s in C["scenes"]}

    voice = decode(C["voice_file"])
    vdur = len(voice) / SR
    voice *= db(C["voice_gain_db"])
    v_i, v_p = lufs(voice)
    print(f"voice: {vdur:.3f}s LUFS-I {v_i} peak {v_p:.2f} (after voice_gain)")
    if abs(vdur - total) > 0.05:
        sys.exit(f"voice length {vdur:.3f} != total_s {total} — stop and report")
    voice_buf = np.zeros((N, 2), np.float32); voice_buf[:min(N, len(voice))] = voice[:N]

    # ---------- music ----------
    xf = C["music_crossfade_s"]; half = xf / 2
    pieces = []  # (id, t_in, array(before gain), info)
    for k, m in enumerate(C["music"]):
        s = sc[m["scene"]]; raw = decode(os.path.join(C["music_dir"], m["file"]))
        t_in = s["start"] - (half if s["start"] > 0 else 0.0)
        last = (s["start"] + s["dur"]) >= total - 1e-6
        t_out = total if last else s["start"] + s["dur"] + half
        fin = 0.05 if s["start"] == 0 else xf
        fout = 0.05 if last else xf
        cut = m.get("cut_at")
        if cut is not None:
            t_out = cut; fout = m.get("cut_fade_s", 0.075)
        n_need = int(round((t_out - t_in) * SR))
        seg = np.zeros((n_need, 2), np.float32); c = min(n_need, len(raw)); seg[:c] = raw[:c]
        # info about the trim
        info = {"file_len_s": round(len(raw) / SR, 3), "placed_from_s": round(t_in, 3), "placed_to_s": round(t_out, 3),
                "file_s_used": round(min(len(raw), n_need) / SR, 3),
                "trimmed_from_file_end_s": round(max(0.0, len(raw) - n_need) / SR, 3),
                "padded_silence_s": round(max(0, n_need - len(raw)) / SR, 3), "fade_in_s": fin, "fade_out_s": fout}
        if len(raw) > n_need:
            w = raw[max(0, n_need - int(0.1 * SR)):n_need]
            info["rms_dbfs_last100ms_before_cut_raw"] = round(float(20 * np.log10(np.sqrt(np.mean(w ** 2)) + 1e-12)), 1)
        seg = apply_fades(seg, fin, fout)
        pieces.append((m, t_in, seg, info))
    if a.calibrate:
        tgt = v_i - C["music_target_below_voice_db"]
        print(f"target music LUFS-I per piece = {tgt:.2f}")
        for m, t_in, seg, info in pieces:
            li, _ = lufs(seg)
            print(m["id"], "LUFS-I(raw,placed)", li, "-> gain_db", round(tgt - li, 1))
        return
    music_buf = np.zeros((N, 2), np.float32)
    for m, t_in, seg, info in pieces:
        place(music_buf, seg * db(m["gain_db"]), t_in)

    # ---------- SFX ----------
    sfx_buf = np.zeros((N, 2), np.float32)
    table = []; missing = []; no_time = []; sfx_event_levels = []
    sfx_target = v_i - C["sfx_target_below_voice_db"]
    for e in C["sfx"]:
        path = os.path.join(C["sfx_dir"], e["id"] + ".mp3")
        have = os.path.exists(path)
        if not have: missing.append(e["id"])
        raw = decode(path) if have else None
        file_info = None
        thr = C.get("sfx_trim_head_dbfs")  # v2: trim leading silence below this level (None = v1 behaviour)
        if have:
            file_info = {"file_len_s": round(len(raw) / SR, 3), "lead_silence_s": 0.0}
            if thr is not None:
                amp = np.max(np.abs(raw), axis=1); hit = np.nonzero(amp > db(thr))[0]
                lead = int(hit[0]) if len(hit) else len(raw)
                file_info["lead_silence_s"] = round(lead / SR, 3); raw = raw[lead:]
                file_info["active_len_s"] = round(len(raw) / SR, 3)
        for ev in e["events"]:
            row = {"sfx_id": e["id"], "type": e["type"], "t": ev["t"], "end": ev.get("end"),
                   "file": os.path.relpath(path, "ep01") if have else None, "gain_db": None, "time_source": ev["source"]}
            if file_info: row.update(file_info)
            if ev["t"] is None:
                row["status"] = "skipped_no_time_source"; no_time.append(e["id"]); table.append(row); continue
            if not have:
                row["status"] = "skipped_missing_file"; row["file"] = "ep01/audio/sfx/%s.mp3 (ไม่มี)" % e["id"]
                table.append(row); continue
            t0 = ev["t"]; t1 = ev.get("end")
            tail_fade = C.get("sfx_hit_fade_s", 0.02 if thr is None else 0.04)
            if e["type"] == "BED":
                n = int(round((t1 - t0) * SR)); row["bed_looped"] = len(raw) < n
                clip = apply_fades(loop_to(raw, n), 0.15, 0.15)
            else:
                clip = raw
                if t1 is not None:
                    nwin = int(round((t1 - t0) * SR))
                    row["shorter_than_window_s"] = round(max(0, nwin - len(clip)) / SR, 3)
                    if len(clip) > nwin: clip = clip[:nwin]; row["cut_to_window"] = True
                if thr is not None:
                    tl = clip[-int(0.04 * SR):]
                    ends_loud = 20 * np.log10(np.sqrt(np.mean(tl ** 2)) + 1e-12) > thr
                    row["ends_mid_sound"] = bool(ends_loud)
                    if ends_loud or row.get("cut_to_window"): clip = apply_fades(clip, 0.0, tail_fade); row["tail_fade_s"] = tail_fade
                elif t1 is not None and row.get("cut_to_window"): clip = apply_fades(clip, 0.0, 0.02)
            g = e["gain_db"]
            if g is None:
                li, _ = lufs(clip)
                g = round(sfx_target - li, 1) if li is not None else 0.0
            row["gain_db"] = g; row["status"] = "placed"; row["clip_s"] = round(len(clip) / SR, 3)
            place(sfx_buf, clip * db(g), t0)
            if thr is not None and e["type"] == "HIT":  # onset check on an un-gained scratch copy
                scr = np.zeros((N, 2), np.float32); place(scr, clip, t0)
                i0 = max(0, int((t0 - 0.05) * SR)); w = np.max(np.abs(scr[i0:i0 + int(0.3 * SR)]), axis=1)
                h = np.nonzero(w > db(thr))[0]
                row["onset_delta_ms"] = round((i0 + int(h[0]) - t0 * SR) / SR * 1000, 2) if len(h) else None
            table.append(row)
            sfx_event_levels.append((e["id"], t0, len(clip) / SR))

    # ---------- sum, peak, write ----------
    mix = voice_buf + music_buf + sfx_buf
    pk = peak_db(mix); ceil = C["peak_ceiling_dbfs"] - C["encode_margin_db"]
    trim_db = min(0.0, ceil - pk)
    k = db(trim_db)
    voice_buf *= k; music_buf *= k; sfx_buf *= k; mix *= k
    out = C["out_dir"]; os.makedirs(out, exist_ok=True)
    slug = C["slug"]
    outs = {"wav": f"{out}/{slug}.wav", "mp3": f"{out}/{slug}.mp3",
            "voice": f"{out}/{slug}_stem_voice.flac", "music": f"{out}/{slug}_stem_music.flac", "sfx": f"{out}/{slug}_stem_sfx.flac"}
    if not a.force and any(os.path.exists(p) for p in outs.values()):
        sys.exit("output exists; pass --force to overwrite")

    def enc(x, path, extra):
        run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-"] + extra + [path],
            np.ascontiguousarray(x, dtype="<f4").tobytes())
    enc(mix, outs["wav"], ["-c:a", "pcm_s16le"])
    enc(mix, outs["mp3"], ["-c:a", "libmp3lame", "-b:a", C["mp3_bitrate"]])
    for key, buf in (("voice", voice_buf), ("music", music_buf), ("sfx", sfx_buf)):
        enc(buf, outs[key], ["-c:a", "flac", "-sample_fmt", "s16"])

    # ---------- measurements (from the written files, decoded) ----------
    dm = decode(outs["mp3"]); dw = decode(outs["wav"])
    R = {"config": a.config, "total_s": total, "voice_ref_lufs_i": v_i, "mix_trim_db_for_peak": round(trim_db, 2),
         "pre_trim_mix_peak_dbfs": round(pk, 2), "files": outs}
    R["stems"] = {}
    for key, buf in (("voice", voice_buf), ("music", music_buf), ("sfx", sfx_buf), ("mix_wav", dw), ("mix_mp3_decoded", dm)):
        li, tp = lufs(buf); R["stems"][key] = {"lufs_i": li, "true_peak_dbtp": tp, "sample_peak_dbfs": round(peak_db(buf), 2)}
    R["mix_wav_sample_peak_dbfs"] = round(peak_db(dw), 2); R["mix_mp3_decoded_sample_peak_dbfs"] = round(peak_db(dm), 2)
    R["mix_peak_ceiling_ok"] = bool(peak_db(dw) <= C["peak_ceiling_dbfs"] and peak_db(dm) <= C["peak_ceiling_dbfs"])
    # per scene (window = scene start..start+dur, stems as written)
    R["per_scene"] = []
    for s in C["scenes"]:
        i0 = int(s["start"] * SR); i1 = int((s["start"] + s["dur"]) * SR)
        v, _ = lufs(voice_buf[i0:i1]); mu, _ = lufs(music_buf[i0:i1]); sf, _ = lufs(sfx_buf[i0:i1])
        R["per_scene"].append({"scene": s["id"], "voice_lufs": v, "music_lufs": mu, "sfx_lufs_scene_window": sf,
                               "voice_minus_music_db": None if v is None or mu is None else round(v - mu, 1),
                               "voice_minus_sfx_db": None if v is None or sf is None else round(v - sf, 1)})
    # per SFX event (400 ms+ window from onset on the sfx stem alone) vs voice ref
    R["sfx_events"] = []
    vref, _ = lufs(voice_buf)
    for sid, t0, dur in sfx_event_levels:
        i0 = int(t0 * SR); i1 = i0 + int(max(dur, 0.4) * SR)
        li, _ = lufs(sfx_buf[i0:i1])
        R["sfx_events"].append({"sfx_id": sid, "t": t0, "lufs": li, "below_voice_ref_db": None if li is None else round(vref - li, 1),
                                "meets_min_%gdb" % C["sfx_min_below_voice_db"]: None if li is None else bool(vref - li >= C["sfx_min_below_voice_db"])})
    cuts = [m["cut_at"] for m in C["music"] if m.get("cut_at") is not None]
    s10 = [ev["t"] for e in C["sfx"] if e["id"] == "SFX-10" for ev in e["events"]]
    R["sfx10_matches_m04_cut"] = bool(cuts and s10 and abs(cuts[0] - s10[0]) < 1e-9)
    R["sfx_head_silence_gt_0.2s"] = sorted({r["sfx_id"] + ":" + str(r["lead_silence_s"]) for r in table if r.get("lead_silence_s", 0) > 0.2})
    R["sfx_shorter_than_window"] = [[r["sfx_id"], r["t"], r["shorter_than_window_s"]] for r in table if r.get("shorter_than_window_s", 0) > 0]
    R["sfx_beds_looped"] = sorted({r["sfx_id"] for r in table if r.get("bed_looped")})
    R["sfx_hit_tail_faded"] = sorted({r["sfx_id"] for r in table if r.get("tail_fade_s")})
    R["sfx_max_abs_onset_delta_ms"] = max([abs(r["onset_delta_ms"]) for r in table if r.get("onset_delta_ms") is not None] or [None])
    R["music_pieces"] = [{"id": m["id"], "gain_db": m["gain_db"], **info} for m, _, _, info in pieces]
    R["sfx_missing_files"] = missing; R["sfx_skipped_no_time"] = sorted(set(no_time)); R["sfx_excluded"] = C["sfx_excluded"]
    # SFX over voice: info only
    R["sfx_overlap_check_note"] = "SFX-29 at 183.3 vs last cue end 183.02"
    json.dump(R, open(f"{out}/{slug}_report.json", "w"), ensure_ascii=False, indent=1)
    json.dump(table, open(f"{out}/{slug}_placement.json", "w"), ensure_ascii=False, indent=1)
    with open(f"{out}/{slug}_placement.md", "w") as f:
        f.write("# EP01 mix — ตารางวาง SFX / เพลง (สร้างจาก mix_ep01.py)\n\n| SFX id | เวลา (วิ) | ไฟล์ | gain (dB) | สถานะ | ที่มาของเวลา |\n|---|---|---|---|---|---|\n")
        for r in table:
            tt = "—" if r["t"] is None else (f"{r['t']:.2f}" + (f"–{r['end']:.2f}" if r["end"] else ""))
            f.write(f"| {r['sfx_id']} | {tt} | {r['file'] or '—'} | {r['gain_db'] if r['gain_db'] is not None else '—'} | {r['status']} | {r['time_source']} |\n")
        f.write("\n| เพลง | วางจาก–ถึง (วิ) | gain (dB) | หมายเหตุ |\n|---|---|---|---|\n")
        for m, _, _, info in pieces:
            f.write(f"| {m['id']} | {info['placed_from_s']}–{info['placed_to_s']} | {m['gain_db']} | {json.dumps(info, ensure_ascii=False)}" + (f" cut: {m['cut_source']}" if m.get('cut_at') else "") + " |\n")
    print(json.dumps({k: R[k] for k in ("voice_ref_lufs_i", "mix_trim_db_for_peak", "stems", "mix_peak_ceiling_ok", "sfx_missing_files")}, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
