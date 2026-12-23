import { useEffect, useState } from 'react';
import { acfmartApi, type SellerProduct } from '../lib/acfmartApi';

export const useSellerProducts = (status = 'approved') => {
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await acfmartApi.getProducts(status);
      setProducts(data.products);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách sản phẩm');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, [status]);

  return { products, loading, error, refetch: fetch };
};
