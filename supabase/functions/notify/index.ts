// Bildirim gönderici. Veritabanı tetikleyicileri ve cron çağırır, kullanıcı çağırmaz.
// type: "message" (yeni mesaj/dürtme) | "task" (partnere haber verilen iş) | "due" (vakti gelen hatırlatmalar)
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

webpush.setVapidDetails(
  Deno.env.get("VAPID_SUBJECT")!,
  Deno.env.get("VAPID_PUBLIC_KEY")!,
  Deno.env.get("VAPID_PRIVATE_KEY")!,
);

type Push = { title: string; body: string; url: string; tag: string };

const TR_DAY = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" });
const dayLabel = (iso: string) => TR_DAY.format(new Date(`${iso}T00:00:00Z`));

async function membersById() {
  const { data } = await db.from("members").select("user_id, name");
  return new Map((data ?? []).map((m) => [m.user_id as string, m.name as string]));
}

async function sendTo(userIds: string[], push: Push) {
  if (userIds.length === 0) return 0;
  const { data: subs } = await db.from("push_subscriptions")
    .select("id, endpoint, p256dh, auth").in("user_id", userIds);
  let sent = 0;
  for (const s of subs ?? []) {
    try {
      await webpush.sendNotification(
        { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        JSON.stringify(push),
        { TTL: 60 * 60 * 6, urgency: "high" },
      );
      sent++;
    } catch (err) {
      const code = (err as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await db.from("push_subscriptions").delete().eq("id", s.id);
      else console.error("push hata", code, (err as Error).message);
    }
  }
  return sent;
}

async function onMessage(id: string) {
  const { data: m } = await db.from("messages").select("*").eq("id", id).single();
  if (!m) return 0;
  const names = await membersById();
  const to = [...names.keys()].filter((u) => u !== m.from_user);
  const from = names.get(m.from_user) ?? "";
  return sendTo(to, {
    title: m.kind === "poke" ? `${from} seni dürttü` : from,
    body: m.kind === "poke" ? "Bir bak bakalım ne istiyor" : m.kind === "sticker" ? "Sana bir kedi çıkartması gönderdi" : m.body,
    url: "?view=mesaj",
    tag: `msg-${id}`,
  });
}

async function onTask(id: string) {
  const { data: t } = await db.from("tasks").select("*").eq("id", id).single();
  if (!t) return 0;
  const names = await membersById();
  const to = [...names.keys()].filter((u) => u !== t.created_by);
  return sendTo(to, {
    title: `${names.get(t.created_by) ?? ""} takvime iş ekledi`,
    body: `${t.title} · ${dayLabel(t.day)}`,
    url: `?day=${t.day}`,
    tag: `task-${id}`,
  });
}

async function onDue() {
  // önce işaretle, sonra gönder: aynı hatırlatma iki kez gitmesin
  const { data: due } = await db.from("tasks")
    .update({ notified: true })
    .eq("notified", false).lte("remind_at", new Date().toISOString())
    .select("*");
  if (!due?.length) return 0;
  const names = await membersById();
  let sent = 0;
  for (const t of due) {
    const to = t.assignee ? [t.assignee] : [...names.keys()];
    sent += await sendTo(to, {
      title: "Hatırlatma",
      body: t.title,
      url: `?day=${t.day}`,
      tag: `due-${t.id}`,
    });
  }
  return sent;
}

Deno.serve(async (req) => {
  if (req.headers.get("x-notify-secret") !== Deno.env.get("NOTIFY_SECRET")) {
    return new Response("yetkisiz", { status: 401 });
  }
  const p = await req.json().catch(() => ({}));
  let sent = 0;
  if (p.type === "message" && p.id) sent = await onMessage(p.id);
  else if (p.type === "task" && p.id) sent = await onTask(p.id);
  else if (p.type === "due") sent = await onDue();
  else return new Response("bilinmeyen tür", { status: 400 });
  return Response.json({ sent });
});
