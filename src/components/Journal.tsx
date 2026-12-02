import { useEffect, useMemo, useRef, useState } from "react";
import { coatOf, Kitty, MOODS, moodOf, type Coat } from "./Kitty";
import { AnimatePresence, motion, useAnimation } from "motion/react";
import { api } from "../lib/api";
import { genitive, longDay, shortDay, WEEKDAYS, weekdayIndex, yearOf } from "../lib/dates";
import { useAutosave } from "../lib/useAutosave";
import type { Entry, Member, Written } from "../lib/types";

type Props = {
  today: string;
  me: string;
  members: Member[];
  entries: Entry[];
  written: Written[];
  focusDay: string | null;
  wide: boolean;
};

export function Journal({ today, me, members, entries, written, focusDay, wide }: Props) {
  const partner = members.find((m) => m.user_id !== me);
  const mine = (d: string) => entries.find((e) => e.day === d && e.author === me);
  const theirs = (d: string) => entries.find((e) => e.day === d && e.author !== me);
  const wrote = (d: string, u?: string) => !!u && written.some((w) => w.day === d && w.author === u);

  // sayfalar yeniden eskiye: önde bugün, arkada geçmiş günler
  const pages = useMemo(() => {
    const s = new Set<string>([today, ...entries.map((e) => e.day), ...written.map((w) => w.day)]);
    if (focusDay && focusDay <= today) s.add(focusDay);
    return [...s].filter((d) => d <= today).sort().reverse();
  }, [today, entries, written, focusDay]);

  const [cur, setCur] = useState(() => Math.max(0, focusDay ? pages.indexOf(focusDay) : 0));
  const [open, setOpen] = useState<string | null>(null);
  const panned = useRef(false);

  useEffect(() => {
    if (focusDay) {
      const i = pages.indexOf(focusDay);
      if (i >= 0) setCur(i);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusDay]);

  const go = (n: number) => setCur((c) => Math.min(pages.length - 1, Math.max(0, c + n)));

  const W = wide ? 300 : Math.min(250, Math.round(window.innerWidth * 0.62));
  const H = Math.round(W * 1.4);

  // yelpaze: öndeki sayfa kapı gibi bize doğru en çok açık (en yakın), arkadakiler daha az açık
  // olduğu için sağdan taşar. Çevrilen sayfalar sırtın soluna yatar.
  const leafAngle = (d: number) => (d < 0 ? Math.max(-178, -166 - (-d - 1) * 3) : Math.min(-2, -38 + d * 8));

  return (
    <div className="journal">
      <header className="journal-head">
        <h1>Defterimiz</h1>
        <p>{yearOf(today)} · {pages.length} sayfa</p>
      </header>

      <motion.div
        className="stage"
        tabIndex={0}
        aria-label="Günlük defteri. Sağ ve sol ok tuşlarıyla sayfa çevir, Enter ile aç."
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(-1);
          if (e.key === "ArrowRight") go(1);
          if (e.key === "Enter") setOpen(pages[cur]);
        }}
        onPanStart={() => (panned.current = true)}
        onPanEnd={(_, info) => {
          if (info.offset.x < -50) go(1);
          else if (info.offset.x > 50) go(-1);
          setTimeout(() => (panned.current = false), 50);
        }}
        style={{ height: H + 110 }}
      >
        <div className="book" style={{ width: W, height: H, marginLeft: -Math.round(W * (wide ? 0.42 : 0.3)) }}>
          <div className="cover" style={{ width: W + 12, height: H + 16, transform: "rotateY(0deg) translateZ(-24px)" }} />
          <div className="cover" style={{ width: W + 12, height: H + 16, transform: "rotateY(-179deg)" }} />
          {pages.map((day, i) => {
            const d = i - cur;
            if (d < -4 || d > 6) return null;
            const own = mine(day);
            const other = theirs(day);
            const excerpt = own?.body || other?.body || "";
            return (
              <motion.div
                key={day}
                className={`leaf${d === 0 ? " current" : ""}`}
                style={{ width: W, height: H, originX: 0 }}
                initial={false}
                animate={{ rotateY: leafAngle(d) }}
                transition={{ type: "spring", stiffness: 110, damping: 17 }}
                onClick={() => {
                  if (panned.current) return;
                  if (d === 0) setOpen(day);
                  else setCur(i);
                }}
              >
                <div className="leaf-face" aria-hidden={d !== 0}>
                  <div className="d">
                    {day === today ? "Bugün" : shortDay(day)}
                    {moodOf(own?.mood) && <Kitty coat={coatOf(me, members)} face={moodOf(own?.mood)!.face} head size={28} />}
                  </div>
                  <div className="w">{WEEKDAYS[weekdayIndex(day)]}</div>
                  <div className={`ex${excerpt ? "" : " blank"}`}>{excerpt || (day === today ? "Bugün nasıl geçti?" : "Boş sayfa")}</div>
                  <div className="foot">
                    <span>{d === 0 ? "aç ↗" : ""}</span>
                    <span className="marks">
                      {members.map((m) => {
                        const w = wrote(day, m.user_id);
                        const sealed = w && m.user_id !== me && day >= today;
                        return (
                          <span key={m.user_id} className={`mark${sealed ? " sealed" : w ? " on" : ""}`} title={`${m.name}${w ? " yazdı" : " yazmadı"}`}>
                            {m.name.slice(0, 1)}
                          </span>
                        );
                      })}
                    </span>
                  </div>
                </div>
                <div className="leaf-back" />
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      <div className="journal-ctrl">
        <button className="btn small" onClick={() => go(-1)} disabled={cur === 0} aria-label="Daha yeni sayfa">‹ yeni</button>
        <span className="pos">{pages[cur] === today ? "Bugün" : longDay(pages[cur])}</span>
        <button className="btn small" onClick={() => go(1)} disabled={cur >= pages.length - 1} aria-label="Daha eski sayfa">eski ›</button>
      </div>
      <p className="hint">{wide ? "Sayfaya tıkla, aç. Oklarla geçmişe dön." : "Kaydırarak sayfa çevir, dokunarak aç."}</p>

      <AnimatePresence>
        {open && (
          <PageEditor
            key={open}
            day={open}
            today={today}
            partner={partner}
            coat={coatOf(me, members)}
            partnerCoat={partner ? coatOf(partner.user_id, members) : "orange"}
            mine={mine(open)}
            theirs={theirs(open)}
            partnerWrote={wrote(open, partner?.user_id)}
            onClose={() => setOpen(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------- açık sayfa: ön yüz ben, arka yüz partner ----------
const SEEN_KEY = "acilan-muhurler";
const readSeen = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY) ?? "[]");
  } catch {
    return [];
  }
};
const markSeen = (day: string) => {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify([...new Set([...readSeen(), day])].slice(-400)));
  } catch {
    /* gizli sekme: önemli değil */
  }
};

function PageEditor({ day, today, partner, coat, partnerCoat, mine, theirs, partnerWrote, onClose }: {
  day: string; today: string; partner?: Member; coat: Coat; partnerCoat: Coat; mine?: Entry; theirs?: Entry; partnerWrote: boolean; onClose: () => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const [text, setText] = useState(mine?.body ?? "");
  const [mood, setMood] = useState<string | null>(mine?.mood ?? null);
  const moodRef = useRef(mood);
  moodRef.current = mood;
  const [status, setStatus] = useState<"" | "yaziliyor" | "kaydedildi" | "hata">("");
  const locked = day >= today;
  const [breakSeal] = useState(() => !locked && !!theirs?.body && !readSeen().includes(day));

  const save = async (body: string, m: string | null) => {
    try {
      await api.saveEntry(day, body, m);
      setStatus("kaydedildi");
    } catch {
      setStatus("hata");
    }
  };
  useAutosave(text, (body) => save(body, moodRef.current));
  const pickMood = (id: string) => {
    const next = id === mood ? null : id;
    setMood(next);
    save(text, next);
  };
  const partnerMood = moodOf(theirs?.mood);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (flipped && breakSeal) markSeen(day);
  }, [flipped, breakSeal, day]);

  const pName = partner?.name ?? "Partner";

  return (
    <>
      <motion.div className="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <div className="page-wrap">
        <motion.div
          className="page"
          role="dialog"
          aria-modal="true"
          aria-label={`${longDay(day)} günlüğü`}
          initial={{ opacity: 0, y: 40, rotateX: 18, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1, rotateY: flipped ? 180 : 0 }}
          exit={{ opacity: 0, y: 30, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 140, damping: 20 }}
        >
          {/* ön yüz: benim sayfam */}
          <section className="side" aria-hidden={flipped}>
            <header className="side-head">
              <div>
                <h2>{shortDay(day)}</h2>
                <div className="sub">{WEEKDAYS[weekdayIndex(day)]} · benim sayfam</div>
              </div>
              <button className="close" onClick={onClose} aria-label="Kapat" tabIndex={flipped ? -1 : 0}>✕</button>
            </header>
            <div className="moods" role="radiogroup" aria-label="O gün nasıldın?">
              {MOODS.map((m) => (
                <button
                  key={m.id}
                  role="radio"
                  aria-checked={mood === m.id}
                  className="mood"
                  onClick={() => pickMood(m.id)}
                  title={m.label}
                  aria-label={m.label}
                  tabIndex={flipped ? -1 : 0}
                >
                  <Kitty coat={coat} face={m.face} head size={34} />
                </button>
              ))}
            </div>
            <label className="sr" htmlFor="my-page">Bugünkü günlüğün</label>
            <textarea
              id="my-page"
              className="writing"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setStatus("yaziliyor");
              }}
              placeholder={day === today ? "Bugün nasıl geçti?" : "O gün neler oldu?"}
              maxLength={20000}
              tabIndex={flipped ? -1 : 0}
            />
            <footer className="side-foot">
              <span>{status === "yaziliyor" ? "yazılıyor…" : status === "kaydedildi" ? "kaydedildi ✓" : status === "hata" ? "kaydedilemedi, bağlantını kontrol et" : ""}</span>
              <span>{locked ? `${partner ? genitive(pName) : "Partnerin"} sayfası gece 00:00'da açılır` : ""}</span>
            </footer>
            {partner && (
              <button className={`ribbon${locked ? " bordo" : ""}`} onClick={() => setFlipped(true)} tabIndex={flipped ? -1 : 0}>
                {genitive(pName)} sayfası
              </button>
            )}
          </section>

          {/* arka yüz: partnerin sayfası */}
          <section className="side back" aria-hidden={!flipped}>
            <header className="side-head">
              <div>
                <h2>{shortDay(day)}</h2>
                <div className="sub">{genitive(pName)} sayfası{!locked && partnerMood ? ` · ${partnerMood.label.toLocaleLowerCase("tr")}` : ""}</div>
              </div>
              {!locked && partnerMood && <Kitty coat={partnerCoat} face={partnerMood.face} head size={52} className="partner-mood" />}
              <button className="close" onClick={onClose} aria-label="Kapat" tabIndex={flipped ? 0 : -1}>✕</button>
            </header>
            {locked ? (
              <LockedSeal initial={pName.slice(0, 1)} name={pName} wrote={partnerWrote} />
            ) : theirs?.body ? (
              <ReadPage body={theirs.body} initial={pName.slice(0, 1)} breakSeal={breakSeal && flipped} />
            ) : (
              <div className="sealbox">
                <p className="big">{pName} bu güne bir şey yazmamış.</p>
                <p className="small">Yarın beraber okursunuz, belki bir dahaki sefere.</p>
              </div>
            )}
            <footer className="side-foot"><span /></footer>
            <button className="ribbon" onClick={() => setFlipped(false)} tabIndex={flipped ? 0 : -1}>benim sayfam</button>
          </section>
        </motion.div>
      </div>
    </>
  );
}

function ReadPage({ body, initial, breakSeal }: { body: string; initial: string; breakSeal: boolean }) {
  return (
    <div style={{ position: "relative", flex: 1, display: "flex", minHeight: 0 }}>
      <motion.textarea
        className="writing"
        readOnly
        value={body}
        aria-label="Partnerin günlüğü"
        initial={breakSeal ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        transition={{ delay: breakSeal ? 1.05 : 0, duration: 0.5 }}
      />
      {breakSeal && (
        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", pointerEvents: "none" }}>
          <Seal initial={initial} broken />
        </div>
      )}
    </div>
  );
}

function LockedSeal({ initial, name, wrote }: { initial: string; name: string; wrote: boolean }) {
  const shake = useAnimation();
  return (
    <div className="sealbox">
      <motion.button
        className="seal"
        animate={shake}
        onClick={() => shake.start({ rotate: [0, -8, 7, -5, 3, 0], transition: { duration: 0.5 } })}
        aria-label="Mühürlü sayfa"
      >
        <Seal initial={initial} />
      </motion.button>
      <p className="big">Gece 00:00'da açılır</p>
      <p className="small">{wrote ? `${name} bugün yazdı. Yarın beraber okursunuz.` : `${name} henüz yazmadı.`}</p>
    </div>
  );
}

// balmumu mühür: düzensiz kenarlı bordo damla
const blob = (() => {
  const pts: string[] = [];
  const n = 28;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 66 + Math.sin(a * 5) * 3.2 + Math.sin(a * 9 + 1.3) * 2.2 + Math.cos(a * 3 + 0.4) * 2.4;
    pts.push(`${(75 + Math.cos(a) * r).toFixed(1)},${(75 + Math.sin(a) * r).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
})();

function Seal({ initial, broken = false }: { initial: string; broken?: boolean }) {
  const body = (
    <>
      <path d={blob} fill="var(--bordo)" />
      <circle cx="75" cy="75" r="46" fill="none" stroke="var(--bordo-hi)" strokeWidth="3" />
      <circle cx="75" cy="75" r="40" fill="none" stroke="#5f1520" strokeWidth="1.5" strokeDasharray="2 4" />
      <text x="75" y="91" textAnchor="middle" fontSize="48" fontWeight="800" fill="#5f1520" style={{ fontFamily: "var(--f-hand)", fontVariationSettings: '"INFM" 100' }}>{initial}</text>
      <path d="M40 46q10-12 26-14" fill="none" stroke="rgba(255,255,255,.28)" strokeWidth="4" strokeLinecap="round" />
    </>
  );
  if (!broken) {
    return <svg viewBox="0 0 150 150" width="150" height="150" aria-hidden="true">{body}</svg>;
  }
  return (
    <svg viewBox="0 0 150 150" width="150" height="150" aria-hidden="true">
      <defs>
        <clipPath id="half-l"><path d="M0 0H78L70 40 82 70 68 104 79 150H0z" /></clipPath>
        <clipPath id="half-r"><path d="M78 0H150V150H79L68 104 82 70 70 40z" /></clipPath>
      </defs>
      <motion.g clipPath="url(#half-l)" initial={{ x: 0, rotate: 0, opacity: 1 }} animate={{ x: -70, y: 30, rotate: -24, opacity: 0 }} transition={{ delay: 0.45, duration: 0.7, ease: "easeIn" }} style={{ originX: "50%", originY: "50%" }}>
        {body}
      </motion.g>
      <motion.g clipPath="url(#half-r)" initial={{ x: 0, rotate: 0, opacity: 1 }} animate={{ x: 70, y: 36, rotate: 26, opacity: 0 }} transition={{ delay: 0.45, duration: 0.7, ease: "easeIn" }} style={{ originX: "50%", originY: "50%" }}>
        {body}
      </motion.g>
    </svg>
  );
}
