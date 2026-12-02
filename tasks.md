# tasks.md — Bizim Takvim

## FAZ 0 — Kurulum
- [x] Repo klonu, Vite + React + TS iskeleti, PWA eklentisi
- [x] PROJECT_MEMORY / tasks / souls / COMMON_ERRORS
- [x] Supabase projesi (comzqtnulkfqrlblfnrq, ücretsiz plan)

## FAZ 1 — Takvim
- [x] Giriş / hesap oluşturma, ilk iki kişi üye
- [x] Ay görünümü (masaüstü pano + telefon), gün etiketine basınca o gün
- [x] Gün paneli: iş ekle, kime ait, hatırlatma saati, partnere haber ver, sil, tamamla
- [x] Realtime senkron

## FAZ 2 — Günlük
- [x] 3D yelpaze defter, sayfa çevirme (ok tuşu, kaydırma, düğme)
- [x] Ayrı sayfalar, otomatik kayıt
- [x] Mühür + RLS kilidi (00:00 İstanbul), mühür kırılma animasyonu
- [x] Geçmişte bugün kartı

## FAZ 3 — Bildirimler
- [x] SW push + bildirime tıklayınca ilgili güne/mesaja git
- [x] Abonelik kaydı, iOS "önce ana ekrana ekle" uyarısı
- [x] notify edge function (mesaj / iş / vakti gelen)
- [x] Tetikleyiciler + her dakika cron
- [x] Canlıda uçtan uca test: tetikleyici + cron + notify 200 (gerçek cihaz push'u FAZ 5'te)

## FAZ 4 — Ekstralar
- [x] Alışkanlık takibi, aylık hedefler, AY notu
- [x] İki kara kedi (göz kırpma, göz takibi, kuyruk, dokun-dürt, kalp)

## FAZ 5 — Yayın
- [x] `supabase link` + `supabase db push`
- [x] VAPID anahtarı üret (`npx web-push generate-vapid-keys`)
- [x] `supabase secrets set VAPID_PUBLIC_KEY VAPID_PRIVATE_KEY VAPID_SUBJECT NOTIFY_SECRET`
- [x] Vault: `notify_url`, `notify_secret`
- [x] `supabase functions deploy notify --no-verify-jwt`
- [ ] Andaç + Nisa hesap açar → `enable_signup = false` + `supabase config push`
- [x] GitHub Pages: Actions iş akışı + repo değişkenleri (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_VAPID_PUBLIC_KEY)
- [ ] Gerçek cihaz: Android Chrome + iPhone (Ana Ekrana Ekle) bildirim testi
- [x] RLS testi: bugünkü partner günlüğü okunamıyor, dünkü okunuyor

## FAZ 6 — Kediler + kullanım iyileştirmeleri (2 Ara)
- [x] Yeni kedi çizimi: Andaç kara, Nisa turuncu, 9 yüz + ekler
- [x] Mesajda kedi çıkartmaları (8 tekli + 3 çift)
- [x] Günlüğe kedi ruh hali, takvim hücresinde minik kedi
- [x] Telefonda "Bugün" kartı + hızlı ekleme
- [x] Hazır hatırlatma saatleri + iş düzenleme
- [x] Boş durumlarda kediler, pati yükleme, bildirim/ana ekran hatırlatma kartı
- [x] Yeni uygulama ikonu
