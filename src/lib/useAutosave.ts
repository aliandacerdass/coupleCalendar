import { useEffect, useRef } from "react";

/** Yazmayı bırakınca kaydeder (ilk değerle kaydetmez) */
export function useAutosave(value: string, save: (v: string) => void, delay = 700) {
  const first = useRef(true);
  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(() => saveRef.current(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
}
