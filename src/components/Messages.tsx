import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { coatOf, Couple, Kitty, Sticker, STICKERS } from "./Kitty";
import { api } from "../lib/api";
import { accusative, shortDay, timeOf, todayISO } from "../lib/dates";
import type { Member, Message } from "../lib/types";
import { Heart } from "./Doodles";

const dayOfTs = (ts: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date(ts));

export function Messages({ messages, members, me }: { messages: Message[]; members: Member[]; me: string }) {
  const partner = members.find((m) => m.user_id !== me);
  const nameOf = (id: string) => members.find((m) => m.user_id === id)?.name ?? "";
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [tray, setTray] = useState(false);
  const myCoat = coatOf(me, members);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  const send = async (body: string, kind: Message["kind"]) => {
    setErr("");
    try {
      await api.sendMessage(body, kind);
    } catch {
      setErr("Gönderilemedi. İnternet bağlantını kontrol edip tekrar dene.");
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = text.trim();
    if (!v) return;
    setText("");
    send(v, "text");
  };

  const today = todayISO();
  let lastDay = "";

  return (
    <div className="chat">
      <div className="chat-list" aria-live="polite">
        {messages.length === 0 && (
          <div className="empty-cat" style={{ marginTop: 40 }}>
            <Couple kind="flower" size={190} />
            <p className="empty-note">Henüz mesaj yok. {partner ? `${partner.name} için` : "İlk"} bir not bırak, kedi çıkartması gönder ya da kalbe basıp dürt.</p>
          </div>
        )}
        {messages.map((m) => {
          const d = dayOfTs(m.created_at);
          const sep = d !== lastDay ? (d === today ? "Bugün" : shortDay(d)) : null;
          lastDay = d;
          const mine = m.from_user === me;
          return (
            <div key={m.id} style={{ display: "contents" }}>
              {sep && <div className="daysep">{sep}</div>}
              {m.kind === "sticker" ? (
                <motion.div className={`sticker-msg${mine ? " mine" : ""}`} initial={{ scale: 0.5, opacity: 0, rotate: mine ? 8 : -8 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 300, damping: 15 }}>
                  <Sticker id={m.body} coat={coatOf(m.from_user, members)} size={96} />
                  <time dateTime={m.created_at}>{timeOf(m.created_at)}</time>
                </motion.div>
              ) : m.kind === "poke" ? (
                <motion.div className="poke" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                  <Heart size={16} />
                  {mine ? `${partner ? accusative(partner.name) : "Partnerini"} dürttün` : `${nameOf(m.from_user)} seni dürttü`} · {timeOf(m.created_at)}
                </motion.div>
              ) : (
                <motion.div className={`bubble${mine ? " mine" : ""}`} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                  {m.body}
                  <time dateTime={m.created_at}>{timeOf(m.created_at)}</time>
                </motion.div>
              )}
            </div>
          );
        })}
        <div ref={end} />
      </div>
      {err && <p className="err" role="alert">{err}</p>}
      <AnimatePresence>
        {tray && (
          <motion.div className="box tray" role="group" aria-label="Kedi çıkartmaları" initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 16, opacity: 0 }}>
            {STICKERS.map((s) => (
              <button
                key={s.id}
                className={`tray-item${s.couple ? " wide" : ""}`}
                onClick={() => {
                  setTray(false);
                  send(s.id, "sticker");
                }}
              >
                <Sticker id={s.id} coat={myCoat} size={52} />
                <span>{s.label}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <form className="composer" onSubmit={submit}>
        <button type="button" className="poke-btn" onClick={() => send("dürt", "poke")} aria-label={partner ? `${accusative(partner.name)} dürt` : "Dürt"}>
          <Heart size={20} />
        </button>
        <button type="button" className="poke-btn sticker-btn" onClick={() => setTray((x) => !x)} aria-expanded={tray} aria-label="Kedi çıkartması gönder">
          <Kitty coat={myCoat} face={tray ? "squint" : "dot"} head size={30} />
        </button>
        <label className="sr" htmlFor="msg">Mesaj</label>
        <input id="msg" value={text} onChange={(e) => setText(e.target.value)} placeholder={partner ? `${partner.name} için bir not…` : "Bir not…"} maxLength={500} autoComplete="off" />
        <button className="btn ink" disabled={!text.trim()}>Gönder</button>
      </form>
    </div>
  );
}
