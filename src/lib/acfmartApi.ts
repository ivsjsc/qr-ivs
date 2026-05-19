/**
 * API Client for acfmart.vn integration
 * Handles QR product verification and configuration
 */

const ACFMART_API_URL = import.meta.env.VITE_ACFMART_API_URL || 'https://acfmart.vn/api';

interface VerifyProductResponse {
  valid: boolean;
  shopId: string;
  shopName: string;
  shopApprovalStatus: 'pending' | 'approved' | 'rejected';
  productId: string;
  productName: string;
  stock: number;
  qrConfig?: {
    serialPrefix: string;
    startNumber: number;
    endNumber: number;
    quantity: number;
  };
  error?: string;
}

interface RecordVerificationRequest {
  shopId: string;
  productId: string;
  serial: string;
}

interface RecordVerificationResponse {
  valid: boolean;
  isAuthentic: boolean;
  shopName: string;
  productName: string;
  serial: string;
  sequence: number;
  totalSequence: number;
  message: string;
  approvedDate: string;
  approvedBy: string;
}

export const acfmartApi = {
  /**
   * Verify product exists and shop has QR approval
   * Called when user pastes link in qr-ivs
   */
  async verifyProduct(
    shopId: string,
    productId: string
  ): Promise<VerifyProductResponse> {
    try {
      const response = await fetch(
        `${ACFMART_API_URL}/verify-product?shop=${shopId}&product=${productId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        return {
          valid: false,
          error: 'Không thể kết nối tới acfmart.vn',
          shopId: '',
          shopName: '',
          shopApprovalStatus: 'rejected',
          productId: '',
          productName: '',
          stock: 0,
        };
      }

      return await response.json();
    } catch (error) {
      console.error('Error verifying product:', error);
      return {
        valid: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        shopId: '',
        shopName: '',
        shopApprovalStatus: 'rejected',
        productId: '',
        productName: '',
        stock: 0,
      };
    }
  },

  /**
   * Record that a customer scanned the QR code
   * Called when customer scans QR for verification
   */
  async recordVerification(
    data: RecordVerificationRequest
  ): Promise<RecordVerificationResponse> {
    try {
      const response = await fetch(`${ACFMART_API_URL}/qr-verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to record verification');
      }

      return await response.json();
    } catch (error) {
      console.error('Error recording verification:', error);
      throw error;
    }
  },

  /**
   * Get all QR links available for a shop
   */
  async getShopQRLinks(shopId: string) {
    try {
      const response = await fetch(`${ACFMART_API_URL}/shops/${shopId}/qr-links`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch shop QR links');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching shop QR links:', error);
      throw error;
    }
  },

  /**
   * Check if QR batch already exists
   * Prevent duplicate generation
   */
  async checkDuplicateBatch(
    shopId: string,
    productId: string,
    serialPrefix: string,
    startNumber: number,
    endNumber: number
  ) {
    try {
      const response = await fetch(`${ACFMART_API_URL}/qr-batches/check-duplicate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          shopId,
          productId,
          serialPrefix,
          startNumber,
          endNumber,
        }),
      });

      if (!response.ok) {
        return { exists: false };
      }

      return await response.json();
    } catch (error) {
      console.error('Error checking duplicate:', error);
      return { exists: false };
    }
  },
};

// API mới cho tích hợp acfmart.vn
export const getQRConfig = async (productId: string, shopId?: string) => {
  const ACFMART_API_URL = import.meta.env.VITE_ACFMART_API_URL || 'https://acfmart.vn/api';
  const response = await fetch(
    `${ACFMART_API_URL}/products/${productId}/qr-config?${shopId ? `shopId=${shopId}&` : ''}language=vi`,
    {
      headers: {
        'Authorization': `Bearer ${import.meta.env.VITE_ACFMART_API_KEY}`,
        'Content-Type': 'application/json'
      }
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Lỗi khi lấy cấu hình QR');
  }

  return response.json();
};
