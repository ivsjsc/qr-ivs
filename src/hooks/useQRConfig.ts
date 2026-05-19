/**
 * useQRConfig.ts - Hook to parse URL params and fetch QR config from acfmart
 * Automatically fills BatchQRGenerator form
 */

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { acfmartApi } from '../lib/acfmartApi';

interface QRConfigData {
  shopId: string;
  shopName: string;
  productId: string;
  productName: string;
  stock: number;
  serialPrefix: string;
  isApproved: boolean;
  error?: string;
}

interface UseQRConfigReturn {
  config: QRConfigData | null;
  loading: boolean;
  error: string | null;
}

export function useQRConfig(): UseQRConfigReturn {
  const [searchParams] = useSearchParams();
  const [config, setConfig] = useState<QRConfigData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadConfig = async () => {
      const shop = searchParams.get('shop');
      const product = searchParams.get('product');

      // Only load if both params exist
      if (!shop || !product) {
        setConfig(null);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const result = await acfmartApi.verifyProduct(shop, product);

        if (!result.valid) {
          setError(result.error || 'Sản phẩm hoặc shop không hợp lệ');
          setConfig(null);
          return;
        }

        // Check if shop has QR approval
        if (result.shopApprovalStatus !== 'approved') {
          setError(
            `Shop chưa được duyệt QR. Trạng thái: ${result.shopApprovalStatus}`
          );
          setConfig(null);
          return;
        }

        // Extract config
        const qrConfig: QRConfigData = {
          shopId: result.shopId,
          shopName: result.shopName,
          productId: result.productId,
          productName: result.productName,
          stock: result.stock,
          serialPrefix: result.qrConfig?.serialPrefix || `${result.shopId}-`,
          isApproved: true,
        };

        setConfig(qrConfig);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Lỗi không xác định';
        setError(`Lỗi tải cấu hình: ${errorMessage}`);
        setConfig(null);
      } finally {
        setLoading(false);
      }
    };

    loadConfig();
  }, [searchParams]);

  return { config, loading, error };
}
