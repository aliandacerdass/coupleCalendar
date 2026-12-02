// Her şey İstanbul saatine göre. Türkiye'de yaz saati yok, ofset hep +03:00.
const TZ = "Europe/Istanbul";
const ISO = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
const HM = new Intl.DateTimeFormat("tr-TR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });

export const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
export const WEEKDAYS = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
export const WEEKDAY_SHORT = ["PZT", "SAL", "ÇAR", "PER", "CUM", "CMT", "PAZ"];

export const todayISO = () => ISO.format(new Date());
const HOUR = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", hourCycle: "h23" });
/** İstanbul'da saat 23:00-06:00 arası */
export const isNightTR = () => {
  const h = Number(HOUR.format(new Date()));
  return h >= 23 || h < 6;
};

const parse = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m, d };
};
const pad = (n: number) => String(n).padStart(2, "0");
export const iso = (y: number, m: number, d: number) => {
  const dt = new Date(Date.UTC(y, m - 1, d));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
};

export const monthOf = (day: string) => day.slice(0, 7) + "-01";
export const addMonths = (month: string, n: number) => {
  const { y, m } = parse(month);
  return iso(y, m + n, 1);
};
export const addDays = (day: string, n: number) => {
  const { y, m, d } = parse(day);
  return iso(y, m, d + n);
};
export const daysInMonth = (month: string) => {
  const { y, m } = parse(month);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
};
/** 0 = Pazartesi … 6 = Pazar */
export const weekdayIndex = (day: string) => {
  const { y, m, d } = parse(day);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
};

/** Ay ızgarası: Pazartesi başlar, 6 hafta */
export const monthGrid = (month: string) => {
  const start = addDays(month, -weekdayIndex(month));
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
};

export const monthName = (month: string) => MONTHS[parse(month).m - 1];
export const yearOf = (day: string) => parse(day).y;
export const dayNum = (day: string) => parse(day).d;
export const longDay = (day: string) => `${parse(day).d} ${MONTHS[parse(day).m - 1]} ${WEEKDAYS[weekdayIndex(day)]}`;
export const shortDay = (day: string) => `${parse(day).d} ${MONTHS[parse(day).m - 1]}`;

export const timeOf = (ts: string) => HM.format(new Date(ts));
export const toRemindAt = (day: string, hhmm: string) => `${day}T${hhmm}:00+03:00`;

// ---------- Türkçe ekler (ünlü uyumu) ----------
const VOWELS = "aıoueiöü";
const lastVowel = (name: string) => {
  const low = name.toLocaleLowerCase("tr");
  for (let i = low.length - 1; i >= 0; i--) if (VOWELS.includes(low[i])) return low[i];
  return "e";
};
const endsVowel = (name: string) => VOWELS.includes(name.toLocaleLowerCase("tr").slice(-1));

/** Nisa'ya, Andaç'a */
export const dative = (name: string) =>
  `${name}'${endsVowel(name) ? "y" : ""}${"aıou".includes(lastVowel(name)) ? "a" : "e"}`;

/** Nisa'nın, Andaç'ın */
export const genitive = (name: string) => {
  const v = lastVowel(name);
  const h = "aı".includes(v) ? "ı" : "ei".includes(v) ? "i" : "ou".includes(v) ? "u" : "ü";
  return `${name}'${endsVowel(name) ? "n" : ""}${h}n`;
};

/** Nisa'yı, Andaç'ı */
export const accusative = (name: string) => {
  const v = lastVowel(name);
  const h = "aı".includes(v) ? "ı" : "ei".includes(v) ? "i" : "ou".includes(v) ? "u" : "ü";
  return `${name}'${endsVowel(name) ? "y" : ""}${h}`;
};
