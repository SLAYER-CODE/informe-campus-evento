import { useCallback, useEffect, useRef, useState } from 'react';
import { extractApiError } from '../api/client.js';

export function useApi(request, deps = [], options = {}) {
  const { immediate = true } = options;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);
  const requestRef = useRef(request);
  requestRef.current = request;

  const load = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const result = await requestRef.current(...args);
      setData(result);
      return result;
    } catch (err) {
      setError(err.userMessage ?? extractApiError(err));
      return null;
    } finally {
      setLoading(false);
    }
  }, deps);

  useEffect(() => {
    if (immediate) load();
  }, [immediate, load]);

  return { data, loading, error, reload: load, setData };
}
