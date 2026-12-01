# ドイツの環境・気候とCOPでの立場（高校生向け解説動画）

模擬国連（COP、議題「1.5℃目標とオーバーシュートへの対応」）で、ドイツを担当する人や、ドイツと交渉する人のための解説動画です。

| ファイル | 中身 |
|---|---|
| `germany_cop_climate.mp4` | 完成動画（1920×1080・16:9／30fps／約4分17秒／日本語ナレーション＋BGM／字幕焼き込み） |
| `subtitles.srt` | 字幕ファイル（ナレーションと同じ文・同じ時刻） |
| `narration_script.md` | ナレーション原稿・時間・画面の説明・読み方 |
| `sources.md` | 出典のURLと、数字を公的な資料と照らし合わせた結果 |
| `src/narration.json` | ナレーションの文と字幕の区切り（音声合成用の読み・シードもここ） |
| `src/tts.py` | ナレーションを文ごとに合成する（Style-Bert-VITS2） |
| `src/mix.py` | 音声を並べて、字幕の時刻（`timeline.js`・`subtitles.srt`）とBGM入りの音声を作る |
| `src/animation.html` | アニメーション本体（Canvas。`drawFrame(t)` で t 秒の1コマを描く） |
| `src/geo.js` / `src/build_geo.mjs` | 地図データ（Natural Earth）と、その生成スクリプト |
| `src/render.js` / `src/make_video.sh` | コマを書き出して動画にするスクリプト |
| `src/stills.js` | 確認用に、指定した秒の静止画を書き出す |

## 作り直し方

必要なもの：Node.js、Playwright（Chromium）、ffmpeg、Noto Sans CJK JP フォント、Python 3.12。

```bash
cd src
npm install                      # 地図データ用（world-atlas・d3-geo・topojson-client）
node build_geo.mjs               # geo.js を作る（入っているので通常は不要）

# ナレーション（Python 3.12 の仮想環境）
pip install torch --index-url https://download.pytorch.org/whl/cpu
pip install style-bert-vits2 "numpy==1.26.4" "transformers<4.50" soundfile
#   声のモデル：Hugging Face の litagin/style_bert_vits2_jvnv（jvnv-M1-jp）
#   BERT：ku-nlp/deberta-v2-large-japanese-char-wwm（model.safetensors）
SBV2_BERT=/path/to/deberta python tts.py /path/to/jvnv-M1-jp wav/
python mix.py wav/               # build/audio.wav, timeline.js, ../subtitles.srt

./make_video.sh ../germany_cop_climate.mp4             # 字幕あり
./make_video.sh ../germany_cop_nosubs.mp4 --nosubs     # 字幕なし
node stills.js /path/to/outdir 20 60 130               # 静止画で確認
```

文を直したときは、`narration.json` を直して `tts.py` → `mix.py` → `make_video.sh` の順に実行すると、字幕・画面の時刻も自動で合います。画面の数字を直すときは `animation.html` の数字カードも直してください。
