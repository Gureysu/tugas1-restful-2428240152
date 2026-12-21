import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';

export default function useApi(path) {
  const [result, setResult] = useState({ key: null, data: null, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);
  const requestKey = `${path}:${reloadKey}`;

  useEffect(() => {
    let active = true;

    api(path)
      .then((data) => {
        if (active) setResult({ key: requestKey, data, error: null });
      })
      .catch((requestError) => {
        if (active) setResult({ key: requestKey, data: null, error: requestError });
      });

    return () => {
      active = false;
    };
  }, [path, requestKey]);

  const currentResult = result.key === requestKey;

  return {
    data: currentResult ? result.data : null,
    loading: !currentResult,
    error: currentResult ? result.error : null,
    reload,
  };
}
