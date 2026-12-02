# Bizim Takvim

Andaç ile Nisa'nın ortak takvimi ve günlüğü. Telefondan ve bilgisayardan açılır, uygulama gibi ana ekrana eklenir.

- Ortak takvim, işler, saatli hatırlatmalar
- Birbirine mesaj ve "dürt" (bildirim olarak düşer)
- Her akşam ayrı ayrı günlük. Partnerin sayfası gece yarısına kadar mühürlü kalır
- Alışkanlık takibi, aylık hedefler, "geçmişte bugün"

## Telefona kurulum

**iPhone (iOS 16.4 ve üstü):** Safari'de siteyi aç → Paylaş → **Ana Ekrana Ekle**. Sonra ana ekrandaki ikondan aç, sağ üstteki daireye bas → **Bildirimler: Aç**. Bildirim yalnız ana ekrandan açılan uygulamada çalışır.

**Android:** Chrome'da siteyi aç → menü → **Uygulamayı yükle** (ya da Ana ekrana ekle). Sağ üstteki daireye bas → **Bildirimler: Aç**.

**Bilgisayar:** Chrome/Edge adres çubuğundaki yükle simgesiyle kurulabilir. Bildirim için yine sağ üstteki daire.

## Geliştirme

```bash
npm install
npm run dev        # .env yoksa örnek veriyle açılır (hiçbir şey kaydedilmez)
npm run build
```

`.env.example` dosyasını `.env` olarak kopyalayıp Supabase bilgilerini yazınca gerçek veriye bağlanır.

## Arka uç (Supabase)

```bash
supabase link --project-ref <REF>
supabase db push                                   # tablolar, kurallar, cron
npx web-push generate-vapid-keys                   # bildirim anahtarları
supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... \
  VAPID_SUBJECT=https://aliandacerdass.github.io/coupleCalendar/ NOTIFY_SECRET=<uzun rastgele>
supabase functions deploy notify --no-verify-jwt
```

SQL düzenleyicide (değerler repoya yazılmaz):

```sql
select vault.create_secret('https://<REF>.supabase.co/functions/v1/notify', 'notify_url');
select vault.create_secret('<NOTIFY_SECRET ile aynı>', 'notify_secret');
```

İki kişi hesap açtıktan sonra `supabase/config.toml` içinde `[auth] enable_signup = false` yapıp `supabase config push`.
