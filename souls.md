# souls.md — Tasarım ruhu

**Tek cümle:** İkisinin masasında duran, kalemle çizilmiş bir planlayıcı defter. Kâğıt, mürekkep ve bir damla bordo mühür mumu.

## Referans
Andaç'ın gönderdiği siyah-beyaz planlayıcı sayfası: sol üstte AY kutusu (`○○○`), üstte 1–31 alışkanlık şeridi, sağda kutucuklu aylık liste, soru işaretli kara kedi, altta kutulu gün etiketleri (hafta sonu siyah dolgu). Günlük için Pinterest'teki 3D yelpaze dijital defterin sade hali.

## Renk (yalnız bunlar)
| Token | Hex | Kullanım |
|---|---|---|
| --paper | #FDFCF9 | zemin (beyaz kâğıt, krem değil) |
| --paper-2 | #F3F2EE | üzerine gelme |
| --ink | #161514 | çizgi, yazı, dolgu |
| --ink-2 | #4A4845 | ikincil yazı |
| --pencil | #8E8B85 | ipucu yazısı |
| --rule | #E3E1DB | defter çizgisi, noktalı zemin |
| --bordo | #7A1F2B | **yalnız küçük:** bugün halkası, hatırlatma noktası/saati, mühür, odak çizgisi, kurdele |
| --bordo-hi | #9E3341 | mühür parıltısı, fiyonk düğümü |

## Yazı
- **Shantell Sans Variable**: her şey. Eksenler: `INFM` (gayriresmîlik) başlıklarda 100, gövdede 20; `BNCE` (zıplama) başlıklarda 30-60, gün etiketlerinde üzerine gelince 0→100.
- **Caveat Variable**: yalnız günlük yazısı ve anı alıntısı (el yazısı).
- Kutu başlıkları: büyük harf, geniş aralık, içi boş (text-stroke) — referanstaki "HABIT TRACKER" gibi.
- Türkçe glif şart (ç ğ ı İ ö ş ü): iki font da latin-ext içeriyor.

## Doku
- Kutu kenarları SVG `feTurbulence + feDisplacementMap` ile titrek (`.box::before`, filtre `#wobble`).
- Takvim ızgarası düz ince çizgi (referanstaki gibi), zemin hafif noktalı defter.
- Gün etiketleri hafif eğik yapıştırılmış (-2.5° … 2°).

## Hareket
- Açılışta kutular çıkartma gibi yerine oturur (hafif dönüş + yay).
- Bugün halkası bordo kalemle çizilir. Tik işareti çizilerek gelir.
- Kediler göz kırpar, kuyruk sallar, gözleri imleci izler. Dokununca kalp uçar.
- İmza an: defter yelpazesi + mühür. Mühür gece açılınca ikiye kırılıp düşer.
- `prefers-reduced-motion`: MotionConfig "user" + CSS animasyonlar kapanır.

## Yazım
- Kullanıcının dili: "İşi ekle", "Günlüğü aç", "Nisa'ya hemen haber ver". Sistem dili yok (webhook, abonelik vb.).
- Boş durumlar ne yapılacağını söyler. Hatalar ne olduğunu ve nasıl düzeleceğini söyler, özür dilemez.
