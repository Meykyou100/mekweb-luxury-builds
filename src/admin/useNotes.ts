import { useEffect, useRef, useState } from "react";

/** Notes that save themselves: shortly after the last key, and at once when the item is left. */
export function useNotes(initial: string, save: (notes: string) => Promise<boolean>) {
  const [notes, setNotes] = useState(initial);
  const latest = useRef({ notes, saved: initial });
  latest.current.notes = notes;
  const flushNow = () => {
    const l = latest.current;
    if (l.notes === l.saved) return;
    const before = l.saved;
    l.saved = l.notes;
    save(l.notes).then((ok) => {
      if (!ok) l.saved = before;
    });
  };
  const flush = useRef(flushNow);
  flush.current = flushNow;
  useEffect(() => {
    const t = setTimeout(() => flush.current(), 1200);
    return () => clearTimeout(t);
  }, [notes]);
  useEffect(() => () => flush.current(), []);
  /** Before the item is deleted: nothing left to save. */
  const drop = () => void (latest.current.saved = latest.current.notes);
  return { notes, setNotes, flush: () => flush.current(), drop };
}
