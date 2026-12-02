import { useEffect, useState } from "react";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import { api } from "../lib/api";
import { dative, longDay, timeOf, toRemindAt } from "../lib/dates";
import type { Member, Task } from "../lib/types";
import { Bell, CheckMark, Pen } from "./Doodles";
import { coatOf, Kitty } from "./Kitty";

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

const QUICK_TIMES = ["09:00", "12:00", "18:00", "21:00"];

export function DaySheet({ day, today, tasks, members, me, wide, onClose, onOpenJournal }: Props) {
  const partner = members.find((m) => m.user_id !== me);
  const nameOf = (id: string | null) => (id ? members.find((m) => m.user_id === id)?.name ?? "" : "İkimiz");
  const list = tasks.filter((t) => t.day === day);
  const [editing, setEditing] = useState<string | null>(null);
  const drag = useDragControls();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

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
              <AnimatePresence initial={false}>
                {list.map((t) =>
                  editing === t.id ? (
                    <motion.li key={t.id} layout className="task editing" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <TaskFields
                        day={day}
                        me={me}
                        partner={partner}
                        initial={t}
                        submitLabel="Kaydet"
                        onSubmit={async (v) => {
                          await api.updateTask(t.id, { title: v.title, assignee: v.assignee, remind_at: v.remind_at });
                          setEditing(null);
                        }}
                        onCancel={() => setEditing(null)}
                      />
                    </motion.li>
                  ) : (
                    <motion.li key={t.id} layout className={`task${t.done ? " done" : ""}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }}>
                      <button className="checkbox" onClick={() => api.updateTask(t.id, { done: !t.done })} aria-pressed={t.done} aria-label={`${t.title}: ${t.done ? "yapılmadı olarak işaretle" : "yapıldı olarak işaretle"}`}>
                        <CheckMark on={t.done} />
                      </button>
                      <button className="body" onClick={() => setEditing(t.id)} aria-label={`${t.title} işini düzenle`}>
                        <div className="title">{t.title}</div>
                        <div className="meta">
                          <span>{nameOf(t.assignee)}</span>
                          {t.remind_at && <span className="rem"><Bell /> {timeOf(t.remind_at)}</span>}
                          {t.created_by !== me && <span>{nameOf(t.created_by)} ekledi</span>}
                        </div>
                      </button>
                      <button className="edit" onClick={() => setEditing(t.id)} aria-hidden="true" tabIndex={-1}><Pen /></button>
                      <button className="del" onClick={() => api.deleteTask(t.id)} aria-label={`${t.title} işini sil`}>×</button>
                    </motion.li>
                  ),
                )}
              </AnimatePresence>
            </ul>
          ) : (
            <div className="empty-cat">
              <Kitty coat={coatOf(me, members)} face="dot" extras={["question"]} head size={70} />
              <p className="empty-note">Bu güne henüz iş yok. Aşağıya yaz, ikiniz de görürsünüz.</p>
            </div>
          )}

          <TaskFields
            day={day}
            me={me}
            partner={partner}
            submitLabel="İşi ekle"
            withTell
            onSubmit={(v) => api.addTask({ day, ...v })}
          />
        </div>

        <footer className="sheet-foot">
          <span className="empty-note" style={{ fontSize: 13 }}>{day > today ? "Günlük o gün gelince yazılır." : "Akşam olunca günü buraya yazın."}</span>
          {day <= today && <button className="btn" onClick={() => onOpenJournal(day)}>Günlüğü aç</button>}
        </footer>
      </motion.aside>
    </>
  );
}

type Values = { title: string; assignee: string | null; remind_at: string | null; notify_partner: boolean };

/** İş ekleme ve düzenleme formu (aynı alanlar) */
function TaskFields({ day, me, partner, initial, submitLabel, withTell = false, onSubmit, onCancel }: {
  day: string;
  me: string;
  partner?: Member;
  initial?: Task;
  submitLabel: string;
  withTell?: boolean;
  onSubmit: (v: Values) => Promise<void>;
  onCancel?: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [assignee, setAssignee] = useState<string | null>(initial ? initial.assignee : null);
  const [time, setTime] = useState(initial?.remind_at ? timeOf(initial.remind_at) : "");
  const [tell, setTell] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const idp = initial ? `e-${initial.id}` : "new";

  const who: { id: string | null; label: string }[] = [
    { id: me, label: "Ben" },
    ...(partner ? [{ id: partner.user_id, label: partner.name }] : []),
    { id: null, label: "İkimiz" },
  ];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = title.trim();
    if (!v) return;
    setBusy(true);
    setErr("");
    try {
      await onSubmit({ title: v, assignee, remind_at: time ? toRemindAt(day, time) : null, notify_partner: tell });
      if (!initial) {
        setTitle("");
        setTime("");
        setTell(false);
      }
    } catch {
      setErr("Kaydedilemedi. İnternet bağlantını kontrol edip tekrar dene.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <label className="sr" htmlFor={`${idp}-title`}>{initial ? "İşin adı" : "Yeni iş"}</label>
      <input id={`${idp}-title`} className="title-in" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Yeni iş…" maxLength={200} autoComplete="off" autoFocus={!!initial} />
      <div>
        <div className="field-label" id={`${idp}-who`}>Kimin işi</div>
        <div className="seg" role="group" aria-labelledby={`${idp}-who`}>
          {who.map((w) => (
            <button type="button" key={w.label} aria-pressed={assignee === w.id} onClick={() => setAssignee(w.id)}>{w.label}</button>
          ))}
        </div>
      </div>
      <div>
        <div className="field-label" id={`${idp}-time`}>Hatırlat</div>
        <div className="chips" role="group" aria-labelledby={`${idp}-time`}>
          <button type="button" className="chip" aria-pressed={!time} onClick={() => setTime("")}>Yok</button>
          {QUICK_TIMES.map((q) => (
            <button type="button" key={q} className="chip" aria-pressed={time === q} onClick={() => setTime(q)}>{q}</button>
          ))}
          <input type="time" className="time-in" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Başka saat" />
        </div>
      </div>
      {withTell && partner && (
        <label className="toggle">
          <input type="checkbox" checked={tell} onChange={(e) => setTell(e.target.checked)} />
          <span className="box-mini">{tell && <svg viewBox="0 0 12 12" width="12" height="12"><path d="M2 6.5l2.5 2.5L10 3" fill="none" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" /></svg>}</span>
          {dative(partner.name)} hemen haber ver
        </label>
      )}
      {err && <p className="err" role="alert">{err}</p>}
      <div className="row-wrap" style={{ gap: 10 }}>
        <button className="btn ink" disabled={!title.trim() || busy}>{busy ? "Kaydediliyor…" : submitLabel}</button>
        {onCancel && <button type="button" className="btn" onClick={onCancel}>Vazgeç</button>}
      </div>
    </form>
  );
}
