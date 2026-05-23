import { auth } from './firebase';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'https://api.acfmart.vn/v1';

async function getAuthHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) throw new Error('Chua dang nhap');
  const token = await user.getIdToken();
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...headers, ...(options?.headers as Record<string, string> || {}) },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `API error ${res.status}`);
  }
  return res.json();
}

async function fetchPublic<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `API error ${res.status}`);
  }
  return res.json();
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

export type BatchStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'PRINTED' | 'ACTIVE' | 'REVOKED';

export interface QRBatch {
  batchId: string;
  productId: string;
  productName: string;
  templateId: string;
  quantity: number;
  status: BatchStatus;
  serialStart: string;
  serialEnd: string;
  createdAt: string;
  updatedAt: string;
  printedAt: string | null;
  activatedAt: string | null;
  revokedAt: string | null;
  revokeReason: string | null;
}

export interface DashboardStats {
  totalIssued: number;
  totalActive: number;
  totalPrinted: number;
  validScans: number;
  suspiciousScans: number;
  revokedCodes: number;
  weeklyChart: { name: string; printed: number; scanned: number }[];
}

export interface VerifyResult {
  valid: boolean;
  token: string;
  productName: string;
  brand: string;
  sku: string;
  serial: string;
  vendor: {
    name: string;
    verified: boolean;
  };
  issuedAt: string;
  status: 'ACTIVE' | 'REVOKED' | 'UNKNOWN';
  scanCount: number;
  maxScans: number;
  suspicious: boolean;
  suspiciousReason: string | null;
}

export interface VerificationLog {
  id: string;
  token: string;
  serial: string;
  productName: string;
  scannedAt: string;
  ip: string;
  location: string | null;
  result: 'VALID' | 'INVALID' | 'SUSPICIOUS' | 'REVOKED';
  userAgent: string | null;
}

export interface SuspiciousAlert {
  id: string;
  token: string;
  serial: string;
  productName: string;
  reason: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  detectedAt: string;
  location: string | null;
  scanCount: number;
  resolved: boolean;
}

export interface LabelTemplate {
  templateId: string;
  name: string;
  description: string;
  preview: string | null;
  type: 'rectangular' | 'circular' | 'standard';
}

export interface PrinterProfile {
  profileId: string;
  shopId: string;
  printerModel: string;
  connectionType: 'usb' | 'lan';
  ipAddress: string | null;
  dpi: number;
  labelWidth: number;
  labelHeight: number;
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
  // Vendor / Profile
  async getVendorProfile(): Promise<VendorProfile> {
    const res = await fetchApi<{ data: VendorProfile }>('/vendor/profile');
    return res.data;
  },

  // Products
  async getProducts(status = 'approved'): Promise<{ products: SellerProduct[]; total: number }> {
    const res = await fetchApi<{ data: { products: SellerProduct[]; total: number } }>(
      `/products?status=${encodeURIComponent(status)}`,
    );
    return res.data;
  },

  async getQRConfig(productId: string): Promise<QRConfig> {
    const res = await fetchApi<{ data: QRConfig }>(`/qr/config/${encodeURIComponent(productId)}`);
    return res.data;
  },

  // Batch QR
  async createBatch(payload: {
    productId: string;
    templateId: string;
    quantity: number;
  }): Promise<QRBatch> {
    const res = await fetchApi<{ data: QRBatch }>('/qr/batches', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async listBatches(params?: { status?: BatchStatus; page?: number; limit?: number }): Promise<{ batches: QRBatch[]; total: number }> {
    const qs = new URLSearchParams();
    if (params?.status) qs.set('status', params.status);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    const query = qs.toString() ? `?${qs}` : '';
    const res = await fetchApi<{ data: { batches: QRBatch[]; total: number } }>(`/qr/batches${query}`);
    return res.data;
  },

  async getBatch(batchId: string): Promise<QRBatch> {
    const res = await fetchApi<{ data: QRBatch }>(`/qr/batches/${encodeURIComponent(batchId)}`);
    return res.data;
  },

  async updateBatchStatus(batchId: string, status: BatchStatus, reason?: string): Promise<QRBatch> {
    const res = await fetchApi<{ data: QRBatch }>(`/qr/batches/${encodeURIComponent(batchId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, reason }),
    });
    return res.data;
  },

  getPrintFileUrl(batchId: string, format: 'pdf' | 'zpl' = 'pdf'): string {
    return `${API_BASE}/qr/batches/${encodeURIComponent(batchId)}/print-file?format=${format}`;
  },

  // Dashboard
  async getDashboardStats(): Promise<DashboardStats> {
    const res = await fetchApi<{ data: DashboardStats }>('/qr/dashboard');
    return res.data;
  },

  // Label templates
  async getTemplates(): Promise<LabelTemplate[]> {
    const res = await fetchApi<{ data: LabelTemplate[] }>('/qr/templates');
    return res.data;
  },

  // Public verify (no auth)
  async verifyToken(token: string): Promise<VerifyResult> {
    const res = await fetchPublic<{ data: VerifyResult }>(`/qr/verify/${encodeURIComponent(token)}`);
    return res.data;
  },

  // Verification history
  async getVerificationHistory(params?: { page?: number; limit?: number }): Promise<{ logs: VerificationLog[]; total: number }> {
    const qs = new URLSearchParams();
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    const query = qs.toString() ? `?${qs}` : '';
    const res = await fetchApi<{ data: { logs: VerificationLog[]; total: number } }>(`/qr/verification-logs${query}`);
    return res.data;
  },

  // Suspicious alerts
  async getSuspiciousAlerts(params?: { resolved?: boolean; page?: number; limit?: number }): Promise<{ alerts: SuspiciousAlert[]; total: number }> {
    const qs = new URLSearchParams();
    if (params?.resolved !== undefined) qs.set('resolved', String(params.resolved));
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    const query = qs.toString() ? `?${qs}` : '';
    const res = await fetchApi<{ data: { alerts: SuspiciousAlert[]; total: number } }>(`/qr/suspicious-alerts${query}`);
    return res.data;
  },

  async resolveAlert(alertId: string): Promise<void> {
    await fetchApi(`/qr/suspicious-alerts/${encodeURIComponent(alertId)}/resolve`, {
      method: 'PATCH',
    });
  },

  // Printer profiles
  async getPrinterProfile(): Promise<PrinterProfile | null> {
    try {
      const res = await fetchApi<{ data: PrinterProfile }>('/qr/printer-profile');
      return res.data;
    } catch {
      return null;
    }
  },

  async savePrinterProfile(profile: Omit<PrinterProfile, 'profileId' | 'shopId'>): Promise<PrinterProfile> {
    const res = await fetchApi<{ data: PrinterProfile }>('/qr/printer-profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    });
    return res.data;
  },
};
