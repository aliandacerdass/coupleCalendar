# tasks.md — Bizim Takvim

## FAZ 0 — Kurulum
- [x] Repo klonu, Vite + React + TS iskeleti, PWA eklentisi
- [x] PROJECT_MEMORY / tasks / souls / COMMON_ERRORS
- [ ] Supabase projesi (eu-central-1, ücretsiz plan)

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
- [ ] Canlıda uçtan uca test (Supabase açılınca)

## FAZ 4 — Ekstralar
- [x] Alışkanlık takibi, aylık hedefler, AY notu
- [x] İki kara kedi (göz kırpma, göz takibi, kuyruk, dokun-dürt, kalp)

## FAZ 5 — Yayın
- [ ] `supabase link` + `supabase db push`
- [ ] VAPID anahtarı üret (`npx web-push generate-vapid-keys`)
- [ ] `supabase secrets set VAPID_PUBLIC_KEY VAPID_PRIVATE_KEY VAPID_SUBJECT NOTIFY_SECRET`
- [ ] Vault: `notify_url`, `notify_secret`
- [ ] `supabase functions deploy notify --no-verify-jwt`
- [ ] Andaç + Nisa hesap açar → `enable_signup = false` + `supabase config push`
- [ ] GitHub Pages: Actions iş akışı + repo değişkenleri (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_VAPID_PUBLIC_KEY)
- [ ] Gerçek cihaz: Android Chrome + iPhone (Ana Ekrana Ekle) bildirim testi
- [ ] RLS testi: bugünkü partner günlüğü okunamıyor, dünkü okunuyor
