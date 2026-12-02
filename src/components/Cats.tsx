import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Member } from "../lib/types";
import { Heart } from "./Doodles";
import { accusative } from "../lib/dates";

type Props = {
  members: Member[];
  me: string;
  /** değişince kedilerin üstünde kalpler uçar */
  hearts: number;
  onPoke?: (partner: Member) => void;
  size?: number;
};

export function Cats({ members, me, hearts, onPoke, size = 104 }: Props) {
  return (
    <div className="cats">
      {members.map((m, i) => (
        <Cat key={m.user_id} member={m} isMe={m.user_id === me} bow={i === 1} hearts={hearts} onPoke={onPoke} size={size} />
      ))}
    </div>
  );
}

function Cat({ member, isMe, bow, hearts, onPoke, size }: { member: Member; isMe: boolean; bow: boolean; hearts: number; onPoke?: (m: Member) => void; size: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);
  const [burst, setBurst] = useState<number[]>([]);
  const reduce = useReducedMotion();

  // göz kırpma: 3-7 sn arası rastgele
  useEffect(() => {
    if (reduce) return;
    let t: number;
    const loop = () => {
      t = window.setTimeout(() => {
        setBlink(true);
        window.setTimeout(() => setBlink(false), 140);
        loop();
      }, 3000 + Math.random() * 4000);
    };
    loop();
    return () => clearTimeout(t);
  }, [reduce]);

  // gözler imleci izler (fare olan cihazlarda)
  useEffect(() => {
    if (reduce || !matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height * 0.42);
        const len = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, len / 300) * 3.2;
        setLook({ x: (dx / len) * k, y: (dy / len) * k });
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [reduce]);

  useEffect(() => {
    if (!hearts) return;
    setBurst((b) => [...b, hearts]);
    const t = setTimeout(() => setBurst((b) => b.slice(1)), 1400);
    return () => clearTimeout(t);
  }, [hearts]);

  const interactive = !isMe && !!onPoke;
  const poke = () => {
    if (!interactive) return;
    setBurst((b) => [...b, Date.now()]);
    setTimeout(() => setBurst((b) => b.slice(1)), 1400);
    onPoke(member);
  };

  const Tag = interactive ? "button" : "div";
  return (
    <Tag
      className={`cat${interactive ? " partner" : ""}`}
      onClick={interactive ? poke : undefined}
      aria-label={interactive ? `${accusative(member.name)} dürt` : undefined}
    >
      {interactive && <span className="tip">dokun, dürt</span>}
      <svg ref={ref} viewBox="0 0 120 140" width={size} height={(size * 140) / 120} aria-hidden="true">
        <path className="tail" d="M84 124c22 2 30-14 24-30-3-8-10-11-15-8" fill="none" stroke="var(--ink)" strokeWidth="9" strokeLinecap="round" />
        <path d="M30 134c-5-26 3-52 30-52s35 26 30 52z" fill="var(--ink)" />
        <path d="M27 50L24 16l25 19zM93 50l3-34-25 19z" fill="var(--ink)" />
        <ellipse cx="60" cy="60" rx="36" ry="31" fill="var(--ink)" />
        <path d="M24 58l-12-3M24 64l-13 1M96 58l12-3M96 64l13 1" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M27 40l-4-3M33 33l-2-4M90 40l4-3" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" />
        <g style={{ transformOrigin: "60px 60px", transform: `scaleY(${blink ? 0.1 : 1})`, transition: "transform 80ms" }}>
          <ellipse cx="46" cy="60" rx="11" ry="12.5" fill="var(--paper)" />
          <ellipse cx="74" cy="60" rx="11" ry="12.5" fill="var(--paper)" />
          <circle cx={46 + look.x} cy={61 + look.y} r="5" fill="var(--ink)" />
          <circle cx={74 + look.x} cy={61 + look.y} r="5" fill="var(--ink)" />
          <circle cx={47.6 + look.x} cy={59 + look.y} r="1.4" fill="var(--paper)" />
          <circle cx={75.6 + look.x} cy={59 + look.y} r="1.4" fill="var(--paper)" />
        </g>
        <path d="M56 76q4 3 8 0" fill="none" stroke="var(--paper)" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M44 134v-8M52 134v-8M68 134v-8M76 134v-8" stroke="var(--paper)" strokeWidth="1.3" strokeLinecap="round" />
        {bow && (
          <g transform="translate(84 30) rotate(18)">
            <path d="M0 0l-11-7v14zM0 0l11-7v14z" fill="var(--bordo)" />
            <circle r="3.2" fill="var(--bordo-hi)" />
          </g>
        )}
      </svg>
      {member.name && <span className="who">{member.name}</span>}
      <AnimatePresence>
        {burst.map((k) => (
          <motion.span
            key={k}
            className="heart"
            initial={{ opacity: 0, y: 0, x: "-50%", scale: 0.6 }}
            animate={{ opacity: [0, 1, 0], y: -70, scale: 1.1, rotate: [-8, 8, -4] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.3, ease: "easeOut" }}
          >
            <Heart size={22} />
          </motion.span>
        ))}
      </AnimatePresence>
    </Tag>
  );
}
