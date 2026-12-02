# 1.5℃目標とオーバーシュートへの対応（キーワード解説動画）

模擬国連（COPを再現する会議、議題「1.5℃目標とオーバーシュートへの対応」）に参加する高校生が、会議の前に見る解説動画です。議題の全体像と、議論に出てくるキーワードの意味を理解することを目的にしています。前回の「ドイツ×COP」の動画と同じ作り方（Canvas のアニメーションを Playwright でコマ書き出し → ffmpeg）です。

| ファイル | 中身 |
|---|---|
| `cop_overshoot_keywords.mp4` | 完成動画（1920×1080・16:9／30fps／6分40秒／**音声なし**／日本語字幕焼き込み） |
| `subtitles.srt` | 字幕ファイル（動画の字幕と同じ文・同じ時刻） |
| `narration_script.md` | 字幕原稿（＝ナレーション原稿の文）・時刻・画面の説明・キーワードカードの表示時間 |
| `sources.md` | 出典のURLと、数字を公的な資料と照らし合わせた結果 |
| `src/script.json` | 字幕の文と区切り（1画面2行まで）、キーワードカードの用語と意味、シーンの時間 |
| `src/build_timeline.mjs` | `script.json` から字幕とカードの時刻を計算し、`timeline.js` と `../subtitles.srt` を作る（カードが4秒以上出るかも確認） |
| `src/animation.html` / `src/lib.js` / `src/scenes.js` | アニメーション本体（`drawFrame(t)` で t 秒の1コマを描く）。`lib.js` は部品・カード・国旗・アイコン、`scenes.js` は11シーン |
| `src/geo.js` / `src/build_geo.mjs` / `src/vendor/` | 地球の陸地データ（Natural Earth）と生成スクリプト、d3-geo |
| `src/render.js` / `src/make_video.sh` | コマを書き出して動画にするスクリプト |
| `src/stills.js` | 確認用に、指定した秒の静止画を書き出す |

## 画面のきまり

- 背景は白、水色が主体。キーワードカードは種類で色分け（科学＝青、対策＝緑、交渉＝オレンジ）
- 上から：見出し（シーン名と進み具合）／キーワードカード／図／字幕（2行まで）
- キーワードカードは用語が初めて出た字幕と同時に出て、次のカードかシーンの終わりまで残る（最短4.6秒）

## 作り直し方

必要なもの：Node.js、Playwright（Chromium）、ffmpeg、Noto Sans CJK JP フォント。

```bash
cd src
npm install                      # 地図データ用（world-atlas・d3-geo・topojson-client）
node build_geo.mjs               # geo.js を作る（入っているので通常は不要）
node build_timeline.mjs          # 字幕とカードの時刻 → timeline.js, ../subtitles.srt
./make_video.sh ../cop_overshoot_keywords.mp4          # 字幕あり（4区間を並列に書き出して連結）
./make_video.sh ../cop_overshoot_nosubs.mp4 --nosubs   # 字幕なし
node stills.js /path/to/outdir 30 120 300              # 静止画で確認
```

文を直すときは `script.json` を直して `make_video.sh` を実行すると、字幕・カード・画面の時刻も自動で合います（字幕の `"w"` で表示時間の重みを調整できます）。画面の数字を直すときは `scenes.js` の図の数字も直してください。
