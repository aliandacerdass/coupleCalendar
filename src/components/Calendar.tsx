import { motion } from "motion/react";
import { dayNum, longDay, monthGrid, monthOf, timeOf, WEEKDAY_SHORT, WEEKDAYS } from "../lib/dates";
import type { Entry, Member, Task, Written } from "../lib/types";
import { coatOf, Kitty, moodOf } from "./Kitty";
import { Pen, ScribbleCircle } from "./Doodles";

// gün etiketleri elle yapıştırılmış gibi hafif eğik
const TILT = [-2, 1.5, -1, 2, -1.5, 1, -2.5];

type Props = {
  month: string;
  today: string;
  tasks: Task[];
  written: Written[];
  entries: Entry[];
  members: Member[];
  onOpenDay: (day: string) => void;
};

export function Calendar({ month, today, tasks, written, entries, members, onOpenDay }: Props) {
  const days = monthGrid(month);
  const byDay = new Map<string, Task[]>();
  for (const t of tasks) byDay.set(t.day, [...(byDay.get(t.day) ?? []), t]);
  const nameOf = (id: string) => members.find((m) => m.user_id === id)?.name ?? "";

  // gün adına basınca: bu haftanın o günü (bugün bu aydaysa), yoksa ayın ilk o günü
  const openWeekday = (i: number) => {
    const thisWeek = days.findIndex((d) => d === today);
    const target =
      monthOf(today) === month && thisWeek >= 0
        ? days[thisWeek - (thisWeek % 7) + i]
        : days.find((d, k) => k % 7 === i && monthOf(d) === month)!;
    onOpenDay(target);
  };

  return (
    <div>
      <div className="weekdays">
        {WEEKDAY_SHORT.map((w, i) => (
          <button
            key={w}
            className={`wd${i >= 5 ? " weekend" : ""}`}
            style={{ ["--r" as string]: `${TILT[i]}deg` }}
            onClick={() => openWeekday(i)}
            aria-label={`${WEEKDAYS[i]} gününü aç`}
          >
            {w}
          </button>
        ))}
      </div>
      <div className="grid">
        {days.map((d, i) => {
          const list = byDay.get(d) ?? [];
          const who = written.filter((w) => w.day === d).map((w) => nameOf(w.author));
          const moods = entries.filter((e) => e.day === d && moodOf(e.mood));
          const isToday = d === today;
          return (
            <motion.button
              key={d}
              className={`cell${monthOf(d) !== month ? " out" : ""}${isToday ? " today" : ""}`}
              onClick={() => onOpenDay(d)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15 + (i % 7) * 0.02 + Math.floor(i / 7) * 0.03, duration: 0.25 }}
              aria-label={`${longDay(d)}, ${list.length ? `${list.length} iş` : "iş yok"}${who.length ? `, günlük: ${who.join(" ve ")}` : ""}`}
            >
              <span className="daynum">
                {isToday && <ScribbleCircle />}
                {dayNum(d)}
              </span>
              {list.slice(0, 3).map((t) => (
                <span key={t.id} className={`tline${t.remind_at ? " rem" : ""}${t.done ? " done" : ""}`}>
                  {t.remind_at && <span className="tm">{timeOf(t.remind_at)}</span>}
                  <span>{t.title}</span>
                </span>
              ))}
              {list.length > 3 && <span className="more">+{list.length - 3} daha</span>}
              {list.length > 0 && (
                <span className="dots" aria-hidden="true">
                  {list.slice(0, 4).map((t) => (
                    <i key={t.id} className={t.done ? "done" : t.remind_at ? "rem" : ""} />
                  ))}
                </span>
              )}
              {(who.length > 0 || moods.length > 0) && (
                <span className="pen" title={`Günlük: ${who.join(", ")}`}>
                  {moods.length > 0
                    ? moods.map((e) => <Kitty key={e.author} className="mini" coat={coatOf(e.author, members)} face={moodOf(e.mood)!.face} head size={20} />)
                    : <Pen />}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
