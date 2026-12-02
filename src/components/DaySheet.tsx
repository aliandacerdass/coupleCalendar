import { useEffect, useState } from "react";
import { motion, useDragControls } from "motion/react";
import { api } from "../lib/api";
import { dative, longDay, timeOf, toRemindAt } from "../lib/dates";
import type { Member, Task } from "../lib/types";
import { Bell, CheckMark } from "./Doodles";

type Props = {
  day: string;
  today: string;
  tasks: Task[];
  members: Member[];
  me: string;
  wide: boolean;
  onClose: () => void;
  onOpenJournal: (day: string) => void;
};

export function DaySheet({ day, today, tasks, members, me, wide, onClose, onOpenJournal }: Props) {
  const partner = members.find((m) => m.user_id !== me);
  const nameOf = (id: string | null) => (id ? members.find((m) => m.user_id === id)?.name ?? "" : "İkimiz");
  const list = tasks.filter((t) => t.day === day);

  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState<string | null>(null);
  const [time, setTime] = useState("");
  const [tell, setTell] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const drag = useDragControls();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = title.trim();
    if (!v) return;
    setBusy(true);
    setErr("");
    try {
      await api.addTask({ day, title: v, assignee, remind_at: time ? toRemindAt(day, time) : null, notify_partner: tell });
      setTitle("");
      setTime("");
      setTell(false);
    } catch {
      setErr("Kaydedilemedi. İnternet bağlantını kontrol edip tekrar dene.");
    } finally {
      setBusy(false);
    }
  };

  const who: { id: string | null; label: string }[] = [
    { id: me, label: "Ben" },
    ...(partner ? [{ id: partner.user_id, label: partner.name }] : []),
    { id: null, label: "İkimiz" },
  ];

  return (
    <>
      <motion.div className="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.aside
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        initial={wide ? { x: "100%" } : { y: "100%" }}
        animate={wide ? { x: 0 } : { y: 0 }}
        exit={wide ? { x: "100%" } : { y: "100%" }}
        transition={{ type: "spring", stiffness: 380, damping: 36 }}
        drag={wide ? false : "y"}
        dragControls={drag}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.6 }}
        onDragEnd={(_, i) => i.offset.y > 110 && onClose()}
      >
        <div className="grabber" aria-hidden="true" onPointerDown={(e) => drag.start(e)} />
        <header className="sheet-head">
          <div>
            <h2 id="sheet-title">{longDay(day)}</h2>
            <div className="sub">{day === today ? "Bugün" : day < today ? "Geçmiş gün" : "İleride"} · {list.length ? `${list.length} iş` : "iş yok"}</div>
          </div>
          <button className="close" onClick={onClose} aria-label="Kapat">✕</button>
        </header>

        <div className="sheet-body">
          {list.length > 0 ? (
            <ul className="tasks">
              {list.map((t) => (
                <motion.li key={t.id} layout className={`task${t.done ? " done" : ""}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                  <button className="checkbox" onClick={() => api.updateTask(t.id, { done: !t.done })} aria-pressed={t.done} aria-label={`${t.title}: ${t.done ? "yapılmadı olarak işaretle" : "yapıldı olarak işaretle"}`}>
                    <CheckMark on={t.done} />
                  </button>
                  <div className="body">
                    <div className="title">{t.title}</div>
                    <div className="meta">
                      <span>{nameOf(t.assignee)}</span>
                      {t.remind_at && <span className="rem"><Bell /> {timeOf(t.remind_at)}</span>}
                      {t.created_by !== me && <span>{nameOf(t.created_by)} ekledi</span>}
                    </div>
                  </div>
                  <button className="del" onClick={() => api.deleteTask(t.id)} aria-label={`${t.title} işini sil`}>×</button>
                </motion.li>
              ))}
            </ul>
          ) : (
            <p className="empty-note">Bu güne henüz iş yok. Aşağıya yaz, ikiniz de görürsünüz.</p>
          )}

          <form className="form" onSubmit={add}>
            <label className="sr" htmlFor="task-title">Yeni iş</label>
            <input id="task-title" className="title-in" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Yeni iş…" maxLength={200} autoComplete="off" />
            <div className="row-wrap">
              <div>
                <div className="field-label" id="who-label">Kimin işi</div>
                <div className="seg" role="group" aria-labelledby="who-label">
                  {who.map((w) => (
                    <button type="button" key={w.label} aria-pressed={assignee === w.id} onClick={() => setAssignee(w.id)}>{w.label}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="task-time" style={{ display: "block" }}>Hatırlat</label>
                <input id="task-time" type="time" className="time-in" value={time} onChange={(e) => setTime(e.target.value)} />
              </div>
            </div>
            {partner && (
              <label className="toggle">
                <input type="checkbox" checked={tell} onChange={(e) => setTell(e.target.checked)} />
                <span className="box-mini">{tell && <svg viewBox="0 0 12 12" width="12" height="12"><path d="M2 6.5l2.5 2.5L10 3" fill="none" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" /></svg>}</span>
                {dative(partner.name)} hemen haber ver
              </label>
            )}
            {err && <p className="err" role="alert">{err}</p>}
            <div>
              <button className="btn ink" disabled={!title.trim() || busy}>{busy ? "Ekleniyor…" : "İşi ekle"}</button>
            </div>
          </form>
        </div>

        <footer className="sheet-foot">
          <span className="empty-note" style={{ fontSize: 13 }}>{day > today ? "Günlük o gün gelince yazılır." : "Akşam olunca günü buraya yazın."}</span>
          {day <= today && <button className="btn" onClick={() => onOpenJournal(day)}>Günlüğü aç</button>}
        </footer>
      </motion.aside>
    </>
  );
}
