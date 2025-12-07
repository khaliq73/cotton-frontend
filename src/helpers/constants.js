// Base URL for backend API
export const BASE_URL = 'http://147.189.140.184:5000/';
export const API_BASE_URL = `${BASE_URL}/api`;

// Admin API Endpoints
export const ADMIN_API = {
  BASE: `${API_BASE_URL}/admin`,
  LOGIN: `${API_BASE_URL}/admin/login`,
  PROFILE: `${API_BASE_URL}/admin/profile`,
  VERIFY: `${API_BASE_URL}/admin/verify`,
  CHANGE_PASSWORD: `${API_BASE_URL}/admin/change-password`
};

// Contacts API Endpoints
export const CONTACTS_API = {
  BASE: `${API_BASE_URL}/contacts`,
  STATS: `${API_BASE_URL}/contacts/stats/summary`
};

// Main Categories API Endpoints
export const MAIN_CATEGORIES_API = {
  BASE: `${API_BASE_URL}/main-categories`,
  WITH_SUBCATEGORIES: `${API_BASE_URL}/main-categories/with-subcategories`,
  BY_SLUG: (slug) => `${API_BASE_URL}/main-categories/slug/${slug}`
};

// Sub Categories API Endpoints
export const SUB_CATEGORIES_API = {
  BASE: `${API_BASE_URL}/sub-categories`,
  BY_SLUG: (slug) => `${API_BASE_URL}/sub-categories/slug/${slug}`
};

// Products API Endpoints
export const PRODUCTS_API = {
  BASE: `${API_BASE_URL}/products`,
  BY_SLUG: (slug) => `${API_BASE_URL}/products/slug/${slug}`,
  BY_SUBCATEGORY: (slug) => `${API_BASE_URL}/products/sub-category/${slug}`
};

// Blogs API Endpoints
export const BLOGS_API = {
  BASE: `${API_BASE_URL}/blogs`,
  BY_SLUG: (slug) => `${API_BASE_URL}/blogs/slug/${slug}`,
  CATEGORIES: `${API_BASE_URL}/blogs/categories/list`,
  STATS: `${API_BASE_URL}/blogs/stats/summary`
};

// Upload API Endpoints
export const UPLOAD_API = {
  CATEGORY: `${API_BASE_URL}/upload/category`,
  PRODUCT: `${API_BASE_URL}/upload/product`
};

// Health Check
export const HEALTH_API = `${API_BASE_URL}/health`;

// Export all as a single object for convenience
export const API_ENDPOINTS = {
  BASE_URL,
  API_BASE_URL,
  ADMIN: ADMIN_API,
  CONTACTS: CONTACTS_API,
  MAIN_CATEGORIES: MAIN_CATEGORIES_API,
  SUB_CATEGORIES: SUB_CATEGORIES_API,
  PRODUCTS: PRODUCTS_API,
  BLOGS: BLOGS_API,
  UPLOAD: UPLOAD_API,
  HEALTH: HEALTH_API
};

export default API_ENDPOINTS;

