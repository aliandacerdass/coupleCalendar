import { useState } from "react";
import { useAutosave } from "../lib/useAutosave";
import { api } from "../lib/api";
import { daysInMonth, iso, monthName, yearOf } from "../lib/dates";
import type { Goal, Habit, HabitCheck, Member } from "../lib/types";
import { CheckMark, HalfCell } from "./Doodles";

// ---------- AY kutusu ----------
export function MonthBox({ month, note, onNav, showNote }: { month: string; note: string; onNav: (n: -1 | 0 | 1) => void; showNote: boolean }) {
  return (
    <section className="box a-month">
      <div className="box-head">
        <span className="label">Ay</span>
        <div className="circles">
          <button onClick={() => onNav(-1)} aria-label="Önceki ay">‹</button>
          <button onClick={() => onNav(0)} aria-label="Bu aya dön">•</button>
          <button onClick={() => onNav(1)} aria-label="Sonraki ay">›</button>
        </div>
      </div>
      <h1 className="month-name">{monthName(month)}</h1>
      <div className="month-year">{yearOf(month)}</div>
      {showNote && <MonthNote key={month} month={month} initial={note} />}
    </section>
  );
}

function MonthNote({ month, initial }: { month: string; initial: string }) {
  const [v, setV] = useState(initial);
  useAutosave(v, (body) => api.saveNote(month, body));
  return (
    <>
      <label className="sr" htmlFor="month-note">Bu ayın notu</label>
      <textarea id="month-note" className="lined" rows={4} value={v} onChange={(e) => setV(e.target.value)} placeholder="Bu ayın notu…" style={{ marginTop: 10 }} />
    </>
  );
}

// ---------- alışkanlıklar ----------
export function HabitTracker({ month, today, habits, checks, members, me }: { month: string; today: string; habits: Habit[]; checks: HabitCheck[]; members: Member[]; me: string }) {
  const n = daysInMonth(month);
  const [y, m] = month.split("-").map(Number);
  const days = Array.from({ length: n }, (_, i) => iso(y, m, i + 1));
  const [first, second] = members;
  const has = (h: string, d: string, u?: string) => !!u && checks.some((c) => c.habit_id === h && c.day === d && c.user_id === u);
  const [name, setName] = useState("");
  const [armed, setArmed] = useState<string | null>(null);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const v = name.trim();
    if (!v) return;
    api.addHabit(month, v);
    setName("");
  };

  return (
    <section className="box a-habits">
      <div className="box-head">
        <span className="label">Alışkanlıklar</span>
      </div>
      <div className="habits-scroll">
        <table className="habits-table">
          <thead>
            <tr>
              <th className="habit-name" scope="col"><span className="sr">Alışkanlık</span></th>
              {days.map((d, i) => (
                <th key={d} scope="col" className={d === today ? "today" : undefined}>{String(i + 1).padStart(2, "0")}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {habits.map((h) => (
              <tr key={h.id}>
                <td className="habit-name" title={h.name}>
                  {h.name}
                  <button
                    className={`x${armed === h.id ? " armed" : ""}`}
                    onClick={() => (armed === h.id ? api.deleteHabit(h.id) : setArmed(h.id))}
                    onBlur={() => setArmed(null)}
                    aria-label={`${h.name} alışkanlığını sil`}
                  >
                    {armed === h.id ? "sil" : "×"}
                  </button>
                </td>
                {days.map((d) => {
                  const a = has(h.id, d, first?.user_id);
                  const b = has(h.id, d, second?.user_id);
                  const mine = has(h.id, d, me);
                  return (
                    <td key={d}>
                      <button
                        className="hcell"
                        disabled={d > today}
                        onClick={() => api.setCheck(h.id, d, !mine)}
                        aria-pressed={mine}
                        aria-label={`${h.name}, ${Number(d.slice(8))}. gün`}
                      >
                        <HalfCell a={a} b={b} />
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {habits.length === 0 && <p className="empty-note">Birlikte takip edeceğiniz bir alışkanlık ekleyin. Her gün kendi yarınızı işaretlersiniz.</p>}
      <div className="legend">
        {first && <span><HalfCell a b={false} />{first.name}</span>}
        {second && <span><HalfCell a={false} b />{second.name}</span>}
        <span><HalfCell a b />ikiniz de</span>
      </div>
      <form className="add-row" onSubmit={add}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Yeni alışkanlık (ör. su 2L)" maxLength={40} aria-label="Yeni alışkanlık" />
        <button className="btn small" disabled={!name.trim()}>Ekle</button>
      </form>
    </section>
  );
}

// ---------- aylık hedefler ----------
export function Goals({ month, goals }: { month: string; goals: Goal[] }) {
  const [title, setTitle] = useState("");
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const v = title.trim();
    if (!v) return;
    api.addGoal(month, v);
    setTitle("");
  };
  return (
    <section className="box">
      <div className="box-head">
        <span className="label">Bu ayın hedefleri</span>
      </div>
      <ul className="goals">
        {goals.map((g) => (
          <li key={g.id} className={`goal${g.done ? " done" : ""}`}>
            <button className="checkbox" onClick={() => api.updateGoal(g.id, { done: !g.done })} aria-pressed={g.done} aria-label={g.title}>
              <CheckMark on={g.done} />
            </button>
            <span className="t">{g.title}</span>
            <button className="del" onClick={() => api.deleteGoal(g.id)} aria-label={`${g.title} hedefini sil`}>×</button>
          </li>
        ))}
      </ul>
      <form className="add-row" onSubmit={add}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Yeni hedef…" maxLength={120} aria-label="Yeni hedef" />
        <button className="btn small" disabled={!title.trim()}>Ekle</button>
      </form>
    </section>
  );
}
