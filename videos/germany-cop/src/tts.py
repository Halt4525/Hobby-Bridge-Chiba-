"""ナレーション音声を文ごとに合成する（Style-Bert-VITS2 / JVNVモデル）。

使い方:
  python tts.py MODEL_DIR OUT_DIR [--length 1.0] [--only 1a,3c]
MODEL_DIR には *.safetensors / config.json / style_vectors.npy、
BERT は環境変数 SBV2_BERT（ku-nlp/deberta-v2-large-japanese-char-wwm のローカルパス）。
字幕の文（narration.json）から読み上げ用の文を作り、OUT_DIR/{id}.wav に保存する。
"""
import argparse
import glob
import json
import os
import re
import sys

import numpy as np
import soundfile as sf
import torch

HERE = os.path.dirname(os.path.abspath(__file__))


def tts_text(t: str) -> str:
    """字幕の文 → 読み上げ用の文。記号を読みに置き換えるだけで、文の中身は変えない。"""
    t = t.replace("〜", "から")
    t = t.replace("%", "パーセント")
    t = t.replace("℃", "度")
    t = t.replace("『", "").replace("』", "")
    return t


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("model_dir")
    ap.add_argument("out_dir")
    ap.add_argument("--length", type=float, default=1.0)
    ap.add_argument("--only", default="")
    ap.add_argument("--style", default="Neutral")
    ap.add_argument("--sdp", type=float, default=0.2)
    ap.add_argument("--intonation", type=float, default=1.0)
    ap.add_argument("--noise", type=float, default=0.6)
    ap.add_argument("--noise_w", type=float, default=0.8)
    ap.add_argument("--seed", type=int, default=1234)
    a = ap.parse_args()

    from style_bert_vits2.constants import Languages
    from style_bert_vits2.nlp import bert_models
    from style_bert_vits2.tts_model import TTSModel

    bert = os.environ["SBV2_BERT"]
    bert_models.load_model(Languages.JP, bert)
    bert_models.load_tokenizer(Languages.JP, bert)
    md = a.model_dir
    model = TTSModel(
        model_path=glob.glob(os.path.join(md, "*.safetensors"))[0],
        config_path=os.path.join(md, "config.json"),
        style_vec_path=os.path.join(md, "style_vectors.npy"),
        device="cpu",
    )
    nar = json.load(open(os.path.join(HERE, "narration.json"), encoding="utf-8"))
    only = set(x for x in a.only.split(",") if x)
    os.makedirs(a.out_dir, exist_ok=True)
    for sc in nar["scenes"]:
        for s in sc["sentences"]:
            if only and s["id"] not in only:
                continue
            # "tts" があれば読み上げだけそれを使う（読点で間を入れる等。字幕の文は変えない）
            text = tts_text(s.get("tts", "".join(s["subs"])))
            torch.manual_seed(s.get("seed", a.seed))
            sr, audio = model.infer(
                text=text, language=Languages.JP, style=a.style, length=a.length,
                sdp_ratio=a.sdp, noise=a.noise, noise_w=a.noise_w, intonation_scale=a.intonation,
            )
            path = os.path.join(a.out_dir, f"{s['id']}.wav")
            sf.write(path, audio, sr)
            print(s["id"], f"{len(audio) / sr:.2f}s", text, flush=True)


if __name__ == "__main__":
    main()
