import { motion } from "motion/react";

/** Kutuların kenarını titrek, elle çizilmiş gibi yapan SVG filtresi. Bir kez yerleştirilir. */
export function WobbleDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <filter id="wobble">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" />
        <feDisplacementMap in="SourceGraphic" scale="2.6" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}

/** Bugünün etrafına bordo kalemle atılmış halka */
export function ScribbleCircle() {
  return (
    <svg viewBox="0 0 34 34" width="34" height="34" aria-hidden="true">
      <motion.path
        d="M22 4.5C29 6 32 12.5 30.5 19c-1.6 7-8.8 11.2-15.4 9.6C8.4 27 3.6 20.6 5 14 6.4 7.2 12.6 3.3 19 4.2c3 .4 5.4 1.6 7.2 3.4"
        fill="none"
        stroke="var(--bordo)"
        strokeWidth="2"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.7, ease: "easeInOut", delay: 0.35 }}
      />
    </svg>
  );
}

/** Elle çizilmiş kutucuk + tik */
export function CheckMark({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 22 22" width="22" height="22" aria-hidden="true">
      <path d="M3.5 4.2c4.8-.8 10-.9 15-.2.6 4.7.7 9.6.2 14.4-4.9.6-9.9.6-14.8.1-.6-4.8-.6-9.5-.4-14.3z" fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
      <motion.path
        d="M6 11.5l3.6 3.8L17 5.5"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
      />
    </svg>
  );
}

export function Heart({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path
        d="M12 20.5c-.4 0-7.8-4.6-9-9.6C2.1 7 4.3 3.8 7.6 3.6c2-.1 3.4 1 4.4 2.6 1-1.6 2.5-2.7 4.5-2.6 3.3.2 5.4 3.4 4.4 7.3-1.2 5-8.5 9.6-8.9 9.6z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Bell() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" style={{ verticalAlign: "-1px" }}>
      <path d="M8 2.2c-2.4 0-4 1.8-4 4.2v2.8L2.6 11.6h10.8L12 9.2V6.4c0-2.4-1.6-4.2-4-4.2zM6.4 13.2a1.7 1.7 0 003.2 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function Pen() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
      <path d="M2.5 13.5l1-3.6 7.6-7.6a1.4 1.4 0 012 2l-7.6 7.6-3 1.6z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

/** Alışkanlık hücresi: sol üst üçgen ilk kişi, sağ alt üçgen ikinci kişi */
export function HalfCell({ a, b }: { a: boolean; b: boolean }) {
  return (
    <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
      <path d="M1 1h18v18H1z" fill="none" stroke="var(--ink)" strokeWidth="1.4" />
      <path d="M1 1h18L1 19z" fill={a ? "var(--ink)" : "transparent"} />
      <path d="M19 1v18H1z" fill={b ? "var(--ink)" : "transparent"} />
      {!(a && b) && <path d="M19 1L1 19" stroke="var(--rule)" strokeWidth="1" />}
    </svg>
  );
}

export function TabIcon({ name }: { name: "takvim" | "ay" | "defter" | "mesaj" }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {name === "takvim" && (
        <>
          <rect x="3.5" y="5" width="17" height="15" rx="2" {...p} />
          <path d="M3.5 10h17M8 3v4M16 3v4" {...p} />
          <circle cx="15.5" cy="15" r="1.4" fill="currentColor" />
        </>
      )}
      {name === "ay" && (
        <>
          <path d="M4 5.5h16M4 12h16M4 18.5h16" {...p} />
          <path d="M8 3.5v4M12 10v4M16 16.5v4" {...p} />
        </>
      )}
      {name === "defter" && (
        <>
          <path d="M12 6.5C9.5 4.8 6.5 4.5 3.5 5v13c3-.5 6 0 8.5 1.6 2.5-1.6 5.5-2.1 8.5-1.6V5c-3-.5-6-.2-8.5 1.5z" {...p} />
          <path d="M12 6.5v13" {...p} />
        </>
      )}
      {name === "mesaj" && (
        <path d="M4 6.5C4 5.1 5.1 4 6.5 4h11C18.9 4 20 5.1 20 6.5v7c0 1.4-1.1 2.5-2.5 2.5H11l-4.5 4v-4h0C5.1 16 4 14.9 4 13.5z" {...p} />
      )}
    </svg>
  );
}
