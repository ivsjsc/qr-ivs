export type QrVerificationStatus = 'GENUINE' | 'SUSPECT' | 'INVALID' | 'VOIDED' | 'EXPIRED';

export interface QrVerificationResponse {
  result: QrVerificationStatus;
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

export interface QrVerificationClientOptions {
  /** API base URL including the version prefix, for example https://api.example.com/v1. */
  baseUrl: string;
  /** Optional fetch-compatible implementation, primarily for testing or custom runtimes. */
  fetchImpl?: typeof fetch;
}

export interface QrVerificationClient {
  /** Calls GET {baseUrl}/verify/{token} without credentials. */
  verify(token: string): Promise<QrVerificationResponse>;
}

export declare class QrVerificationError extends Error {
  readonly status: number | null;
  constructor(message: string, options?: { status?: number | null; cause?: unknown });
}

export declare function createQrVerificationClient(
  options: QrVerificationClientOptions,
): QrVerificationClient;
