import { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";

// Loads data from the backend when the page opens.
// const { data, error, loading, reload } = useApi("/api/student/roadmap");
export function useApi(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    api(path)
      .then((d) => { setData(d); setError(""); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [path]);

  useEffect(() => { load(); }, [load]);

  return { data, error, loading, reload: load, setData };
}
