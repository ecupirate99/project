import { useCallback, useEffect, useState } from 'react';
import { fetchLiveEntity, isDataWebhookConfigured, type EntityTypeMap } from '../services/dataApi';
import type { DataEntityType, DataSource } from '../types';

export interface LiveDataResult<T> {
  data: T;
  source: DataSource;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

/**
 * Fetches live records for a data view from n8n, automatically falling back
 * to the supplied demo data if the data webhook is unconfigured or fails.
 */
export function useLiveData<K extends DataEntityType>(
  type: K,
  demoFallback: EntityTypeMap[K]
): LiveDataResult<EntityTypeMap[K]> {
  const [data, setData] = useState<EntityTypeMap[K]>(demoFallback);
  const [source, setSource] = useState<DataSource>('demo');
  const [loading, setLoading] = useState<boolean>(() => isDataWebhookConfigured());
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const refresh = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (!isDataWebhookConfigured()) {
      setData(demoFallback);
      setSource('demo');
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchLiveEntity(type, controller.signal)
      .then((live) => {
        if (controller.signal.aborted) return;
        setData(live);
        setSource('live');
        setLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        const message = err instanceof Error ? err.message : 'Failed to load live data.';
        setData(demoFallback);
        setSource('demo');
        setError(message);
        setLoading(false);
      });

    return () => controller.abort();
  }, [type, demoFallback, reloadTick]);

  // Re-fetch when data webhook settings change in this tab or another tab.
  useEffect(() => {
    const onSettingsChange = () => refresh();
    window.addEventListener('rivet:data-config', onSettingsChange);
    window.addEventListener('storage', onSettingsChange);
    return () => {
      window.removeEventListener('rivet:data-config', onSettingsChange);
      window.removeEventListener('storage', onSettingsChange);
    };
  }, [refresh]);

  return { data, source, loading, error, refresh };
}
