import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { api } from "../lib/api";
import { enablePush, isIOS, pushState, type PushState } from "../lib/push";
import { shortDay, timeOf } from "../lib/dates";
import type { Entry, Member, Task } from "../lib/types";
import { CheckMark, Bell } from "./Doodles";
import { coatOf, Couple, Kitty } from "./Kitty";

// ---------- geçmişte bugün ----------
export function MemoryCard({ entries, members, today, onOpen }: { entries: Entry[]; members: Member[]; today: string; onOpen: (day: string) => void }) {
  const past = entries.filter((e) => e.day < today && e.body.trim());
  // önce geçmiş ayların/yılların aynı günü; yoksa güne göre sabit bir rastgele seçim
  const same = past.filter((e) => e.day.slice(8) === today.slice(8));
  const pool = same.length ? same : past;
  const seed = [...today].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  const pick = pool.length ? pool[seed % pool.length] : null;
  const who = pick ? members.find((m) => m.user_id === pick.author)?.name : "";

  return (
    <section className="box memory">
      <div className="box-head">
        <span className="label">Geçmişte bugün</span>
      </div>
      {pick ? (
        <>
          <div className="meta">
            <Kitty coat={coatOf(pick.author, members)} face="smile" head size={26} />
            {shortDay(pick.day)} · {who} yazmış
          </div>
          <blockquote>{pick.body}</blockquote>
          <button className="link" onClick={() => onOpen(pick.day)}>Defterde aç</button>
        </>
      ) : (
        <div className="empty-cat" style={{ justifyItems: "start", textAlign: "left" }}>
          <p className="empty">İlk günlüklerinizi yazınca eski günlerden bir anı burada belirecek.</p>
        </div>
      )}
    </section>
  );
}

// ---------- giriş ----------
export function Login() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const r = mode === "in" ? await api.signIn(email.trim(), pw) : await api.signUp(email.trim(), pw, name.trim());
    setBusy(false);
    if (r) setMsg(r);
  };

  return (
    <main className="login">
      <motion.form className="box" onSubmit={submit} initial={{ y: 20, opacity: 0, rotate: -1.5 }} animate={{ y: 0, opacity: 1, rotate: 0 }}>
        <div style={{ display: "grid", placeItems: "center" }}><Couple kind="hug" size={210} /></div>
        <h1>bizim takvim</h1>
        <p className="lead">Andaç ile Nisa'nın defteri</p>
        {mode === "up" && (
          <label>
            Adın
            <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={30} autoComplete="given-name" />
          </label>
        )}
        <label>
          E-posta
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </label>
        <label>
          Şifre
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} required minLength={6} autoComplete={mode === "in" ? "current-password" : "new-password"} />
        </label>
        {msg && <p className="err" role="alert">{msg}</p>}
        <button className="btn ink" disabled={busy}>{busy ? "Bekle…" : mode === "in" ? "Giriş yap" : "Hesap oluştur"}</button>
        <button type="button" className="link" style={{ justifySelf: "center", fontSize: 14 }} onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(""); }}>
          {mode === "in" ? "Hesabın yok mu? Hesap oluştur" : "Hesabın var mı? Giriş yap"}
        </button>
      </motion.form>
    </main>
  );
}

// ---------- ayarlar menüsü ----------
const PUSH_TEXT: Record<PushState, string> = {
  on: "Bildirimler açık",
  off: "Bildirimler kapalı",
  denied: "Bildirimlere izin verilmedi. Telefonun ya da tarayıcının ayarlarından izin ver.",
  "install-first": "iPhone'da bildirim için önce Safari'de Paylaş → Ana Ekrana Ekle, sonra uygulamayı ana ekrandan aç.",
  unsupported: "Bu tarayıcı bildirim desteklemiyor.",
};

export function Menu({ me, onClose }: { me: Member; onClose: () => void }) {
  const [state, setState] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    pushState().then(setState);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const turnOn = async () => {
    setBusy(true);
    try {
      setState(await enablePush());
    } catch {
      setState("unsupported");
    }
    setBusy(false);
  };

  return (
    <motion.div className="box menu" role="dialog" aria-label="Ayarlar" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
      <div className="row"><strong>{me.name}</strong>{api.demo && <span className="demo-note">örnek veri</span>}</div>
      <div className="row">
        <span>{state ? PUSH_TEXT[state] : "…"}</span>
        {state === "off" && <button className="btn small ink" onClick={turnOn} disabled={busy}>{busy ? "…" : "Aç"}</button>}
      </div>
      {state === "on" && isIOS() && <p>Sessize alma ve odak modları bildirimleri gizleyebilir.</p>}
      <div className="row">
        <span />
        <button className="btn small" onClick={() => api.signOut()}>Çıkış yap</button>
      </div>
    </motion.div>
  );
}

// ---------- yükleniyor: pati izleri ----------
export function PawLoader() {
  return (
    <div className="paws" role="status" aria-label="Yükleniyor">
      {[0, 1, 2].map((i) => (
        <motion.svg key={i} viewBox="0 0 24 24" width="26" height="26" initial={{ opacity: 0, y: 4 }} animate={{ opacity: [0, 1, 1, 0], y: 0 }} transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.25 }} style={{ rotate: i % 2 ? 12 : -12 }}>
          <ellipse cx="12" cy="15.5" rx="5.2" ry="4.4" fill="currentColor" />
          <circle cx="6" cy="9.5" r="2.2" fill="currentColor" />
          <circle cx="10" cy="6" r="2.3" fill="currentColor" />
          <circle cx="14.5" cy="6" r="2.3" fill="currentColor" />
          <circle cx="18.3" cy="9.5" r="2.2" fill="currentColor" />
        </motion.svg>
      ))}
    </div>
  );
}

// ---------- bildirim / ana ekran hatırlatması ----------
const NUDGE_KEY = "hatirlatma-kapatildi";
export function Nudge({ me, members }: { me: string; members: Member[] }) {
  const [state, setState] = useState<PushState | null>(null);
  const [hidden, setHidden] = useState(() => {
    try {
      return localStorage.getItem(NUDGE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!api.demo) pushState().then(setState);
  }, []);
  const hide = () => {
    setHidden(true);
    try {
      localStorage.setItem(NUDGE_KEY, "1");
    } catch {
      /* önemli değil */
    }
  };
  if (hidden || (state !== "off" && state !== "install-first")) return null;
  const turnOn = async () => {
    setBusy(true);
    const r = await enablePush().catch(() => "unsupported" as PushState);
    setBusy(false);
    setState(r);
    if (r === "on") hide();
  };
  return (
    <motion.section className="box nudge" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
      <Kitty coat={coatOf(me, members)} face="wow" extras={["bang"]} head size={52} />
      <div className="nudge-text">
        {state === "install-first" ? (
          <>
            <strong>Bildirimler için ana ekrana ekle</strong>
            <span>Safari'de Paylaş → Ana Ekrana Ekle, sonra ikondan aç.</span>
          </>
        ) : (
          <>
            <strong>Hatırlatmalar telefonuna gelsin mi?</strong>
            <span>İş saati gelince ve {isIOS() ? "mesaj gelince" : "dürtülünce"} haber veririm.</span>
          </>
        )}
      </div>
      <div className="nudge-actions">
        {state === "off" && <button className="btn small ink" onClick={turnOn} disabled={busy}>{busy ? "…" : "Bildirimleri aç"}</button>}
        <button className="btn small" onClick={hide}>{state === "off" ? "Sonra" : "Tamam"}</button>
      </div>
    </motion.section>
  );
}

// ---------- telefonda "Bugün" kartı ----------
export function TodayCard({ today, tasks, members, onOpenDay }: { today: string; tasks: Task[]; members: Member[]; onOpenDay: (d: string) => void }) {
  const list = tasks.filter((t) => t.day === today);
  const done = list.filter((t) => t.done).length;
  const [title, setTitle] = useState("");
  const nameOf = (id: string | null) => (id ? members.find((m) => m.user_id === id)?.name ?? "" : "İkimiz");
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const v = title.trim();
    if (!v) return;
    api.addTask({ day: today, title: v, assignee: null, remind_at: null, notify_partner: false });
    setTitle("");
  };
  return (
    <section className="box today-card">
      <div className="box-head">
        <span className="label">Bugün</span>
        <button className="link" style={{ fontSize: 13 }} onClick={() => onOpenDay(today)}>
          {list.length ? `${done}/${list.length} bitti · aç` : "Günü aç"}
        </button>
      </div>
      {list.length > 0 && (
        <ul className="tasks">
          {list.map((t) => (
            <li key={t.id} className={`task${t.done ? " done" : ""}`}>
              <button className="checkbox" onClick={() => api.updateTask(t.id, { done: !t.done })} aria-pressed={t.done} aria-label={t.title}>
                <CheckMark on={t.done} />
              </button>
              <div className="body">
                <div className="title">{t.title}</div>
                <div className="meta">
                  <span>{nameOf(t.assignee)}</span>
                  {t.remind_at && <span className="rem"><Bell /> {timeOf(t.remind_at)}</span>}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <form className="add-row" onSubmit={add}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Bugüne hızlı iş ekle…" maxLength={200} aria-label="Bugüne hızlı iş ekle" />
        <button className="btn small" disabled={!title.trim()}>Ekle</button>
      </form>
    </section>
  );
}
