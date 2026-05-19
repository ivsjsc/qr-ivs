/**
 * API Client tích hợp acfmart.vn qua Cloud Functions
 * Auth: Firebase ID token (cùng project ecommerce-acf)
 */

import { auth } from './firebase';

const FUNCTIONS_BASE = 'https://asia-southeast1-ecommerce-acf.cloudfunctions.net';

async function getAuthHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) throw new Error('Chưa đăng nhập');
  const token = await user.getIdToken();
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

async function fetchApi<T>(endpoint: string, query?: Record<string, string>): Promise<T> {
  const headers = await getAuthHeaders();
  const qs = query ? '?' + new URLSearchParams(query).toString() : '';
  const res = await fetch(`${FUNCTIONS_BASE}/${endpoint}${qs}`, { headers });
  const data = await res.json();

  if (!res.ok || data.success === false) {
    throw new Error(data.message || `API error ${res.status}`);
  }

  return data;
}

// ─── Types ──────────────────────────────────────────────────────────

export interface VendorProfile {
  vendorId: string;
  shopName: string;
  shopSlug: string;
  shopLogo: string | null;
  ownerName: string;
  ownerEmail: string;
  status: string;
  kycLevel: string;
  acfVerified: boolean;
}

export interface ProductVariant {
  id: string;
  title: string;
  sku: string;
  stock: number;
}

export interface SellerProduct {
  productId: string;
  title: string;
  handle: string;
  brand: string;
  category: string;
  thumbnail: string | null;
  basePrice: number;
  totalStock: number;
  totalSold: number;
  variants: ProductVariant[];
  acfVerified: boolean;
  acfVerifyStatus: string;
}

export interface QRConfig {
  productId: string;
  productName: string;
  brand: string;
  shopId: string;
  vendorId: string;
  shopSlug: string;
  totalStock: number;
  variants: ProductVariant[];
  qrConfig: {
    baseUrl: string;
    urlTemplate: string;
    errorCorrection: string;
    size: number;
    margin: number;
    format: string;
  };
  qrBadge: string;
  verificationRules: string[];
  batchLimits: {
    maxPerRequest: number;
    maxPerDay: number;
  };
}

// ─── API Methods ────────────────────────────────────────────────────

export const acfmartApi = {
  async getVendorProfile(): Promise<VendorProfile> {
    const res = await fetchApi<{ success: boolean; data: VendorProfile }>('qrGuardVendorProfile');
    return res.data;
  },

  async getProducts(status = 'approved'): Promise<{ products: SellerProduct[]; total: number }> {
    const res = await fetchApi<{ success: boolean; data: { products: SellerProduct[]; total: number } }>(
      'qrGuardProducts',
      { status },
    );
    return res.data;
  },

  async getQRConfig(productId: string): Promise<QRConfig> {
    const res = await fetchApi<{ success: boolean; data: QRConfig }>(
      'qrGuardQrConfig',
      { productId },
    );
    return res.data;
  },
};
