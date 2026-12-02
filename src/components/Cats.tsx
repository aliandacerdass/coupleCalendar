import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { accusative } from "../lib/dates";
import type { Member } from "../lib/types";
import { Heart } from "./Doodles";
import { coatOf, KittyArt, type Extra, type Face } from "./Kitty";

type Props = {
  members: Member[];
  me: string;
  /** değişince: partnerin kedisi şaşırır, ikisinden kalp uçar */
  hearts: number;
  /** gece: ikisi de uyur */
  night?: boolean;
  /** bugünkü işlerin hepsi bitti: benim kedim sevinir */
  cheer?: boolean;
  onPoke?: (partner: Member) => void;
  size?: number;
};

export function Cats({ members, me, hearts, night = false, cheer = false, onPoke, size = 104 }: Props) {
  // kara kedi solda, turuncu sağda
  const rank = (id: string) => (coatOf(id, members) === "black" ? 0 : 1);
  const sorted = [...members].sort((a, b) => rank(a.user_id) - rank(b.user_id));
  return (
    <div className="cats">
      {sorted.map((m) => (
        <Cat key={m.user_id} member={m} members={members} isMe={m.user_id === me} hearts={hearts} night={night} cheer={cheer && m.user_id === me} onPoke={onPoke} size={size} />
      ))}
    </div>
  );
}

function Cat({ member, members, isMe, hearts, night, cheer, onPoke, size }: {
  member: Member; members: Member[]; isMe: boolean; hearts: number; night: boolean; cheer: boolean; onPoke?: (m: Member) => void; size: number;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);
  const [hover, setHover] = useState(false);
  const [mood, setMood] = useState<"love" | "wow" | null>(null);
  const [burst, setBurst] = useState<number[]>([]);
  const reduce = useReducedMotion();
  const coat = coatOf(member.user_id, members);
  const interactive = !isMe && !!onPoke;

  // göz kırpma
  useEffect(() => {
    if (reduce || night) return;
    let t: number;
    const loop = () => {
      t = window.setTimeout(() => {
        setBlink(true);
        window.setTimeout(() => setBlink(false), 150);
        loop();
      }, 2800 + Math.random() * 4200);
    };
    loop();
    return () => clearTimeout(t);
  }, [reduce, night]);

  // gözler imleci izler (fareli cihazlar)
  useEffect(() => {
    if (reduce || !matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height * 0.48);
        const len = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, len / 300) * 2.4;
        setLook({ x: (dx / len) * k, y: (dy / len) * k });
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [reduce]);

  const flash = (m: "love" | "wow", ms: number) => {
    setMood(m);
    window.setTimeout(() => setMood((cur) => (cur === m ? null : cur)), ms);
  };
  const fly = () => {
    const k = Date.now() + Math.random();
    setBurst((b) => [...b, k]);
    window.setTimeout(() => setBurst((b) => b.filter((x) => x !== k)), 1400);
  };

  useEffect(() => {
    if (!hearts) return;
    if (!isMe) flash("wow", 1100);
    const t = window.setTimeout(fly, isMe ? 300 : 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hearts]);

  const poke = () => {
    if (!interactive) return;
    flash("love", 1500);
    fly();
    onPoke!(member);
  };

  let face: Face = "dot";
  let extras: Extra[] = [];
  if (night) [face, extras] = ["sleep", ["zzz"]];
  else if (mood === "wow") [face, extras] = ["wow", ["bang"]];
  else if (mood === "love") [face, extras] = ["love", ["hearts"]];
  else if (cheer) [face, extras] = ["squint", ["paws", "sparkle"]];
  else if (hover && interactive) face = "squint";
  else if (blink) face = "sleep";

  const Tag = interactive ? motion.button : motion.div;
  return (
    <Tag
      className={`cat${interactive ? " partner" : ""}`}
      onClick={interactive ? poke : undefined}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      whileTap={interactive ? { scale: 0.92, rotate: -4 } : undefined}
      animate={mood === "wow" ? { y: [0, -10, 0] } : { y: 0 }}
      transition={{ duration: 0.35 }}
      aria-label={interactive ? `${accusative(member.name)} dürt` : undefined}
    >
      {interactive && <span className="tip">dokun, dürt</span>}
      <svg ref={ref} viewBox="0 0 120 120" width={size} height={size} aria-hidden="true" style={{ overflow: "visible" }}>
        <KittyArt coat={coat} face={face} extras={extras} look={face === "dot" || face === "wow" ? look : { x: 0, y: 0 }} tailClass="tail" />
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
