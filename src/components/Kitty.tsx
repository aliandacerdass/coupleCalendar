// Bizim kediler: kalın çizgili, tombul, alnında çizgiler, karnında minik çarpı.
// Andaç kara kedi, Nisa turuncu kedi. Tek çizimden tüm ifadeler üretilir.
import type { Member } from "../lib/types";

export type Coat = "black" | "orange";
export type Face = "dot" | "smile" | "squint" | "open" | "sleep" | "wow" | "cry" | "star" | "love";
export type Extra = "heart" | "hearts" | "zzz" | "bang" | "question" | "sparkle" | "paws";

const COATS: Record<Coat, { fill: string; mark: string; feat: string; blush: string; blushOp: number }> = {
  black: { fill: "#2E2C2A", mark: "#55514C", feat: "#FDFCF9", blush: "#C0505E", blushOp: 0.75 },
  orange: { fill: "#F5C38C", mark: "#DC8A39", feat: "#161514", blush: "#7A1F2B", blushOp: 0.32 },
};
const INK = "#161514";
const BORDO = "#7A1F2B";

const BODY = "M31 106V93c-8-4-10-15-9-29V41l4-27 20 15c9-2 19-2 28 0l20-15 4 27v23c1 14-1 25-9 29v13H74l-2-9H48l-2 9z";
const HEART = "M0 3.2C0-1 5.6-2.2 7.4 1.6 9.2-2.2 14.8-1 14.8 3.2c0 4.6-5.6 7.8-7.4 9.6C5.6 11 0 7.8 0 3.2z";

/** Kişinin kedisi: adında "Andaç" geçen kara kedi, öbürü turuncu */
export function coatOf(userId: string, members: Member[]): Coat {
  const norm = (s: string) => s.toLocaleLowerCase("tr").replace("ç", "c");
  const m = members.find((x) => x.user_id === userId);
  if (m && norm(m.name).includes("andac")) return "black";
  const other = members.find((x) => x.user_id !== userId);
  if (other && norm(other.name).includes("andac")) return "orange";
  return members.findIndex((x) => x.user_id === userId) <= 0 ? "black" : "orange";
}

function FaceArt({ face, c, look }: { face: Face; c: (typeof COATS)[Coat]; look: { x: number; y: number } }) {
  const s = { fill: "none", stroke: c.feat, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const mouth = <path d="M53 65q3.5 4 7 0q3.5 4 7 0" {...s} strokeWidth={2.6} />;
  const dots = (
    <>
      <circle cx={47 + look.x} cy={58 + look.y} r="3.6" fill={c.feat} />
      <circle cx={73 + look.x} cy={58 + look.y} r="3.6" fill={c.feat} />
    </>
  );
  switch (face) {
    case "dot":
      return <>{dots}{mouth}</>;
    case "smile":
      return <><path d="M41 60q6-8 12 0M67 60q6-8 12 0" {...s} />{mouth}</>;
    case "squint":
      return <><path d="M42 53l9 5-9 5M78 53l-9 5 9 5" {...s} />{mouth}</>;
    case "open":
      return (
        <>
          {dots}
          <path d="M53 63h14c0 8-3 12-7 12s-7-4-7-12z" fill={c.feat} />
          <path d="M56 71c2-2 6-2 8 0-1 2-2.5 3-4 3s-3-1-4-3z" fill={BORDO} opacity="0.85" />
        </>
      );
    case "sleep":
      return <><path d="M41 59q6 4 12 0M67 59q6 4 12 0" {...s} /><path d="M56 66q2 2 4 0q2 2 4 0" {...s} strokeWidth={2.2} /></>;
    case "wow":
      return (
        <>
          <circle cx="47" cy="57" r="8" fill="#FDFCF9" stroke={INK} strokeWidth="2.5" />
          <circle cx="73" cy="57" r="8" fill="#FDFCF9" stroke={INK} strokeWidth="2.5" />
          <circle cx={47 + look.x} cy={58 + look.y} r="3.6" fill={INK} />
          <circle cx={73 + look.x} cy={58 + look.y} r="3.6" fill={INK} />
          <circle cx="60" cy="69" r="2.6" {...s} strokeWidth={2.2} />
        </>
      );
    case "cry":
      return (
        <>
          <path d="M41 56q6 4 12 0M67 56q6 4 12 0" {...s} />
          <path d="M45 60c-1 4-3 6-3 8.5a3 3 0 006 0c0-2.5-2-4.5-3-8.5zM75 60c-1 4-3 6-3 8.5a3 3 0 006 0c0-2.5-2-4.5-3-8.5z" fill="#FDFCF9" stroke={INK} strokeWidth="1.6" />
          <path d="M54 70q3-3 6 0t6 0" {...s} strokeWidth={2.4} />
        </>
      );
    case "star":
      return (
        <>
          <path d="M47 50l2.2 5.8L55 58l-5.8 2.2L47 66l-2.2-5.8L39 58l5.8-2.2zM73 50l2.2 5.8L81 58l-5.8 2.2L73 66l-2.2-5.8L65 58l5.8-2.2z" fill={c.feat} />
          {mouth}
        </>
      );
    case "love":
      return (
        <>
          <path d={HEART} transform="translate(39.6 52) scale(1.0)" fill={BORDO} stroke={c.feat === INK ? "none" : "#FDFCF9"} strokeWidth="1.2" />
          <path d={HEART} transform="translate(65.6 52) scale(1.0)" fill={BORDO} stroke={c.feat === INK ? "none" : "#FDFCF9"} strokeWidth="1.2" />
          {mouth}
        </>
      );
  }
}

function ExtraArt({ extra }: { extra: Extra }) {
  switch (extra) {
    case "heart":
      return <path d={HEART} transform="translate(98 6) scale(1.2)" fill={BORDO} />;
    case "hearts":
      return (
        <>
          <path d={HEART} transform="translate(94 2) scale(1.1)" fill={BORDO} />
          <path d={HEART} transform="translate(106 22) scale(0.75)" fill={BORDO} />
        </>
      );
    case "zzz":
      return (
        <g fill={INK} fontFamily="Shantell Sans Variable, sans-serif" fontWeight="800">
          <text x="96" y="28" fontSize="11">z</text>
          <text x="104" y="18" fontSize="14">z</text>
          <text x="111" y="7" fontSize="17">Z</text>
        </g>
      );
    case "bang":
      return (
        <g fill={INK}>
          <rect x="101" y="2" width="5" height="16" rx="2.5" transform="rotate(10 103 10)" />
          <circle cx="102" cy="24" r="2.8" />
          <rect x="110" y="4" width="5" height="14" rx="2.5" transform="rotate(16 112 11)" />
          <circle cx="110" cy="24" r="2.6" />
        </g>
      );
    case "question":
      return (
        <text x="2" y="26" fontSize="26" fontWeight="800" fill={INK} fontFamily="Shantell Sans Variable, sans-serif" transform="rotate(-12 10 18)">?</text>
      );
    case "sparkle":
      return <path d="M106 2l2.6 7.4L116 12l-7.4 2.6L106 22l-2.6-7.4L96 12l7.4-2.6z" fill={INK} />;
    case "paws":
      return null; // gövdeyle birlikte çizilir
  }
}

type ArtProps = { coat: Coat; face?: Face; extras?: Extra[]; look?: { x: number; y: number }; tail?: boolean; tailClass?: string };

/** Ham çizim (svg'siz), 120x120 kutuda */
export function KittyArt({ coat, face = "dot", extras = [], look = { x: 0, y: 0 }, tail = true, tailClass }: ArtProps) {
  const c = COATS[coat];
  const paws = extras.includes("paws");
  return (
    <g>
      {tail && (
        <g className={tailClass}>
          <path d="M86 100c16 3 25-8 22-21" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
          <path d="M86 100c16 3 25-8 22-21" fill="none" stroke={c.fill} strokeWidth="5" strokeLinecap="round" />
        </g>
      )}
      <path d="M7 57l12 3M7 66l12-1M113 57l-12 3M113 66l-12-1" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d={BODY} fill={c.fill} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M52 33v8M60 32v9M68 33v8" stroke={c.mark} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M56 85l6 6M62 85l-6 6" stroke={c.mark} strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="33" cy="67" rx="5.5" ry="3.4" fill={c.blush} opacity={c.blushOp} />
      <ellipse cx="87" cy="67" rx="5.5" ry="3.4" fill={c.blush} opacity={c.blushOp} />
      <FaceArt face={face} c={c} look={look} />
      {paws && (
        <g fill={c.fill} stroke={INK} strokeWidth="3">
          <ellipse cx="40" cy="80" rx="6.5" ry="5.5" />
          <ellipse cx="80" cy="80" rx="6.5" ry="5.5" />
        </g>
      )}
      {extras.map((e) => <ExtraArt key={e} extra={e} />)}
    </g>
  );
}

type Props = ArtProps & { size?: number; head?: boolean; title?: string; className?: string };

/** head: yalnız baş (aşağısı kesik, köşeden bakıyormuş gibi) */
export function Kitty({ size = 96, head = false, title, className, ...art }: Props) {
  const vb = head ? [6, 0, 108, 84] : [0, 0, 120, 120];
  return (
    <svg
      className={className}
      viewBox={vb.join(" ")}
      width={size}
      height={(size * vb[3]) / vb[2]}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={{ overflow: "visible" }}
    >
      <KittyArt {...art} tail={art.tail ?? !head} />
    </svg>
  );
}

// ---------- çift çıkartmaları ----------
export type CoupleKind = "hug" | "flower" | "sleep";

export function Couple({ kind, size = 160, title }: { kind: CoupleKind; size?: number; title?: string }) {
  return (
    <svg viewBox="0 0 230 128" width={size} height={(size * 128) / 230} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} style={{ overflow: "visible" }}>
      {kind === "hug" && (
        <>
          <g transform="translate(14 6) rotate(9 60 60)"><KittyArt coat="black" face="squint" /></g>
          <g transform="translate(98 4) rotate(-9 60 60)"><KittyArt coat="orange" face="open" tail={false} /></g>
          <path d={HEART} transform="translate(104 0) scale(1.3)" fill={BORDO} />
          <path d={HEART} transform="translate(126 14) scale(0.8)" fill={BORDO} />
        </>
      )}
      {kind === "flower" && (
        <>
          <g transform="translate(0 6)"><KittyArt coat="black" face="smile" tail={false} /></g>
          <g transform="translate(104 62)">
            <path d="M4 40C6 26 8 16 10 6" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
            <path d="M6 30c-6-3-9-1-10 3 5 1 8 0 10-3z" fill={INK} />
            {[0, 72, 144, 216, 288].map((a) => (
              <circle key={a} cx={10 + Math.cos((a * Math.PI) / 180) * 6} cy={6 + Math.sin((a * Math.PI) / 180) * 6} r="5" fill={BORDO} stroke={INK} strokeWidth="1.6" />
            ))}
            <circle cx="10" cy="6" r="3.4" fill="#FDFCF9" stroke={INK} strokeWidth="1.6" />
          </g>
          <g transform="translate(110 6)"><KittyArt coat="orange" face="open" /></g>
          <path d={HEART} transform="translate(150 0) scale(1.1)" fill={BORDO} />
          <path d={HEART} transform="translate(170 12) scale(0.75)" fill={BORDO} />
        </>
      )}
      {kind === "sleep" && (
        <>
          <g transform="translate(18 10) rotate(7 60 60)"><KittyArt coat="black" face="sleep" /></g>
          <g transform="translate(92 8) rotate(-7 60 60)"><KittyArt coat="orange" face="sleep" /></g>
          <g transform="translate(96 -4)"><ExtraArt extra="zzz" /></g>
        </>
      )}
    </svg>
  );
}

// ---------- ruh hâlleri ve çıkartmalar ----------
export const MOODS: { id: string; label: string; face: Face; extras?: Extra[] }[] = [
  { id: "mutlu", label: "Mutlu", face: "smile" },
  { id: "coskulu", label: "Coşkulu", face: "open" },
  { id: "asik", label: "Aşık", face: "love" },
  { id: "sakin", label: "Sakin", face: "dot" },
  { id: "uykulu", label: "Uykulu", face: "sleep" },
  { id: "saskin", label: "Şaşkın", face: "wow" },
  { id: "uzgun", label: "Üzgün", face: "cry" },
  { id: "yorgun", label: "Yorgun", face: "squint" },
];
export const moodOf = (id?: string | null) => MOODS.find((m) => m.id === id);

export const STICKERS: { id: string; label: string; face?: Face; extras?: Extra[]; couple?: CoupleKind }[] = [
  { id: "sevgi", label: "Seni seviyorum", face: "love", extras: ["hearts"] },
  { id: "yasasin", label: "Yaşasın", face: "squint", extras: ["paws", "sparkle"] },
  { id: "kahkaha", label: "Kahkaha", face: "open" },
  { id: "uykulu", label: "Uykum geldi", face: "sleep", extras: ["zzz"] },
  { id: "saskin", label: "Şaşırdım", face: "wow", extras: ["bang"] },
  { id: "aglama", label: "Ağlıyorum", face: "cry" },
  { id: "merak", label: "Ne yapıyorsun?", face: "dot", extras: ["question"] },
  { id: "parlak", label: "Harika", face: "star", extras: ["sparkle"] },
  { id: "saril", label: "Sarıl", couple: "hug" },
  { id: "cicek", label: "Sana çiçek", couple: "flower" },
  { id: "iyigeceler", label: "İyi geceler", couple: "sleep" },
];

export function Sticker({ id, coat, size = 104 }: { id: string; coat: Coat; size?: number }) {
  const s = STICKERS.find((x) => x.id === id);
  if (!s) return null;
  if (s.couple) return <Couple kind={s.couple} size={size * 1.5} title={s.label} />;
  return <Kitty coat={coat} face={s.face} extras={s.extras} size={size} title={s.label} />;
}
