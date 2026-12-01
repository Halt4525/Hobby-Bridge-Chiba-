# 出典と数字の確認メモ

動画の数字は、依頼文に書かれた値をそのまま使っています（変更・丸め・追加なし）。
このメモは、その値を公的な資料と照らし合わせた結果です。2026年12月1日に確認しました。

## 1. 公的な資料と値が一致したもの

| 動画の数字 | 確認した資料 | 一致した内容 |
|---|---|---|
| 再エネは発電の55.9%（2025年）／風力が最大／太陽光が初めて褐炭を上回る／太陽光 約87TWh | [Fraunhofer ISE（2026年1月の発表）](https://www.ise.fraunhofer.de/de/presse-und-medien/presseinformationen/2026/oeffentliche-stromerzeugung-2025-wind-und-solar-erstmals-als-doppelspitze.html) | 公共電力網の発電に占める再エネの割合は約55.9%。太陽光は約87TWhで、初めて褐炭を上回った |
| 2021年の大雨：1日の雨量 3〜19%増、起こりやすさ 1.2〜9倍 | [World Weather Attribution 報告書](https://www.worldweatherattribution.org/wp-content/uploads/Scientific-report-Western-Europe-floods-2021-attribution.pdf)、[同じ内容の論文（Climatic Change）](https://link.springer.com/10.1007/s10584-023-03502-7) | 1.2℃低い気候と比べて、起こりやすさは1.2〜9倍、1日の雨量は3〜19%増 |
| 5000億ユーロの特別基金／気候対策の基金へ毎年100億ユーロ（2025年） | [ドイツ連邦政府](https://www.bundesregierung.de/breg-de/aktuelles/sondervermoegen-2356240)、[ドイツ連邦財務省](https://www.bundesfinanzministerium.de/Web/DE/Themen/Oeffentliche_Finanzen/SVIK/sondervermoegen-infrastruktur-klimaneutralitaet.html) | 2025年3月の憲法改正で最大5000億ユーロ・12年間の基金。うち1000億ユーロを気候・転換基金（KTF）へ。毎年100億ユーロは、この1000億ユーロを10年間に分けた額 |
| 家庭向け電気代 平均41.2セント／kWh（2024年） | [ドイツ連邦統計局（2025年3月31日）](https://www.destatis.de/DE/Presse/Pressemitteilungen/2025/03/PD25_123_61243.html) | 2024年下半期の家庭向けの平均は41.20セント。年平均ではなく下半期の値 |
| 1850年からの累積排出で世界6位 | [Carbon Brief](https://www.carbonbrief.org/analysis-which-countries-are-historically-responsible-for-climate-change/) | 1850〜2021年の分析では、米国・中国・ロシア・ブラジル・インドネシアに次いで6位。順位は報道で確認した。最新版（1850〜2025年）でも順位が同じかは未確認 |
| EUの2040年目標で海外クレジットを使える | [欧州議会（2026年2月）](https://www.europarl.europa.eu/news/en/press-room/20260205IPR33620/eu-climate-law-a-2040-emissions-reduction-target-of-90-for-the-eu) | 2040年目標の一部に、海外のクレジットを使えることで合意 |

## 2. 公的な資料と値が違ったもの（動画は依頼文の値のまま）

| 動画の数字（依頼文の値） | 公的な資料の値 | 資料 |
|---|---|---|
| 排出 2025年 6.6億トン、1990年 12.3億トン、約46%減 | 2025年 約6.49億トン、1990年 12.53億トン、約48%減 | [ドイツ連邦環境庁（UBA）の指標](https://www.umweltbundesamt.de/en/data/environmental-indicators/indicator-greenhouse-gas-emissions)、[UBA の発表](https://www.umweltbundesamt.de/en/press/pressinformation/greenhouse-gas-data-reveals-the-need-for-fresh) |
| 政府債務 GDP比62.9%（2025年） | 2025年は63.5%。62.9%は2023年の値 | [ドイツ連邦銀行（2025年分）](https://www.bundesbank.de/en/press/press-releases/deutsche-staatsschulden-992720)、[ドイツ連邦銀行（2024年分。2023年の62.9%から62.5%へ）](https://www.bundesbank.de/en/press/press-releases/deutsche-staatsschulden-954840) |
| 人口 約8450万人 | 2025年末は8350万人（2022年の国勢調査で見直した後の値） | [ドイツ連邦統計局（2026年6月）](https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/06/PD26_203_124.html) |

一人あたり7.8トン（概算）は、依頼文の 6.6億トン ÷ 8450万人 とほぼ同じです。上の排出量や人口を直すと、この値も変わります。

数字を直したいときは、`src/narration.json`（ナレーション・字幕）と `src/animation.html`（画面の数字カード）を直し、README の手順で作り直してください。

## 3. 画面の出典一覧に載せたが、この作業では中身を確認していないもの

いずれも内容を説明するための一般的な参照先です。発表で使う前に確認してください。

- IMF「世界経済見通し」：経済の規模が世界3位であること
- ドイツ連邦気候保護法（KSG）：2030年65%減・2040年88%減・2045年実質ゼロ・2050年以降は吸収を多くする
- ドイツ連邦憲法裁判所の2021年の決定：将来の世代の自由についての判断
- 再生可能エネルギー法（EEG、2000年）／石炭火力廃止法（遅くとも2038年）
- ドイツ連邦放射性廃棄物安全庁（BASE）：2023年4月の原発の停止
- ドイツ連邦水文学研究所（BfG）：ライン川の低水位と船の輸送
- 容器のデポジット制度、ドイチュラントチケット（定額切符）

## 4. 映像・音声の素材

- 地図：Natural Earth（npm の `world-atlas` 2.0.2）。パブリックドメインのデータ
- ナレーション：Style-Bert-VITS2 と JVNVコーパスのモデル（`litagin/style_bert_vits2_jvnv` の jvnv-M1-jp、CC BY-SA 4.0）で合成
- BGM：`src/mix.py` のプログラムで作ったオリジナル
- 人物の顔・実在の政治家・災害の被害者は描いていません（人は顔のないアイコンだけ）
