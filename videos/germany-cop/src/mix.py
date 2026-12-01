"""ナレーションを並べ、字幕のタイミングとBGMを作る。

  python mix.py WAV_DIR
出力:
  build/audio.wav      ナレーション＋BGM（動画に入れる音声）
  timeline.js          シーン・文・字幕の時刻（animation.html が読む）
  ../subtitles.srt     字幕ファイル（動画の字幕と同じ文・同じ時刻）
"""
import json
import os
import re
import subprocess
import sys

import numpy as np
import pyopenjtalk
import soundfile as sf

from tts import tts_text

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 44100
LEAD = 1.2          # 動画の始まりから最初のナレーションまで
GAP_SENT = 0.55     # 同じシーンの文と文の間
GAP_SCENE = 1.6     # シーンが変わるときの間
SWITCH_AFTER = 0.6  # 前のシーンの最後の文が終わってから画面を切り替えるまで
SUMMARY_HOLD = 2.0  # まとめの文のあと、出典に切り替えるまで
SOURCES_DUR = 13.0  # 出典の画面
TAIL = 1.0          # 最後のフェードアウト


def trim(a, thr=0.012):
    e = np.abs(a) > thr * np.abs(a).max()
    i = int(np.argmax(e)); j = len(a) - int(np.argmax(e[::-1]))
    pad = int(0.03 * SR)
    return a[max(0, i - pad):min(len(a), j + pad)]


def pauses(a):
    """文の中の無音（読点の間）を探す: [(開始秒, 終了秒)]"""
    hop = int(0.01 * SR)
    n = len(a) // hop
    rms = np.sqrt(np.mean(a[:n * hop].reshape(n, hop) ** 2, axis=1))
    quiet = rms < 0.02 * rms.max()
    out, k = [], 0
    while k < n:
        if quiet[k]:
            j = k
            while j < n and quiet[j]:
                j += 1
            if (j - k) >= 8 and k > 5 and j < n - 5:
                out.append((k * 0.01, j * 0.01))
            k = j
        else:
            k += 1
    return out


def mora(t):
    return max(1, len(re.sub(r"[、。・,.?!]", "", pyopenjtalk.g2p(tts_text(t), kana=True))))


def bgm(n):
    """控えめなBGM（自作のシンセ音）: ゆっくりした和音のパッドと、ときどき鳴る柔らかい単音"""
    total = n / SR
    out = np.zeros(n)
    f = lambda m: 440.0 * 2 ** ((m - 69) / 12)
    chords = [[53, 57, 60, 64], [55, 59, 62, 67], [52, 55, 59, 62], [57, 60, 64, 67]]  # Fmaj7 G Em7 Am7
    seg = 8.0
    rng = np.random.default_rng(7)
    for i in range(int(total // seg) + 2):
        t0 = i * seg - 1.5
        i0, i1 = max(0, int(t0 * SR)), min(n, int((t0 + seg + 3.0) * SR))
        if i1 <= i0:
            continue
        t = np.arange(i0, i1) / SR
        ch = chords[i % len(chords)]
        a = np.clip((t - t0) / 2.5, 0, 1) * np.clip((t0 + seg + 3.0 - t) / 2.5, 0, 1)
        a = a * a * (3 - 2 * a)
        for n_ in ch:
            wob = 1 + 0.15 * np.sin(2 * np.pi * 0.13 * t + n_)
            for h, g in [(1, 1.0), (2, 0.28), (3, 0.08)]:
                out[i0:i1] += 0.05 * g * a * wob * np.sin(2 * np.pi * f(n_) * h * t + h * n_)
        # 柔らかい単音（2拍ごと、たまに休む）
        for k in range(4):
            if rng.random() < 0.35:
                continue
            ts = i * seg + k * 2.0 + 0.4
            j0, j1 = int(ts * SR), min(n, int((ts + 3.0) * SR))
            if j1 <= j0:
                continue
            tt = np.arange(j1 - j0) / SR
            note = ch[(k + i) % 4] + 12
            env = (1 - np.exp(-tt / 0.01)) * np.exp(-tt / 0.8)
            for h, g in [(1, 1.0), (2, 0.35), (3, 0.12), (4, 0.05)]:
                out[j0:j1] += 0.06 * g * env * np.sin(2 * np.pi * f(note) * h * tt)
    # 簡単な残響
    ir_t = np.arange(int(1.6 * SR)) / SR
    ir = np.random.default_rng(3).standard_normal(len(ir_t)) * np.exp(-ir_t / 0.45)
    ir[0] = 0
    L = len(out) + len(ir)
    nfft = 1 << (L - 1).bit_length()
    wet = np.fft.irfft(np.fft.rfft(out, nfft) * np.fft.rfft(ir, nfft), nfft)[:len(out)]
    out = out + 0.012 * wet
    # 高音を少し丸める（周波数領域のなだらかなローパス）
    spec = np.fft.rfft(out)
    fr = np.fft.rfftfreq(len(out), 1 / SR)
    y = np.fft.irfft(spec / np.sqrt(1 + (fr / 2200.0) ** 2), len(out))
    return y / (np.abs(y).max() + 1e-9)


def srt_time(s):
    ms = int(round(s * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); sec, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{sec:02d},{ms:03d}"


def main():
    wav_dir = sys.argv[1]
    nar = json.load(open(os.path.join(HERE, "narration.json"), encoding="utf-8"))
    clips, sents, scenes, subs = [], {}, [], []
    cur = LEAD
    prev_end = None
    for si, sc in enumerate(nar["scenes"]):
        if prev_end is not None:
            scenes[-1]["end"] = prev_end + SWITCH_AFTER
            cur = prev_end + GAP_SCENE
        scenes.append({"id": sc["id"], "title": sc["title"], "start": 0.0 if si == 0 else scenes[-1]["end"]})
        for k, s in enumerate(sc["sentences"]):
            a, sr = sf.read(os.path.join(wav_dir, f"{s['id']}.wav"), dtype="float32")
            assert sr == SR, sr
            a = trim(a)
            a = a * (0.1 / (np.sqrt(np.mean(a ** 2)) + 1e-9))   # 文ごとに音量をそろえる
            d = len(a) / SR
            clips.append((cur, a))
            sents[s["id"]] = {"s": round(cur, 3), "e": round(cur + d, 3)}
            # 字幕の区切り：文の中の間（ポーズ）に合わせる
            chunks = s["subs"]
            ms = [mora(c) for c in chunks]
            cands = [((p0 + p1) / 2) for p0, p1 in pauses(a)]
            bounds = [0.0]
            for i in range(1, len(chunks)):
                est = d * sum(ms[:i]) / sum(ms)
                near = [c for c in cands if abs(c - est) < 1.2 and c > bounds[-1] + 0.4]
                b = min(near, key=lambda c: abs(c - est)) if near else est
                bounds.append(b)
            bounds.append(d)
            last_sent = k == len(sc["sentences"]) - 1
            for i, c in enumerate(chunks):
                s0 = cur + bounds[i] - (0.12 if i == 0 else 0)
                s1 = cur + bounds[i + 1] + (0.35 if (i == len(chunks) - 1 and last_sent) else (GAP_SENT if i == len(chunks) - 1 else 0))
                subs.append({"s": round(s0, 3), "e": round(s1, 3), "text": c, "sid": s["id"]})
            cur += d
            prev_end = cur
            if not last_sent:
                cur += GAP_SENT
    for a_, b_ in zip(subs, subs[1:]):   # 字幕が重ならないように
        a_["e"] = min(a_["e"], b_["s"])
    summary_end = prev_end + SUMMARY_HOLD
    total = summary_end + SOURCES_DUR + TAIL
    scenes[-1]["end"] = total
    tl = {"dur": round(total, 3), "sourcesStart": round(summary_end, 3), "scenes": scenes, "sents": sents, "subs": subs}

    # ナレーション
    n = int(total * SR) + 1
    voice = np.zeros(n, dtype=np.float32)
    for t0, a in clips:
        i = int(t0 * SR); voice[i:i + len(a)] += a
    # BGM（ナレーション中は下げる）
    music = bgm(n).astype(np.float32)
    active = np.zeros(n, dtype=np.float32)
    for t0, a in clips:
        i0 = int((t0 - 0.25) * SR); i1 = int((t0 + len(a) / SR + 0.35) * SR)
        active[max(0, i0):i1] = 1
    w = int(0.3 * SR)
    duck = np.convolve(active, np.ones(w) / w, mode="same")
    music_gain = 0.10 * (1 - 0.45 * duck)          # 話している間は約5dB下げる
    tt = np.arange(n) / SR
    fade = np.clip(tt / 2.0, 0, 1) * np.clip((total - tt) / 3.0, 0, 1)
    mixd = voice + music * music_gain * fade
    os.makedirs(os.path.join(HERE, "build"), exist_ok=True)
    raw = os.path.join(HERE, "build", "audio_raw.wav")
    sf.write(raw, mixd.astype(np.float32), SR, subtype="FLOAT")
    # 全体の音量をそろえる（約 -16 LUFS、ピークは -1 dB 以下）
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af",
                    "volume=5dB,alimiter=limit=0.89:attack=3:release=60:level=false",
                    "-c:a", "pcm_s16le", os.path.join(HERE, "build", "audio.wav")], check=True)

    with open(os.path.join(HERE, "timeline.js"), "w", encoding="utf-8") as fp:
        fp.write("// 生成: python mix.py（ナレーション音声の長さから計算）\nwindow.TL=" + json.dumps(tl, ensure_ascii=False) + ";\n")
    with open(os.path.join(HERE, "..", "subtitles.srt"), "w", encoding="utf-8") as fp:
        for i, s in enumerate(subs, 1):
            fp.write(f"{i}\n{srt_time(s['s'])} --> {srt_time(s['e'])}\n{s['text']}\n\n")
    print(f"total {total:.1f}s  sources from {summary_end:.1f}s")
    for sc in scenes:
        print(f"scene {sc['id']}: {sc['start']:.1f} - {sc['end']:.1f}  ({sc['end'] - sc['start']:.1f}s)")


if __name__ == "__main__":
    main()
