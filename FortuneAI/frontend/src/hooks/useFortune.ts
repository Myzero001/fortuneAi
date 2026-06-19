import { useState, useCallback } from 'react';
import { fortuneApi } from '../api/fortuneApi';
import { FortuneRequest, FortuneResponse } from '../types/fortune';

/**
 * Encapsulates the "generate a fortune" flow: request state, the result, and
 * any error. Keeps the API call + loading/error bookkeeping out of the page.
 */
export const useFortune = () => {
  const [result, setResult] = useState<FortuneResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const generate = useCallback(async (data: FortuneRequest) => {
    try {
      setError('');
      setLoading(true);
      const response = await fortuneApi.generateFortune(data);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถสร้างคำทำนายได้');
      setResult(null);
    } finally {
      setLoading(false);
    }
  }, []);

  return { result, loading, error, generate, setError };
};
