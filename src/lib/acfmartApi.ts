import { auth } from './firebase';

const API_ORIGIN = normalizeApiOrigin(import.meta.env.VITE_API_BASE_URL);
const API_V1_BASE = `${API_ORIGIN}/v1`;

export function getApiBaseUrl(): string {
  return API_ORIGIN;
}

export function getApiV1BaseUrl(): string {
  return API_V1_BASE;
}

export class FeatureUnavailableError extends Error {
  endpoint?: string;

  constructor(message: string, endpoint?: string) {
    super(message);
    this.name = 'FeatureUnavailableError';
    this.endpoint = endpoint;
  }
}

export function isFeatureUnavailableError(error: unknown): error is FeatureUnavailableError {
  return error instanceof FeatureUnavailableError
    || (typeof error === 'object' && error !== null && (error as { name?: string }).name === 'FeatureUnavailableError');
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) throw new Error('Vui lòng đăng nhập để sử dụng tính năng này');
  const token = await user.getIdToken();
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    'x-user-id': user.uid,
  };
}

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const headers = new Headers(await getAuthHeaders());
  if (options?.headers) {
    new Headers(options.headers).forEach((value, key) => headers.set(key, value));
  }

  const res = await fetch(buildV1Url(path), {
    ...options,
    headers,
  });

  if (!res.ok) {
    const body = await readJson(res);
    throw new Error(toApiErrorMessage(res.status, body));
  }

  return readJson(res) as Promise<T>;
}

async function fetchPublic<T>(path: string): Promise<T> {
  const res = await fetch(buildV1Url(path));
  if (!res.ok) {
    const body = await readJson(res);
    throw new Error(toApiErrorMessage(res.status, body));
  }
  return readJson(res) as Promise<T>;
}

function buildV1Url(path: string): string {
  return `${API_V1_BASE}${path.startsWith('/') ? path : `/${path}`}`;
}

function normalizeApiOrigin(value: string | undefined): string {
  const trimmed = (value || 'https://api.acfmart.vn').trim().replace(/\/+$/, '');
  return trimmed.endsWith('/v1') ? trimmed.slice(0, -3) : trimmed;
}

async function readJson(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function unwrapData<T>(value: T | { data: T }): T {
  return value && typeof value === 'object' && 'data' in value ? (value as { data: T }).data : value as T;
}

function toApiErrorMessage(status: number, body: unknown): string {
  if (body && typeof body === 'object' && 'message' in body && typeof (body as { message?: unknown }).message === 'string') {
    return (body as { message: string }).message;
  }
  return `API error ${status}`;
}

function featureUnavailable(feature: string, endpoint?: string): never {
  throw new FeatureUnavailableError(`Tính năng ${feature} cần API backend bổ sung.`, endpoint);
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

export interface ProductBatchSummary {
  batchId: string;
  batchCode: string;
  skuId: string;
  quantity: number;
  status: string;
  producedAt: string | null;
  expiresAt: string | null;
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
  batches: ProductBatchSummary[];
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
  issuedAt: string | null;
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

interface BackendSeller {
  id: string;
  code?: string;
  displayName?: string;
  status?: string;
  profile?: {
    legalName?: string;
    contactEmail?: string;
    contactPhone?: string;
    sellerType?: string;
  };
}

interface BackendProduct {
  id: string;
  code?: string;
  publicRef?: string;
  name?: string;
  brand?: string | null;
  category?: string | null;
  status?: string;
  skus?: Array<{
    id: string;
    skuCode?: string;
    name?: string | null;
    status?: string;
  }>;
  batches?: Array<{
    id: string;
    skuId?: string;
    batchCode?: string;
    quantity?: number | null;
    status?: string;
    producedAt?: string | null;
    expiresAt?: string | null;
  }>;
}

interface BackendQrBatchRequest {
  allowed?: boolean;
  reasons?: string[];
  qrBatchRequestId?: string;
  id?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface BackendPublicVerifyResponse {
  result: 'GENUINE' | 'SUSPECT' | 'INVALID' | 'VOIDED' | 'EXPIRED';
  productSummary?: {
    name?: string;
    brand?: string;
    skuCode?: string;
    batchCode?: string;
    publicRef?: string;
  };
  sellerSummary?: {
    displayName?: string;
    verified?: boolean;
    publicRef?: string;
  };
  warningMessage?: string | null;
  supportAction?: string | null;
}

// ─── Mappers ────────────────────────────────────────────────────────

function mapVendorProfile(seller: BackendSeller): VendorProfile {
  const displayName = seller.displayName || seller.profile?.legalName || 'Người bán ACF';
  return {
    vendorId: seller.id,
    shopName: displayName,
    shopSlug: seller.code || seller.id,
    shopLogo: null,
    ownerName: seller.profile?.legalName || displayName,
    ownerEmail: seller.profile?.contactEmail || '',
    status: seller.status || 'UNKNOWN',
    kycLevel: seller.profile?.sellerType || seller.status || 'UNKNOWN',
    acfVerified: ['ACTIVE', 'APPROVED'].includes((seller.status || '').toUpperCase()),
  };
}

function mapSellerProduct(product: BackendProduct): SellerProduct {
  const batches = (product.batches || []).map((batch) => ({
    batchId: batch.id,
    batchCode: batch.batchCode || batch.id,
    skuId: batch.skuId || '',
    quantity: batch.quantity || 0,
    status: batch.status || 'UNKNOWN',
    producedAt: batch.producedAt || null,
    expiresAt: batch.expiresAt || null,
  }));
  const totalStock = batches.reduce((sum, batch) => sum + batch.quantity, 0);

  return {
    productId: product.id,
    title: product.name || product.code || product.id,
    handle: product.publicRef || product.code || product.id,
    brand: product.brand || '',
    category: product.category || '',
    thumbnail: null,
    basePrice: 0,
    totalStock,
    totalSold: 0,
    variants: (product.skus || []).map((sku) => ({
      id: sku.id,
      title: sku.name || sku.skuCode || sku.id,
      sku: sku.skuCode || sku.id,
      stock: batches
        .filter((batch) => batch.skuId === sku.id)
        .reduce((sum, batch) => sum + batch.quantity, 0),
    })),
    batches,
    acfVerified: (product.status || '').toUpperCase() === 'APPROVED',
    acfVerifyStatus: product.status || 'UNKNOWN',
  };
}

function mapQrRequestStatus(status: string | undefined): BatchStatus {
  switch ((status || '').toUpperCase()) {
    case 'QR_BATCH_CREATED':
    case 'APPROVED':
      return 'APPROVED';
    case 'REJECTED':
    case 'VOIDED':
    case 'REVOKED':
      return 'REVOKED';
    case 'PENDING_ADMIN_APPROVAL':
    default:
      return 'PENDING_APPROVAL';
  }
}

function mapVerifyResult(response: BackendPublicVerifyResponse, token: string): VerifyResult {
  const result = response.result;
  const product = response.productSummary;
  const seller = response.sellerSummary;

  return {
    valid: result === 'GENUINE',
    token,
    productName: product?.name || 'Sản phẩm chưa có thông tin công bố',
    brand: product?.brand || '',
    sku: product?.skuCode || 'N/A',
    serial: product?.batchCode || token,
    vendor: {
      name: seller?.displayName || 'ACF/IVS',
      verified: Boolean(seller?.verified),
    },
    issuedAt: null,
    status: result === 'GENUINE' ? 'ACTIVE' : ['VOIDED', 'EXPIRED'].includes(result) ? 'REVOKED' : 'UNKNOWN',
    scanCount: 0,
    maxScans: 0,
    suspicious: ['SUSPECT', 'INVALID'].includes(result),
    suspiciousReason: response.warningMessage || response.supportAction || null,
  };
}

// ─── API Methods ────────────────────────────────────────────────────

export const acfmartApi = {
  // Seller / Profile
  async getVendorProfile(): Promise<VendorProfile> {
    const res = await fetchApi<BackendSeller | { data: BackendSeller }>('/sellers/me');
    return mapVendorProfile(unwrapData(res));
  },

  // Products
  async getProducts(status = 'approved'): Promise<{ products: SellerProduct[]; total: number }> {
    const res = await fetchApi<BackendProduct[] | { data: BackendProduct[] }>('/sellers/me/products');
    const products = unwrapData(res).map(mapSellerProduct);
    const wantedStatus = status.toUpperCase();
    const filtered = wantedStatus === 'ALL'
      ? products
      : products.filter((product) => product.acfVerifyStatus.toUpperCase() === wantedStatus);
    return { products: filtered, total: filtered.length };
  },

  async getQRConfig(_productId: string): Promise<QRConfig> {
    featureUnavailable('cấu hình QR theo sản phẩm', '/v1/qr/config/:productId');
  },

  // Batch QR
  async createBatch(payload: {
    productId: string;
    productBatchId?: string;
    templateId: string;
    quantity: number;
  }): Promise<QRBatch> {
    if (!payload.productBatchId) {
      throw new FeatureUnavailableError(
        'Tạo tem QR cần lô sản phẩm đã được backend ghi nhận trước khi gửi yêu cầu cấp QR.',
        '/v1/sellers/me/products/:productId/qr-batches/request',
      );
    }

    const res = await fetchApi<BackendQrBatchRequest | { data: BackendQrBatchRequest }>(
      `/sellers/me/products/${encodeURIComponent(payload.productId)}/qr-batches/request`,
      {
        method: 'POST',
        body: JSON.stringify({
          productBatchId: payload.productBatchId,
          quantity: payload.quantity,
        }),
      },
    );
    const request = unwrapData(res);

    if (request.allowed === false) {
      throw new Error(`Backend chưa cho phép tạo QR: ${(request.reasons || ['UNKNOWN']).join(', ')}`);
    }

    const requestId = request.qrBatchRequestId || request.id;
    if (!requestId) {
      throw new Error('Backend không trả về mã yêu cầu tạo QR');
    }

    const timestamp = request.createdAt || new Date().toISOString();
    return {
      batchId: requestId,
      productId: payload.productId,
      productName: 'Yêu cầu tạo tem QR',
      templateId: payload.templateId,
      quantity: payload.quantity,
      status: mapQrRequestStatus(request.status),
      serialStart: 'N/A',
      serialEnd: 'N/A',
      createdAt: timestamp,
      updatedAt: request.updatedAt || timestamp,
      printedAt: null,
      activatedAt: null,
      revokedAt: null,
      revokeReason: null,
    };
  },

  async listBatches(_params?: { status?: BatchStatus; page?: number; limit?: number }): Promise<{ batches: QRBatch[]; total: number }> {
    featureUnavailable('danh sách batch QR của seller', '/v1/sellers/me/qr-batches');
  },

  async getBatch(_batchId: string): Promise<QRBatch> {
    featureUnavailable('chi tiết batch QR của seller', '/v1/sellers/me/qr-batches/:id');
  },

  async updateBatchStatus(_batchId: string, _status: BatchStatus, _reason?: string): Promise<QRBatch> {
    featureUnavailable('cập nhật trạng thái batch QR từ seller', '/v1/sellers/me/qr-batches/:id/status');
  },

  getPrintFileUrl(_batchId: string, _format: 'pdf' | 'zpl' = 'pdf'): string {
    featureUnavailable('tải file in PDF/ZPL từ batch QR seller', '/v1/sellers/me/qr-batches/:id/print-file');
  },

  // Dashboard
  async getDashboardStats(): Promise<DashboardStats> {
    featureUnavailable('dashboard/stats cho seller', '/v1/sellers/me/dashboard');
  },

  // Label templates
  async getTemplates(): Promise<LabelTemplate[]> {
    featureUnavailable('danh sách mẫu tem cho seller', '/v1/sellers/me/print-templates');
  },

  // Public verify (no auth)
  async verifyToken(token: string): Promise<VerifyResult> {
    const res = await fetchPublic<BackendPublicVerifyResponse | { data: BackendPublicVerifyResponse }>(
      `/verify/${encodeURIComponent(token)}`,
    );
    return mapVerifyResult(unwrapData(res), token);
  },

  // Verification history
  async getVerificationHistory(_params?: { page?: number; limit?: number }): Promise<{ logs: VerificationLog[]; total: number }> {
    featureUnavailable('lịch sử xác minh của seller', '/v1/sellers/me/verification-logs');
  },

  // Suspicious alerts
  async getSuspiciousAlerts(_params?: { resolved?: boolean; page?: number; limit?: number }): Promise<{ alerts: SuspiciousAlert[]; total: number }> {
    featureUnavailable('cảnh báo nghi vấn của seller', '/v1/sellers/me/suspicious-alerts');
  },

  async resolveAlert(_alertId: string): Promise<void> {
    featureUnavailable('xử lý cảnh báo nghi vấn của seller', '/v1/sellers/me/suspicious-alerts/:id/resolve');
  },

  // Printer profiles
  async getPrinterProfile(): Promise<PrinterProfile | null> {
    featureUnavailable('cấu hình máy in theo seller', '/v1/sellers/me/printer-profile');
  },

  async savePrinterProfile(_profile: Omit<PrinterProfile, 'profileId' | 'shopId'>): Promise<PrinterProfile> {
    featureUnavailable('lưu cấu hình máy in theo seller', '/v1/sellers/me/printer-profile');
  },
};
