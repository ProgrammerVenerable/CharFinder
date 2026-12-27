import { useEffect, useState } from "react";

// Returns value, but only after it has stopped changing for delayMs.
export function useDebouncedValue<T>(value: T, delayMs = 500) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    // Runs when value changes again, cancelling the timer before it fires.
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
