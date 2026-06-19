import { useState, useCallback } from 'react';
import { fortuneApi } from '../api/fortuneApi';
import { HistoryItem, FortuneResult } from '../types/fortune';

/**
 * Encapsulates fetching the user's fortune history list and a single fortune's
 * detail. The page owns auth/routing; this hook owns the data + loading/error.
 */
export const useHistory = () => {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<FortuneResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  const reload = useCallback(async () => {
    try {
      setError('');
      setLoading(true);
      const history = await fortuneApi.getHistory();
      setItems(history);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch history');
    } finally {
      setLoading(false);
    }
  }, []);

  const viewDetail = useCallback(async (id: string) => {
    try {
      setError('');
      const detail = await fortuneApi.getHistoryDetail(id);
      setSelectedItem(detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch detail');
    }
  }, []);

  return {
    items,
    selectedItem,
    setSelectedItem,
    loading,
    error,
    setError,
    reload,
    viewDetail,
  };
};
