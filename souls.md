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
| --bordo-hi | #9E3341 | mühür parıltısı |

**Tek istisna — kediler:** Andaç kara kedi (#2E2C2A gövde, açık çizgiler, beyaz yüz), Nisa turuncu kedi (#F5C38C gövde, #DC8A39 çizgiler, siyah yüz). Turuncu yalnız Nisa'nın kedisinde. Yanaklar pembe değil, hafif bordo. Kalpler bordo.

## Yazı
- **Shantell Sans Variable**: her şey. Eksenler: `INFM` (gayriresmîlik) başlıklarda 100, gövdede 20; `BNCE` (zıplama) başlıklarda 30-60, gün etiketlerinde üzerine gelince 0→100.
- **Caveat Variable**: yalnız günlük yazısı ve anı alıntısı (el yazısı).
- Kutu başlıkları: büyük harf, geniş aralık, içi boş (text-stroke) — referanstaki "HABIT TRACKER" gibi.
- Türkçe glif şart (ç ğ ı İ ö ş ü): iki font da latin-ext içeriyor.

## Doku
- Kutu kenarları SVG `feTurbulence + feDisplacementMap` ile titrek (`.box::before`, filtre `#wobble`).
- Takvim ızgarası düz ince çizgi (referanstaki gibi), zemin hafif noktalı defter.
- Gün etiketleri hafif eğik yapıştırılmış (-2.5° … 2°).

## Kediler
- `src/components/Kitty.tsx`: tek çizim, kalın siyah çizgi, tombul gövde, alında üç çizgi, karında minik ×, iki yanda bıyık. Referans: Andaç'ın gönderdiği kara/turuncu çift çıkartmalar (birebir kopya değil, aynı tarzda özgün çizim).
- Yüzler: dot (ω), smile (^ ^), squint (> <), open (ağız açık), sleep, wow (iri göz), cry, star, love. Ekler: kalp, zzz, !!, ?, ışıltı, patiler.
- Ruh hâlleri (günlük): Mutlu, Coşkulu, Aşık, Sakin, Uykulu, Şaşkın, Üzgün, Yorgun. Takvim hücresinde minik kedi başı olarak görünür.
- Çıkartmalar (mesaj): 8 tekli + 3 çift (Sarıl, Sana çiçek, İyi geceler). Gönderenin kedisiyle çizilir.
- Durumlar: gece 23-06 uyurlar (zzz), mesaj gelince partnerin kedisi şaşırır (!!), dürtünce kalp, bugünün işleri bitince sevinir (patiler + ışıltı), gözler imleci izler, göz kırpar.
- Kim hangi kedi: adında "Andaç" geçen kara, öbürü turuncu (`coatOf`).

## Hareket
- Açılışta kutular çıkartma gibi yerine oturur (hafif dönüş + yay).
- Bugün halkası bordo kalemle çizilir. Tik işareti çizilerek gelir.
- Kediler göz kırpar, kuyruk sallar, gözleri imleci izler. Dokununca kalp uçar.
- İmza an: defter yelpazesi + mühür. Mühür gece açılınca ikiye kırılıp düşer.
- `prefers-reduced-motion`: MotionConfig "user" + CSS animasyonlar kapanır.

## Yazım
- Kullanıcının dili: "İşi ekle", "Günlüğü aç", "Nisa'ya hemen haber ver". Sistem dili yok (webhook, abonelik vb.).
- Boş durumlar ne yapılacağını söyler. Hatalar ne olduğunu ve nasıl düzeleceğini söyler, özür dilemez.
