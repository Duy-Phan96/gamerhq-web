/** Keeps finished work in memory for a short time, so that several requests at once or in a row share it. */
export function keeper<T>(forMs: number, most: number) {
  const kept = new Map<string, Promise<T>>();
  return (key: string, make: () => Promise<T>): Promise<T> => {
    const found = kept.get(key);
    if (found) return found;
    const made = make();
    const drop = () => { if (kept.get(key) === made) kept.delete(key); };
    kept.set(key, made);
    if (kept.size > most) kept.delete(kept.keys().next().value!);
    // Dropped by a timer and not at the next request: it can hold the name of someone who withdrew.
    setTimeout(drop, forMs).unref();
    made.catch(drop);
    return made;
  };
}
