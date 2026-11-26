'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
// Loads data from a service function. Returns [data, reload, error].
// The latest fn is always used, so filters held in state work with reload().
export default function useLoad(fn, initial = []) {
  const [data, setData] = useState(initial); const [error, setError] = useState('');
  const ref = useRef(fn); ref.current = fn;
  const load = useCallback(() => ref.current().then(d => { setData(d); setError(''); })
    .catch(e => setError(e?.response?.data?.message || e.message)), []);
  useEffect(() => { load(); }, [load]);
  return [data, load, error];
}
