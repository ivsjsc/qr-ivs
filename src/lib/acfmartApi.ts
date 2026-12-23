import { auth } from './firebase';

const API_V1_BASE = normalizeApiV1Base(import.meta.env.VITE_API_BASE_URL);

export function getApiBaseUrl(): string {
  return API_V1_BASE.replace(/\/v1$/, '');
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

function normalizeApiV1Base(value: string | undefined): string {
  const trimmed = (value || 'https://api.acfmart.vn/v1').trim().replace(/\/+$/, '');
  return trimmed.endsWith('/v1') ? trimmed : `${trimmed}/v1`;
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function readOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value ? value : undefined;
}

function readNumber(value: unknown, fallback = 0): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function readArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? value as T[] : [];
}

function mapPaginated<T>(value: unknown, mapper: (item: unknown) => T): BackendPaginated<T> {
  const source = unwrapData(value);

  if (Array.isArray(source)) {
    const items = source.map(mapper);
    return {
      items,
      page: 1,
      limit: items.length,
      total: items.length,
    };
  }

  const record = isRecord(source) ? source : {};
  const items = readArray<unknown>(record.items).map(mapper);

  return {
    items,
    page: readNumber(record.page, 1),
    limit: readNumber(record.limit, items.length),
    total: readNumber(record.total, items.length),
  };
}

function toQueryString(params: Record<string, string | number | boolean | undefined | null>): string {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  }

  const value = search.toString();
  return value ? `?${value}` : '';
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

interface BackendPaginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
}

interface BackendSellerDashboard {
  totalProducts?: number;
  totalQrBatches?: number;
  totalQrCodes?: number;
  totalVerifiedScans?: number;
  totalInvalidScans?: number;
  totalSuspiciousAlerts?: number;
  recentScans?: BackendSellerScanLog[];
  recentBatches?: BackendQrBatch[];
}

interface BackendQrBatch {
  id: string;
  productId: string;
  skuId?: string | null;
  quantity: number;
  status: string;
  product?: {
    id: string;
    name?: string | null;
    brand?: string | null;
    code?: string;
  };
  qrCodeCount?: number;
  printJobCount?: number;
  request?: {
    id: string;
    status: string;
    quantity: number;
    createdAt: string;
    reviewedAt?: string | null;
  };
  qrCodes?: BackendPaginated<{
    serialNo?: string | null;
    publicCode?: string | null;
    status?: string;
    activatedAt?: string | null;
  }>;
  createdAt: string;
  updatedAt: string;
}

interface BackendSellerScanLog {
  id: string;
  publicCode?: string | null;
  result?: string;
  qrStatus?: string | null;
  riskScore?: number | null;
  batchId?: string | null;
  product?: {
    id?: string;
    name?: string | null;
    brand?: string | null;
  };
  createdAt?: string;
}

interface BackendSellerRiskEvent {
  id: string;
  publicCode?: string | null;
  ruleCode?: string;
  severity?: string;
  message?: string;
  batchId?: string | null;
  product?: {
    id?: string;
    name?: string | null;
    brand?: string | null;
  };
  createdAt?: string;
}

interface BackendPrinterProfileResponse {
  sellerId: string;
  profile: Partial<PrinterProfile> | null;
  updatedAt?: string | null;
}

interface BackendPrintFileResponse {
  batch?: {
    id: string;
    status: string;
    quantity: number;
  };
  printJob?: Record<string, unknown>;
  exportFile?: {
    id: string;
    format?: string;
    storageKey?: string;
    downloadUrl?: string;
    fileSize?: number;
    checksum?: string;
    generatedAt?: string;
  };
}

export interface AdminQrDashboard {
  totalEnterprises: number;
  totalQrCodesIssued: number;
  totalVerifications: number;
  suspiciousAlerts: number;
  alertDeltaPercent: number | null;
  monthlyActivity: { month: string; issued: number; verified: number; flagged: number }[];
  enterpriseStatus: { status: string; count: number }[];
}

export interface AdminQrEnterprise {
  id: string;
  code?: string;
  name: string;
  totalQrCodes: number;
  totalVerifications: number;
  suspiciousCount: number;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminQrExportMetadata {
  exportId: string;
  format: string;
  generatedAt?: string;
  notImplemented: boolean;
  downloadUrl: string | null;
  scope: string;
  message?: string;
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

function mapBatchStatus(status: string | undefined, requestStatus?: string): BatchStatus {
  const normalizedRequest = (requestStatus || '').toUpperCase();

  if (['PENDING_ADMIN_APPROVAL', 'SUBMITTED', 'UNDER_REVIEW'].includes(normalizedRequest)) {
    return 'PENDING_APPROVAL';
  }

  switch ((status || '').toUpperCase()) {
    case 'CREATED':
    case 'PENDING_PRINT':
      return 'APPROVED';
    case 'PRINTING':
    case 'PRINTED':
    case 'PARTIALLY_PRINTED':
      return 'PRINTED';
    case 'ACTIVATED':
    case 'ACTIVE':
      return 'ACTIVE';
    case 'VOIDED':
    case 'FAILED':
    case 'REJECTED':
    case 'REVOKED':
      return 'REVOKED';
    default:
      return 'APPROVED';
  }
}

function mapStatusFilter(status?: BatchStatus): string | undefined {
  switch (status) {
    case 'APPROVED':
      return 'CREATED';
    case 'PRINTED':
      return 'PRINTED';
    case 'REVOKED':
      return 'VOIDED';
    default:
      return undefined;
  }
}

function mapQrBatch(batch: BackendQrBatch): QRBatch {
  const qrItems = batch.qrCodes?.items || [];
  const firstQr = qrItems[0];
  const lastQr = qrItems[qrItems.length - 1];
  const timestamp = batch.createdAt || new Date().toISOString();

  return {
    batchId: batch.id,
    productId: batch.productId,
    productName: batch.product?.name || batch.product?.code || batch.productId,
    templateId: 'backend-template',
    quantity: batch.quantity,
    status: mapBatchStatus(batch.status, batch.request?.status),
    serialStart: firstQr?.serialNo || 'N/A',
    serialEnd: lastQr?.serialNo || 'N/A',
    createdAt: timestamp,
    updatedAt: batch.updatedAt || timestamp,
    printedAt: ['PRINTING', 'PRINTED', 'PARTIALLY_PRINTED'].includes((batch.status || '').toUpperCase()) ? batch.updatedAt : null,
    activatedAt: firstQr?.activatedAt || null,
    revokedAt: ['VOIDED', 'FAILED'].includes((batch.status || '').toUpperCase()) ? batch.updatedAt : null,
    revokeReason: null,
  };
}

function mapDashboardStats(response: BackendSellerDashboard): DashboardStats {
  const recentScans = response.recentScans || [];
  const recentBatches = response.recentBatches || [];
  const dayFormatter = new Intl.DateTimeFormat('vi-VN', { weekday: 'short' });
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return {
      key: date.toISOString().slice(0, 10),
      name: dayFormatter.format(date),
      printed: 0,
      scanned: 0,
    };
  });
  const dayByKey = new Map(days.map((day) => [day.key, day]));

  for (const scan of recentScans) {
    const key = scan.createdAt ? new Date(scan.createdAt).toISOString().slice(0, 10) : '';
    const day = dayByKey.get(key);
    if (day) day.scanned += 1;
  }

  for (const batch of recentBatches) {
    const key = batch.createdAt ? new Date(batch.createdAt).toISOString().slice(0, 10) : '';
    const day = dayByKey.get(key);
    if (day) day.printed += batch.quantity || 0;
  }

  return {
    totalIssued: response.totalQrCodes || 0,
    totalActive: response.totalQrCodes || 0,
    totalPrinted: recentBatches
      .filter((batch) => ['PRINTING', 'PRINTED', 'PARTIALLY_PRINTED'].includes((batch.status || '').toUpperCase()))
      .reduce((sum, batch) => sum + (batch.quantity || 0), 0),
    validScans: response.totalVerifiedScans || 0,
    suspiciousScans: response.totalSuspiciousAlerts || 0,
    revokedCodes: response.totalInvalidScans || 0,
    weeklyChart: days,
  };
}

function mapVerificationLog(log: BackendSellerScanLog): VerificationLog {
  const result = (log.result || '').toUpperCase();

  return {
    id: log.id,
    token: log.publicCode || '',
    serial: log.publicCode || log.batchId || log.id,
    productName: log.product?.name || 'Sản phẩm chưa có tên',
    scannedAt: log.createdAt || new Date().toISOString(),
    ip: '',
    location: null,
    result: result === 'GENUINE' ? 'VALID' : result === 'SUSPECT' ? 'SUSPICIOUS' : result === 'VOIDED' ? 'REVOKED' : 'INVALID',
    userAgent: null,
  };
}

function mapSuspiciousAlert(alert: BackendSellerRiskEvent): SuspiciousAlert {
  const severity = (alert.severity || '').toUpperCase();

  return {
    id: alert.id,
    token: alert.publicCode || '',
    serial: alert.publicCode || alert.batchId || alert.id,
    productName: alert.product?.name || 'Sản phẩm chưa có tên',
    reason: alert.message || alert.ruleCode || 'Hệ thống phát hiện dấu hiệu bất thường',
    severity: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(severity)
      ? (severity as SuspiciousAlert['severity'])
      : 'MEDIUM',
    detectedAt: alert.createdAt || new Date().toISOString(),
    location: null,
    scanCount: 0,
    resolved: false,
  };
}

function mapPrinterProfile(response: BackendPrinterProfileResponse): PrinterProfile | null {
  if (!response.profile) {
    return null;
  }

  const profile = response.profile;
  return {
    profileId: String(profile.profileId || response.sellerId),
    shopId: String(profile.shopId || response.sellerId),
    printerModel: String(profile.printerModel || ''),
    connectionType: profile.connectionType === 'lan' ? 'lan' : 'usb',
    ipAddress: typeof profile.ipAddress === 'string' ? profile.ipAddress : null,
    dpi: Number(profile.dpi || 203),
    labelWidth: Number(profile.labelWidth || 50),
    labelHeight: Number(profile.labelHeight || 30),
  };
}

function mapAdminQrDashboard(response: unknown): AdminQrDashboard {
  const source = unwrapData(response);
  const record = isRecord(source) ? source : {};

  const monthlyActivity = readArray<unknown>(record.monthlyActivity).map((item) => {
    const activity = isRecord(item) ? item : {};
    return {
      month: readString(activity.month, ''),
      issued: readNumber(activity.issued),
      verified: readNumber(activity.verified),
      flagged: readNumber(activity.flagged),
    };
  });

  const enterpriseStatus = readArray<unknown>(record.enterpriseStatus).map((item) => {
    const status = isRecord(item) ? item : {};
    return {
      status: readString(status.status, 'UNKNOWN'),
      count: readNumber(status.count),
    };
  });

  return {
    totalEnterprises: readNumber(record.totalEnterprises),
    totalQrCodesIssued: readNumber(record.totalQrCodesIssued),
    totalVerifications: readNumber(record.totalVerifications),
    suspiciousAlerts: readNumber(record.suspiciousAlerts),
    alertDeltaPercent: record.alertDeltaPercent === null || record.alertDeltaPercent === undefined
      ? null
      : readNumber(record.alertDeltaPercent),
    monthlyActivity,
    enterpriseStatus,
  };
}

function mapAdminQrEnterprise(value: unknown): AdminQrEnterprise {
  const source = isRecord(value) ? value : {};
  const id = readString(source.id)
    || readString(source.enterpriseId)
    || readString(source.sellerId)
    || readString(source.code, 'unknown');

  return {
    id,
    code: readOptionalString(source.code),
    name: readString(source.name)
      || readString(source.displayName)
      || readString(source.legalName)
      || id,
    totalQrCodes: readNumber(source.totalQrCodes ?? source.totalQrCodesIssued),
    totalVerifications: readNumber(source.totalVerifications),
    suspiciousCount: readNumber(source.suspiciousCount ?? source.suspiciousAlerts),
    status: readString(source.status, 'UNKNOWN'),
    createdAt: readOptionalString(source.createdAt),
    updatedAt: readOptionalString(source.updatedAt),
  };
}

function mapAdminQrExportMetadata(response: unknown): AdminQrExportMetadata {
  const source = unwrapData(response);
  const record = isRecord(source) ? source : {};

  return {
    exportId: readString(record.exportId, 'admin-qr-export'),
    format: readString(record.format, 'json'),
    generatedAt: readOptionalString(record.generatedAt),
    notImplemented: Boolean(record.notImplemented),
    downloadUrl: readString(record.downloadUrl, '') || null,
    scope: readString(record.scope, 'admin-qr'),
    message: readOptionalString(record.message),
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

  async listBatches(params?: { status?: BatchStatus; page?: number; limit?: number }): Promise<{ batches: QRBatch[]; total: number }> {
    const backendStatus = mapStatusFilter(params?.status);
    const res = await fetchApi<BackendPaginated<BackendQrBatch>>(
      `/sellers/me/qr-batches${toQueryString({
        status: backendStatus,
        page: params?.page,
        limit: params?.limit,
      })}`,
    );
    const batches = res.items.map(mapQrBatch);
    const filtered = params?.status && !backendStatus
      ? batches.filter((batch) => batch.status === params.status)
      : batches;
    return { batches: filtered, total: params?.status && !backendStatus ? filtered.length : res.total };
  },

  async getBatch(batchId: string): Promise<QRBatch> {
    const res = await fetchApi<BackendQrBatch>(`/sellers/me/qr-batches/${encodeURIComponent(batchId)}`);
    return mapQrBatch(res);
  },

  async updateBatchStatus(_batchId: string, _status: BatchStatus, _reason?: string): Promise<QRBatch> {
    featureUnavailable('cập nhật trạng thái batch QR từ seller', '/v1/sellers/me/qr-batches/:id/status');
  },

  async getPrintFileUrl(batchId: string, format: 'pdf' | 'zpl' = 'pdf'): Promise<string> {
    const res = await fetchApi<BackendPrintFileResponse>(
      `/sellers/me/qr-batches/${encodeURIComponent(batchId)}/print-file${toQueryString({ format })}`,
    );
    const exportFile = res.exportFile;

    if (!exportFile) {
      throw new Error('Backend chưa có file in cho batch này');
    }

    if (exportFile.downloadUrl) {
      return exportFile.downloadUrl;
    }

    if (exportFile.storageKey?.startsWith('http')) {
      return exportFile.storageKey;
    }

    const blob = new Blob([JSON.stringify(res, null, 2)], { type: 'application/json' });
    return URL.createObjectURL(blob);
  },

  // Dashboard
  async getDashboardStats(): Promise<DashboardStats> {
    const res = await fetchApi<BackendSellerDashboard>('/sellers/me/dashboard');
    return mapDashboardStats(res);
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
  async getVerificationHistory(params?: { page?: number; limit?: number }): Promise<{ logs: VerificationLog[]; total: number }> {
    const res = await fetchApi<BackendPaginated<BackendSellerScanLog>>(
      `/sellers/me/verification-logs${toQueryString({ page: params?.page, limit: params?.limit })}`,
    );
    return { logs: res.items.map(mapVerificationLog), total: res.total };
  },

  // Suspicious alerts
  async getSuspiciousAlerts(params?: { resolved?: boolean; page?: number; limit?: number }): Promise<{ alerts: SuspiciousAlert[]; total: number }> {
    const res = await fetchApi<BackendPaginated<BackendSellerRiskEvent>>(
      `/sellers/me/suspicious-alerts${toQueryString({
        status: params?.resolved ? 'ALL' : 'OPEN',
        page: params?.page,
        limit: params?.limit,
      })}`,
    );
    return { alerts: res.items.map(mapSuspiciousAlert), total: res.total };
  },

  async resolveAlert(_alertId: string): Promise<void> {
    featureUnavailable('xử lý cảnh báo nghi vấn của seller', '/v1/sellers/me/suspicious-alerts/:id/resolve');
  },

  // Printer profiles
  async getPrinterProfile(): Promise<PrinterProfile | null> {
    const res = await fetchApi<BackendPrinterProfileResponse>('/sellers/me/printer-profile');
    return mapPrinterProfile(res);
  },

  async savePrinterProfile(profile: Omit<PrinterProfile, 'profileId' | 'shopId'>): Promise<PrinterProfile> {
    const res = await fetchApi<BackendPrinterProfileResponse>('/sellers/me/printer-profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    });
    const mapped = mapPrinterProfile(res);
    if (!mapped) {
      throw new Error('Backend không trả về cấu hình máy in đã lưu');
    }
    return mapped;
  },

  // Admin QRVerified console
  async getAdminQrDashboard(): Promise<AdminQrDashboard> {
    const res = await fetchApi<unknown>('/admin/qr/dashboard');
    return mapAdminQrDashboard(res);
  },

  async listAdminQrEnterprises(params?: {
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
    sort?: string;
    direction?: 'asc' | 'desc';
  }): Promise<BackendPaginated<AdminQrEnterprise>> {
    const res = await fetchApi<unknown>(
      `/admin/qr/enterprises${toQueryString({
        search: params?.search,
        status: params?.status,
        page: params?.page,
        limit: params?.limit,
        sort: params?.sort,
        direction: params?.direction,
      })}`,
    );
    return mapPaginated(res, mapAdminQrEnterprise);
  },

  async exportAdminQrSummary(): Promise<AdminQrExportMetadata> {
    const res = await fetchApi<unknown>('/admin/qr/export');
    return mapAdminQrExportMetadata(res);
  },
};
