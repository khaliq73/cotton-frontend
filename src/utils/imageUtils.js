// Utility function to convert image paths to full URLs
import { BASE_URL } from '../helpers/constants.js';

export const getImageUrl = (imagePath, type = 'products') => {
  if (!imagePath || imagePath.trim() === '') {
    return null;
  }
  
  // If already a full URL (http:// or https://), return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  
  // If it's a relative path starting with /uploads, prepend API base URL
  if (imagePath.startsWith('/uploads/')) {
    const fullUrl = `${BASE_URL}${imagePath}`;
    return fullUrl;
  }
  
  // If it's just a filename or relative path, determine folder based on type
  if (!imagePath.startsWith('/')) {
    const folderMap = {
      'products': 'products',
      'maincategories': 'categories',
      'subcategories': 'categories',
      'categories': 'categories',
      'blogs': 'blogs',
      'blog': 'blogs'
    };
    const folder = folderMap[type] || 'products';
    const fullUrl = `${BASE_URL}/uploads/${folder}/${imagePath}`;
    return fullUrl;
  }
  
  // For any other relative path, prepend API base URL
  return `${BASE_URL}${imagePath}`;
};

// Helper to process array of images
export const getImageUrls = (images) => {
  if (!images || !Array.isArray(images) || images.length === 0) {
    return [];
  }
  return images.map(img => getImageUrl(img)).filter(Boolean);
};

