import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { api } from "./lib/api";
import { accusative, addMonths, isNightTR, monthGrid, monthOf, todayISO } from "./lib/dates";
import type { Entry, Member, Message, MonthData, Table, Written } from "./lib/types";
import { Calendar } from "./components/Calendar";
import { Cats } from "./components/Cats";
import { DaySheet } from "./components/DaySheet";
import { Heart, TabIcon, WobbleDefs } from "./components/Doodles";
import { Journal } from "./components/Journal";
import { Messages } from "./components/Messages";
import { Goals, HabitTracker, MonthBox } from "./components/MonthPanels";
import { Login, Menu, MemoryCard, Nudge, PawLoader, TodayCard } from "./components/Bits";

type View = "takvim" | "ay" | "defter" | "mesaj";
const TABS: { id: View; label: string }[] = [
  { id: "takvim", label: "Takvim" },
  { id: "ay", label: "Ay" },
  { id: "defter", label: "Defter" },
  { id: "mesaj", label: "Mesaj" },
];
const EMPTY: MonthData = { tasks: [], goals: [], habits: [], checks: [], note: "" };
const MONTH_TABLES: Table[] = ["tasks", "month_notes", "monthly_goals", "habits", "habit_checks"];

function useWide() {
  const q = "(min-width: 960px)";
  const [wide, setWide] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const m = matchMedia(q);
    const on = () => setWide(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return wide;
}

function useToday() {
  const [now, setNow] = useState(() => ({ today: todayISO(), night: isNightTR() }));
  useEffect(() => {
    const t = setInterval(() => {
      const next = { today: todayISO(), night: isNightTR() };
      setNow((cur) => (cur.today === next.today && cur.night === next.night ? cur : next));
    }, 30_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

export default function App() {
  const [uid, setUid] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    api.currentUser().then(setUid);
    return api.onAuth(setUid);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <WobbleDefs />
      {uid === undefined ? <div className="login"><PawLoader /></div> : uid ? <Main key={uid} me={uid} /> : <Login />}
    </MotionConfig>
  );
}

function Main({ me }: { me: string }) {
  const wide = useWide();
  const { today, night } = useToday();
  const params = new URLSearchParams(location.search);

  const [view, setView] = useState<View>(params.get("view") === "mesaj" ? "mesaj" : "takvim");
  const [month, setMonth] = useState(() => monthOf(params.get("day") ?? todayISO()));
  const [openDay, setOpenDay] = useState<string | null>(params.get("day"));
  const [members, setMembers] = useState<Member[]>([]);
  const [md, setMd] = useState<MonthData>(EMPTY);
  const [journal, setJournal] = useState<{ entries: Entry[]; written: Written[] }>({ entries: [], written: [] });
  const [messages, setMessages] = useState<Message[]>([]);
  const [journalFocus, setJournalFocus] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [hearts, setHearts] = useState(0);
  const [unread, setUnread] = useState(false);
  const [loadErr, setLoadErr] = useState(false);
  const viewRef = useRef(view);
  viewRef.current = view;

  // adres çubuğundaki ?day / ?view bir kez okunur, sonra temizlenir
  useEffect(() => {
    if (location.search) history.replaceState(null, "", location.pathname);
  }, []);

  const loadMonth = useCallback(async () => {
    const g = monthGrid(month);
    setMd(await api.loadMonth(month, g[0], g[41]));
  }, [month]);
  const loadJournal = useCallback(async () => setJournal(await api.journal()), []);
  const loadMessages = useCallback(async () => setMessages(await api.messages()), []);
  const loadAll = useCallback(() => {
    Promise.all([api.members().then(setMembers), loadMonth(), loadJournal(), loadMessages()])
      .then(() => setLoadErr(false))
      .catch(() => setLoadErr(true));
  }, [loadMonth, loadJournal, loadMessages]);

  useEffect(() => {
    loadMonth().catch(() => setLoadErr(true));
  }, [loadMonth]);
  useEffect(() => {
    loadAll();
    const onVis = () => document.visibilityState === "visible" && loadAll();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // gece yarısı: mühürler açılır
  useEffect(() => {
    loadJournal().catch(() => {});
  }, [today, loadJournal]);

  const showToast = useCallback((t: string) => {
    setToast(t);
    setTimeout(() => setToast((cur) => (cur === t ? null : cur)), 2800);
  }, []);

  // canlı senkron
  const timers = useRef<Record<string, number>>({});
  useEffect(() => {
    const later = (key: string, fn: () => Promise<unknown>) => {
      clearTimeout(timers.current[key]);
      timers.current[key] = window.setTimeout(() => fn().catch(() => {}), 250);
    };
    return api.subscribe((table, row) => {
      if (MONTH_TABLES.includes(table)) later("month", loadMonth);
      if (table === "journal_entries") later("journal", loadJournal);
      if (table === "messages") {
        later("messages", loadMessages);
        if (row.from_user && row.from_user !== me) {
          setHearts(Date.now());
          if (viewRef.current !== "mesaj") setUnread(true);
        }
      }
    });
  }, [me, loadMonth, loadJournal, loadMessages]);

  // bildirime tıklanınca servis çalışanı buraya haber verir
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.data?.type !== "open") return;
      const p = new URL(e.data.url).searchParams;
      const day = p.get("day");
      if (day) {
        setMonth(monthOf(day));
        setView("takvim");
        setOpenDay(day);
      } else if (p.get("view") === "mesaj") setView("mesaj");
    };
    navigator.serviceWorker?.addEventListener("message", onMsg);
    return () => navigator.serviceWorker?.removeEventListener("message", onMsg);
  }, []);

  useEffect(() => {
    if (view === "mesaj") setUnread(false);
  }, [view]);

  const meMember = members.find((m) => m.user_id === me);
  const partner = members.find((m) => m.user_id !== me);

  const openJournal = (day: string) => {
    setOpenDay(null);
    setJournalFocus(day);
    setView("defter");
  };
  const poke = (p: Member) => {
    api.sendMessage("dürt", "poke").then(
      () => showToast(`${accusative(p.name)} dürttün`),
      () => showToast("Gönderilemedi. Bağlantını kontrol et."),
    );
  };
  const nav = (n: -1 | 0 | 1) => setMonth(n === 0 ? monthOf(today) : addMonths(month, n));

  if (members.length > 0 && !meMember) {
    return (
      <main className="login">
        <div className="box" style={{ width: "min(380px, 100%)", display: "grid", gap: 14 }}>
          <p style={{ margin: 0, fontWeight: 700 }}>Bu defter iki kişilik ve iki kişi de kayıtlı.</p>
          <button className="btn" onClick={() => api.signOut()}>Çıkış yap</button>
        </div>
      </main>
    );
  }

  const v: View = wide && view === "ay" ? "takvim" : view;
  const sticker = (i: number) => ({
    initial: { opacity: 0, y: 14, rotate: i % 2 ? 1.2 : -1.2 },
    animate: { opacity: 1, y: 0, rotate: 0 },
    transition: { type: "spring" as const, stiffness: 260, damping: 24, delay: 0.05 + i * 0.07 },
  });

  const calendar = (
    <Calendar month={month} today={today} tasks={md.tasks} written={journal.written} entries={journal.entries} members={members} onOpenDay={setOpenDay} />
  );
  const mineToday = md.tasks.filter((t) => t.day === today && (t.assignee === me || t.assignee === null));
  const cheer = mineToday.length > 0 && mineToday.every((t) => t.done);
  const cats = <Cats members={members} me={me} hearts={hearts} night={night} cheer={cheer} onPoke={poke} />;
  const memory = <MemoryCard entries={journal.entries} members={members} today={today} onOpen={openJournal} />;

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          bizim takvim
          {api.demo && <span className="demo-note">örnek veri, kaydedilmez</span>}
        </div>
        <nav className="nav" aria-label="Bölümler">
          {TABS.filter((t) => t.id !== "ay").map((t) => (
            <button key={t.id} aria-current={v === t.id ? "page" : undefined} onClick={() => setView(t.id)}>
              {t.label}
              {t.id === "mesaj" && unread && <span className="badge" aria-label="yeni mesaj" />}
            </button>
          ))}
        </nav>
        <div style={{ position: "relative" }}>
          <button className="me-btn" onClick={() => setMenu((x) => !x)} aria-expanded={menu} aria-label="Ayarlar">
            {meMember?.name.slice(0, 1) ?? "·"}
          </button>
          <AnimatePresence>{menu && meMember && <Menu me={meMember} onClose={() => setMenu(false)} />}</AnimatePresence>
        </div>
      </header>

      {loadErr && <p className="err" role="alert" style={{ marginBottom: 12 }}>Veriler yüklenemedi. İnternet bağlantını kontrol et, sayfa geri gelince kendini yeniler.</p>}

      <main>
        {v === "takvim" && members.length > 0 && <Nudge me={me} members={members} />}
        {v === "takvim" && wide && (
          <div className="board">
            <motion.div className="a-month" {...sticker(0)}>
              <MonthBox month={month} note={md.note} onNav={nav} showNote />
            </motion.div>
            <motion.div className="a-habits" {...sticker(1)}>
              <HabitTracker month={month} today={today} habits={md.habits} checks={md.checks} members={members} me={me} />
            </motion.div>
            <motion.div className="a-cal" {...sticker(2)}>{calendar}</motion.div>
            <motion.aside className="a-side" {...sticker(3)}>
              <Goals month={month} goals={md.goals} />
              {cats}
              {memory}
            </motion.aside>
          </div>
        )}

        {v === "takvim" && !wide && (
          <div className="stack">
            <motion.div {...sticker(0)}>
              <MonthBox month={month} note={md.note} onNav={nav} showNote={false} />
            </motion.div>
            <motion.div {...sticker(1)}>{calendar}</motion.div>
            {monthOf(today) === month && (
              <motion.div {...sticker(2)}>
                <TodayCard today={today} tasks={md.tasks} members={members} onOpenDay={setOpenDay} />
              </motion.div>
            )}
            <motion.div {...sticker(3)}>{cats}</motion.div>
            <motion.div {...sticker(4)}>{memory}</motion.div>
          </div>
        )}

        {v === "ay" && (
          <div className="stack">
            <motion.div {...sticker(0)}>
              <MonthBox month={month} note={md.note} onNav={nav} showNote />
            </motion.div>
            <motion.div {...sticker(1)}>
              <HabitTracker month={month} today={today} habits={md.habits} checks={md.checks} members={members} me={me} />
            </motion.div>
            <motion.div {...sticker(2)}>
              <Goals month={month} goals={md.goals} />
            </motion.div>
          </div>
        )}

        {v === "defter" && (
          <Journal today={today} me={me} members={members} entries={journal.entries} written={journal.written} focusDay={journalFocus} wide={wide} />
        )}

        {v === "mesaj" && <Messages messages={messages} members={members} me={me} />}
      </main>

      <nav className="tabbar" aria-label="Bölümler">
        {TABS.map((t) => (
          <button key={t.id} aria-current={v === t.id ? "page" : undefined} onClick={() => setView(t.id)}>
            <TabIcon name={t.id} />
            {t.label}
            {t.id === "mesaj" && unread && <span className="badge" aria-label="yeni mesaj" />}
          </button>
        ))}
      </nav>

      <AnimatePresence>
        {openDay && (
          <DaySheet
            key={openDay}
            day={openDay}
            today={today}
            tasks={md.tasks}
            members={members}
            me={me}
            wide={wide}
            onClose={() => setOpenDay(null)}
            onOpenJournal={openJournal}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div className="box toast" role="status" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }}>
            <Heart size={16} />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
      {partner === undefined && members.length === 1 && (
        <p className="hint" style={{ marginTop: 20 }}>Nisa henüz kayıt olmadı. O da aynı adresten hesap oluşturunca defter ikinizin olur.</p>
      )}
    </div>
  );
}
