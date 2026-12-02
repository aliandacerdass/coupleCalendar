import { createClient } from "@supabase/supabase-js";
import type { Api, Table } from "./types";

const TABLES: Table[] = ["tasks", "journal_entries", "messages", "month_notes", "monthly_goals", "habits", "habit_checks"];

const ERRORS: Record<string, string> = {
  "Invalid login credentials": "E-posta ya da şifre yanlış.",
  "User already registered": "Bu e-postayla zaten hesap var. Giriş yap.",
  "Password should be at least 6 characters.": "Şifre en az 6 karakter olmalı.",
  "Signups not allowed for this instance": "Yeni hesap açma kapalı. İki kişi zaten kayıtlı.",
};
const tr = (msg: string) => ERRORS[msg] ?? msg;

export function supabaseApi(url: string, key: string): Api {
  const sb = createClient(url, key);

  // hata varsa fırlat; liste sorgularında hata yoksa veri hep dolu gelir
  const must = <T>(r: { data: T | null; error: { message: string } | null }): T => {
    if (r.error) throw new Error(r.error.message);
    return r.data as T;
  };

  return {
    demo: false,

    async currentUser() {
      const { data } = await sb.auth.getSession();
      return data.session?.user.id ?? null;
    },
    onAuth(cb) {
      const { data } = sb.auth.onAuthStateChange((_e, s) => cb(s?.user.id ?? null));
      return () => data.subscription.unsubscribe();
    },
    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      return error ? tr(error.message) : null;
    },
    async signUp(email, password, name) {
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { name } } });
      if (error) return tr(error.message);
      if (!data.session) return "Hesap açıldı. E-postandaki bağlantıya tıkla, sonra giriş yap.";
      return null;
    },
    async signOut() {
      await sb.auth.signOut();
    },

    async members() {
      return must(await sb.from("members").select("user_id, name").order("created_at"));
    },

    async loadMonth(month, from, to) {
      const [tasks, goals, habits, note] = await Promise.all([
        sb.from("tasks").select("*").gte("day", from).lte("day", to).order("remind_at", { nullsFirst: false }).order("created_at"),
        sb.from("monthly_goals").select("*").eq("month", month).order("created_at"),
        sb.from("habits").select("*").eq("month", month).order("created_at"),
        sb.from("month_notes").select("body").eq("month", month).maybeSingle(),
      ]);
      const habitRows = must(habits);
      const checks = habitRows.length
        ? must(await sb.from("habit_checks").select("*").in("habit_id", habitRows.map((h) => h.id)))
        : [];
      return { tasks: must(tasks), goals: must(goals), habits: habitRows, checks, note: must(note)?.body ?? "" };
    },

    async journal() {
      const [entries, written] = await Promise.all([
        sb.from("journal_entries").select("*").order("day"),
        sb.rpc("journal_written"),
      ]);
      return { entries: must(entries), written: must(written) ?? [] };
    },

    async messages() {
      const rows = must(await sb.from("messages").select("*").order("created_at", { ascending: false }).limit(150));
      return rows.reverse();
    },

    async addTask(t) {
      must(await sb.from("tasks").insert(t));
    },
    async updateTask(id, patch) {
      must(await sb.from("tasks").update(patch).eq("id", id));
    },
    async deleteTask(id) {
      must(await sb.from("tasks").delete().eq("id", id));
    },

    async saveEntry(day, body, mood) {
      const { data } = await sb.auth.getSession();
      const author = data.session!.user.id;
      must(await sb.from("journal_entries").upsert({ day, author, body, mood, updated_at: new Date().toISOString() }));
    },

    async sendMessage(body, kind) {
      must(await sb.from("messages").insert({ body, kind }));
    },

    async saveNote(month, body) {
      must(await sb.from("month_notes").upsert({ month, body, updated_at: new Date().toISOString() }));
    },
    async addGoal(month, title) {
      must(await sb.from("monthly_goals").insert({ month, title }));
    },
    async updateGoal(id, patch) {
      must(await sb.from("monthly_goals").update(patch).eq("id", id));
    },
    async deleteGoal(id) {
      must(await sb.from("monthly_goals").delete().eq("id", id));
    },
    async addHabit(month, name) {
      must(await sb.from("habits").insert({ month, name }));
    },
    async deleteHabit(id) {
      must(await sb.from("habits").delete().eq("id", id));
    },
    async setCheck(habit_id, day, on) {
      if (on) must(await sb.from("habit_checks").upsert({ habit_id, day }));
      else {
        const { data } = await sb.auth.getSession();
        must(await sb.from("habit_checks").delete().match({ habit_id, day, user_id: data.session!.user.id }));
      }
    },

    async savePush(sub) {
      must(
        await sb.from("push_subscriptions").upsert(
          { endpoint: sub.endpoint!, p256dh: sub.keys!.p256dh, auth: sub.keys!.auth },
          { onConflict: "endpoint" },
        ),
      );
    },

    subscribe(cb) {
      const ch = sb.channel("bizim");
      for (const table of TABLES) {
        ch.on("postgres_changes", { event: "*", schema: "public", table }, (p) =>
          cb(table, (p.new && Object.keys(p.new).length ? p.new : p.old) as Record<string, unknown>),
        );
      }
      ch.subscribe();
      return () => {
        sb.removeChannel(ch);
      };
    },
  };
}
