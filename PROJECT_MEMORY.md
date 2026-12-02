# PROJECT_MEMORY — Bizim Takvim (coupleCalendar)

**Son Güncelleme:** 2 Aralık 2026

## Ne bu?
Andaç ile Nisa'nın ortak takvimi + günlüğü. Telefon ve bilgisayardan açılan web uygulaması (PWA).
- Ortak takvim: güne iş ekle, kime ait (ben / partner / ikimiz), saatli hatırlatma, "partnere hemen haber ver".
- Bildirimler: hatırlatma vakti, partnerin eklediği iş, mesaj ve "dürt" telefona/bilgisayara düşer (Web Push).
- Günlük: her gün ikisi ayrı yazar. Partnerin o günkü sayfası bordo mühürle kapalı, **İstanbul saatiyle 00:00'da açılır** (sunucuda RLS ile, arayüz hilesiyle açılmaz). Açılırken mühür kırılma animasyonu (cihaz başına bir kez).
- Ay paneli: AY notu, ortak alışkanlık takibi (hücre çapraz bölünür: sol üst ilk üye, sağ alt ikinci üye), aylık hedefler.
- İki kara kedi: partnerin kedisine dokununca "dürt" gider, mesaj gelince kedilerden kalp uçar.
- "Geçmişte bugün" kartı: geçmiş günlüklerden bir anı.

## Zorunlu kurallar
- Arayüz metinleri Türkçe, sade, eylem odaklı. Tasarım dili `souls.md`.
- Renk: yalnız siyah-beyaz + küçük bordo dokunuşlar. Büyük bordo alan yok.
- Commit mesajı Türkçe, AI izi / co-author satırı YOK. Her commit öncesi `gitleaks git --staged` + `.env` takip edilmiyor mu kontrolü.
- Repo PUBLIC: gizli anahtar asla koda/migration'a yazılmaz. Sunucu sırları Supabase secrets + Vault'ta.
- Değişiklikten sonra `npm run build` (tsc + sw tipi + vite) temiz olmalı. `COMMON_ERRORS.md` listesini tara.

## Mimari
```
coupleCalendar/
  index.html, vite.config.ts (PWA manifest, BASE_PATH ile GitHub Pages alt yolu)
  src/
    main.tsx            SW kaydı (yalnız prod)
    App.tsx             oturum, veri yükleme, canlı senkron, görünümler (takvim/ay/defter/mesaj)
    sw.ts               precache + push + bildirime tıklama
    styles.css          tüm stil (tokenlar :root'ta)
    lib/
      types.ts          veri tipleri + Api arayüzü
      api.ts            env varsa Supabase, yoksa demo
      supabaseApi.ts    Supabase uygulaması
      demoApi.ts        örnek veri (bellekte, kaydetmez) — env yokken
      dates.ts          İstanbul saati, ay ızgarası, Türkçe ekler (Nisa'ya / Nisa'nın / Nisa'yı)
      push.ts           bildirim izni + abonelik
      useAutosave.ts
    components/
      Calendar.tsx      gün etiketleri + ızgara
      DaySheet.tsx      gün paneli (işler, hatırlatma, ekleme)
      Journal.tsx       3D yelpaze defter, açık sayfa, mühür
      MonthPanels.tsx   AY kutusu, alışkanlıklar, hedefler
      Messages.tsx      mesaj + dürt
      Cats.tsx          iki kara kedi
      Bits.tsx          anı kartı, giriş, ayarlar menüsü
      Doodles.tsx       titrek kenar filtresi, el çizimi ikonlar
  supabase/
    config.toml
    migrations/20261202000000_init.sql   tablolar, RLS, günlük kilidi, tetikleyiciler, cron
    functions/notify/index.ts            Web Push gönderici (mesaj / iş / vakti gelen hatırlatma)
  public/icons/          kedi ikonları (rsvg-convert ile üretildi)
```

### Veri akışı
- Üyelik: ilk iki kayıt olan `members`'a girer (auth.users tetikleyicisi). Sonrası hiçbir şey göremez.
- Bildirim: `messages` insert / `tasks` insert (notify_partner) tetikleyicisi ve her dakika `pg_cron` → `call_notify()` → `pg_net` ile `notify` fonksiyonu. Adres ve gizli anahtar Vault'ta (`notify_url`, `notify_secret`).
- Canlı senkron: Supabase Realtime, değişince ilgili veri yeniden yüklenir. Sekme öne gelince hepsi yenilenir.

## Tamamlananlar
- [x] 2 Ara 2026 — FAZ 0-4 kodu: şema + RLS + bildirim fonksiyonu, tüm ekranlar, PWA, ikonlar, demo modu. Masaüstü (1440) ve telefon (390) ekran görüntüleriyle doğrulandı, konsol temiz.

## Kaldığımız yer
- Supabase projesi henüz açılmadı (CLI ile açma komutu izin sistemine takıldı, Andaç'ın onayı bekleniyor).
- Sırada: proje aç → migration push → VAPID üret → secrets + Vault → notify deploy → Andaç ve Nisa hesap açar → signup kapat → GitHub Pages yayını. Ayrıntı `tasks.md` FAZ 5.
