import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getQRConfig } from '../lib/acfmartApi';

// Define types for QR configuration
interface QRConfig {
  productId: string;
  productName: string;
  shopId?: string;
  qrConfig: {
    baseUrl: string;
    urlTemplate: string;
    errorCorrection: string;
    size: number;
    margin: number;
  };
  stockQuantity: number;
  qrBadge?: string;
  verificationRules?: string[];
}

interface UseQRConfigReturn {
  config: QRConfig | null;
  loading: boolean;
  error: string | null;
}

export const useQRConfig = (): UseQRConfigReturn => {
  const [config, setConfig] = useState<QRConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { productId, shopId } = useParams<{ productId?: string; shopId?: string }>();

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        setLoading(true);
        setError(null);
        
        if (!productId) {
          throw new Error('Thiếu tham số product trong URL');
        }
        
        // Fetch config from acfmart.vn
        const data = await getQRConfig(productId, shopId);
        
        if (!data.success || !data.data) {
          throw new Error('Dữ liệu cấu hình QR không hợp lệ');
        }
        
        setConfig(data.data);
      } catch (err) {
        console.error('Lỗi khi lấy cấu hình QR:', err);
        setError(err instanceof Error ? err.message : 'Không thể kết nối với hệ thống acfmart.vn');
      } finally {
        setLoading(false);
      }
    };
    
    fetchConfig();
  }, [productId, shopId]);

  return { config, loading, error };
};