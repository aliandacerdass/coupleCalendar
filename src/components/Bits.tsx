import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { api } from "../lib/api";
import { enablePush, isIOS, pushState, type PushState } from "../lib/push";
import { shortDay } from "../lib/dates";
import type { Entry, Member } from "../lib/types";
import { Cats } from "./Cats";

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
          <div className="meta">{shortDay(pick.day)} · {who} yazmış</div>
          <blockquote>{pick.body}</blockquote>
          <button className="link" onClick={() => onOpen(pick.day)}>Defterde aç</button>
        </>
      ) : (
        <p className="empty">İlk günlüklerinizi yazınca eski günlerden bir anı burada belirecek.</p>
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
        <Cats members={[{ user_id: "a", name: "" }, { user_id: "b", name: "" }]} me="a" hearts={0} size={80} />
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
