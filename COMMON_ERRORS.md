# COMMON_ERRORS — Hata bankası

## Bilinen tuzaklar
1. **3D defterde yön:** CSS `rotateY(negatif)` sayfanın sağ kenarını izleyiciye getirir. Yelpaze için öndeki sayfa en negatif (-38°), arkadakiler 0'a yaklaşır; ters işaret sayfaları arka kapağın içine gömer.
2. **Kaydırma vs tıklama (defter):** `onPan` sonrası tıklama da tetiklenir; `panned` bayrağıyla engelleniyor. Dokunma kaldırılırsa sayfa kaydırınca açılır.
3. **Telefonda taşma:** grid içinde yatay kayan tablo (alışkanlıklar) ebeveyni genişletir. `.stack` sütunu `minmax(0, 1fr)` olmalı.
4. **Gün paneli sürükleme:** tüm panel sürüklenirse içindeki kaydırma ve yazı alanı bozulur. Sürükleme yalnız tutamaçtan (`useDragControls`, `dragListener={false}`).
5. **SW tipi:** `src/sw.ts` WebWorker lib ister, DOM ile çakışır. Ayrı `tsconfig.sw.json`; ana tsconfig onu hariç tutar.
6. **Önbellek boyutu:** fontsource tüm alfabe dosyalarını üretir. `globIgnores` ile kiril/vietnam/yunan önbelleğe alınmıyor.
7. **iOS bildirim:** yalnız ana ekrana eklenmiş PWA'da ve kullanıcı düğmeye bastığında izin istenebilir. Safari sekmesinde `PushManager` yok → "önce Ana Ekrana Ekle" mesajı.
8. **Türkçe ekler:** isim sabit yazılmaz; `dative/genitive/accusative` (dates.ts) kullanılır: Nisa'ya, Andaç'a, Nisa'nın, Andaç'ın.
9. **Saat dilimi:** gün hesapları `Europe/Istanbul` (dates.ts). `new Date().toISOString().slice(0,10)` KULLANMA, gece 00-03 arası dünü verir.

## Her değişiklikten sonra kontrol
- [ ] `npm run build` temiz (tsc + sw + vite)
- [ ] Masaüstü 1440 ve telefon 390 ekran görüntüsü: yatay taşma yok
- [ ] Bordo yalnız küçük işaretlerde
- [ ] Yeni metinler Türkçe ve eylem odaklı
- [ ] Repo public: kodda/migration'da anahtar yok, `gitleaks git --staged` temiz
