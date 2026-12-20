export const JWT_SECRET = process.env.JWT_SECRET || 'solestep-dev-secret-change-me';
export const JWT_EXPIRES_IN_SECONDS = 60 * 60; // 1 hour

export const PRODUCT_CATEGORIES = [
  'Running',
  'Outdoor',
  'Formal',
  'Casual',
  'Sports',
  'Boots',
  'Lifestyle',
  'Premium',
] as const;

export const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'] as const;

export const PAYMENT_METHODS = ['Cash on Delivery', 'Credit / Debit Card', 'Bank Transfer'] as const;

export const REQUEST_TIMEOUT_MS = 10_000;
