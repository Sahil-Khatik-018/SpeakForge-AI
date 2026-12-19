import { useCallback, useEffect, useRef, useState } from "react";
import { readFormError } from "./formError";

/** Loads data on mount and whenever `load` changes. Wrap `load` in useCallback. Older replies are ignored. */
export default function useLoad(load) {
  const [state, setState] = useState({ data: null, error: "" });
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const id = ++latest.current;
    try {
      const data = await load();
      if (id === latest.current) setState({ data, error: "" });
    } catch (err) {
      if (id === latest.current) setState((prev) => ({ ...prev, error: readFormError(err).message }));
    }
  }, [load]);

  useEffect(() => {
    reload();
    return () => {
      latest.current += 1;
    };
  }, [reload]);

  return { ...state, reload };
}
