import { useEffect, useState } from 'react';
import { acfmartApi, type QRConfig } from '../lib/acfmartApi';

interface UseQRConfigReturn {
  config: QRConfig | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useQRConfig = (productId: string | undefined): UseQRConfigReturn => {
  const [config, setConfig] = useState<QRConfig | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = async () => {
    if (!productId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await acfmartApi.getQRConfig(productId);
      setConfig(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể lấy cấu hình QR');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, [productId]);

  return { config, loading, error, refetch: fetch };
};
