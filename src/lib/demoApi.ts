// Supabase ayarı yokken çalışan örnek veri. Sadece arayüzü denemek için, hiçbir şey kaydedilmez.
import { addDays, monthOf, todayISO, toRemindAt } from "./dates";
import type { Api, Entry, Goal, Habit, HabitCheck, Message, Table, Task } from "./types";

const A = "demo-andac";
const N = "demo-nisa";
const id = () => Math.random().toString(36).slice(2);

export function demoApi(): Api {
  const t = todayISO();
  const month = monthOf(t);
  let uid: string | null = A;
  const authCbs = new Set<(u: string | null) => void>();
  const subs = new Set<(table: Table, row: Record<string, unknown>) => void>();
  const changed = (table: Table, row: Record<string, unknown> = {}) => subs.forEach((cb) => cb(table, row));

  const tasks: Task[] = [
    { id: id(), day: t, title: "Market: süt, yumurta, çilek", done: false, assignee: A, remind_at: toRemindAt(t, "18:30"), notify_partner: false, created_by: N },
    { id: id(), day: t, title: "Annemi ara", done: true, assignee: N, remind_at: null, notify_partner: false, created_by: N },
    { id: id(), day: t, title: "Akşam film gecesi", done: false, assignee: null, remind_at: toRemindAt(t, "21:00"), notify_partner: true, created_by: A },
    { id: id(), day: addDays(t, 2), title: "Kahve randevusu", done: false, assignee: null, remind_at: toRemindAt(addDays(t, 2), "15:00"), notify_partner: false, created_by: N },
    { id: id(), day: addDays(t, 5), title: "Proje teslimi", done: false, assignee: A, remind_at: null, notify_partner: false, created_by: A },
    { id: id(), day: addDays(t, -3), title: "Kitap kulübü", done: true, assignee: N, remind_at: null, notify_partner: false, created_by: N },
  ];
  const entries: Entry[] = [
    { day: addDays(t, -1), author: A, body: "Bugün uzun bir gündü ama akşam yürüyüşü her şeye değdi. Sahildeki kedi yine peşimize takıldı.", mood: "mutlu", updated_at: "" },
    { day: addDays(t, -1), author: N, body: "Kahvaltıda çok güldük. Yarın erken kalkmam lazım, şimdiden uykum geldi.", mood: "coskulu", updated_at: "" },
    { day: addDays(t, -2), author: A, body: "Sabah koşusu, öğlen uzun bir toplantı. Akşam Nisa'yla telefonda saatlerce konuştuk.", mood: null, updated_at: "" },
    { day: addDays(t, -4), author: N, body: "Yeni defterimizin ilk haftası. Bakalım ne kadar düzenli yazacağız!", mood: null, updated_at: "" },
    { day: addDays(t, -6), author: N, body: "Yağmur yağdı, evde kek yaptık. Biraz yandı ama yine de bitti.", mood: "asik", updated_at: "" },
    { day: t, author: N, body: "(bu yazı gece yarısına kadar mühürlü)", mood: null, updated_at: "" },
  ];
  const messages: Message[] = [
    { id: id(), from_user: N, body: "Akşam ne yiyoruz?", kind: "text", created_at: new Date(Date.now() - 3600e3).toISOString() },
    { id: id(), from_user: A, body: "Makarna yaparım", kind: "text", created_at: new Date(Date.now() - 3000e3).toISOString() },
    { id: id(), from_user: N, body: "dürt", kind: "poke", created_at: new Date(Date.now() - 900e3).toISOString() },
    { id: id(), from_user: N, body: "cicek", kind: "sticker", created_at: new Date(Date.now() - 600e3).toISOString() },
  ];
  const goals: Goal[] = [
    { id: id(), month, title: "Yeni bir kafe keşfet", done: true },
    { id: id(), month, title: "Birlikte bir kitap bitir", done: false },
    { id: id(), month, title: "Hafta sonu kısa bir kaçamak", done: false },
  ];
  const habits: Habit[] = [
    { id: id(), month, name: "Su 2L" },
    { id: id(), month, name: "Yürüyüş" },
    { id: id(), month, name: "Kitap" },
  ];
  const checks: HabitCheck[] = [];
  for (let i = 1; i < 12; i++) {
    const d = addDays(t, -i);
    if (d < month) break;
    habits.forEach((h, k) => {
      if ((i + k) % 2 === 0) checks.push({ habit_id: h.id, day: d, user_id: A });
      if ((i + k) % 3 !== 0) checks.push({ habit_id: h.id, day: d, user_id: N });
    });
  }
  const notes: Record<string, string> = { [month]: "Bu ay daha çok yürüyüş, daha az ekran." };

  const visible = (e: Entry) => e.author === uid || e.day < todayISO();

  return {
    demo: true,
    async currentUser() {
      return uid;
    },
    onAuth(cb) {
      authCbs.add(cb);
      return () => authCbs.delete(cb);
    },
    async signIn() {
      uid = A;
      authCbs.forEach((cb) => cb(uid));
      return null;
    },
    async signUp() {
      return this.signIn("", "");
    },
    async signOut() {
      uid = null;
      authCbs.forEach((cb) => cb(null));
    },
    async members() {
      return [
        { user_id: A, name: "Andaç" },
        { user_id: N, name: "Nisa" },
      ];
    },
    async loadMonth(m, from, to) {
      const hs = habits.filter((h) => h.month === m);
      return {
        tasks: tasks.filter((x) => x.day >= from && x.day <= to),
        goals: goals.filter((g) => g.month === m),
        habits: hs,
        checks: checks.filter((c) => hs.some((h) => h.id === c.habit_id)),
        note: notes[m] ?? "",
      };
    },
    async journal() {
      return {
        entries: entries.filter(visible).sort((a, b) => a.day.localeCompare(b.day)),
        written: entries.filter((e) => e.body.trim()).map(({ day, author }) => ({ day, author })),
      };
    },
    async messages() {
      return [...messages];
    },
    async addTask(x) {
      tasks.push({ ...x, id: id(), done: false, created_by: uid! });
      changed("tasks");
    },
    async updateTask(tid, patch) {
      Object.assign(tasks.find((x) => x.id === tid)!, patch);
      changed("tasks");
    },
    async deleteTask(tid) {
      tasks.splice(tasks.findIndex((x) => x.id === tid), 1);
      changed("tasks");
    },
    async saveEntry(day, body, mood) {
      const e = entries.find((x) => x.day === day && x.author === uid);
      if (e) Object.assign(e, { body, mood });
      else entries.push({ day, author: uid!, body, mood, updated_at: "" });
      changed("journal_entries");
    },
    async sendMessage(body, kind) {
      const m = { id: id(), from_user: uid!, body, kind, created_at: new Date().toISOString() };
      messages.push(m);
      changed("messages", m);
    },
    async saveNote(m, body) {
      notes[m] = body;
      changed("month_notes");
    },
    async addGoal(m, title) {
      goals.push({ id: id(), month: m, title, done: false });
      changed("monthly_goals");
    },
    async updateGoal(gid, patch) {
      Object.assign(goals.find((g) => g.id === gid)!, patch);
      changed("monthly_goals");
    },
    async deleteGoal(gid) {
      goals.splice(goals.findIndex((g) => g.id === gid), 1);
      changed("monthly_goals");
    },
    async addHabit(m, name) {
      habits.push({ id: id(), month: m, name });
      changed("habits");
    },
    async deleteHabit(hid) {
      habits.splice(habits.findIndex((h) => h.id === hid), 1);
      changed("habits");
    },
    async setCheck(habit_id, day, on) {
      const i = checks.findIndex((c) => c.habit_id === habit_id && c.day === day && c.user_id === uid);
      if (on && i < 0) checks.push({ habit_id, day, user_id: uid! });
      if (!on && i >= 0) checks.splice(i, 1);
      changed("habit_checks");
    },
    async savePush() {},
    subscribe(cb) {
      subs.add(cb);
      return () => subs.delete(cb);
    },
  };
}
