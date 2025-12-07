import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getImageUrl } from '../utils/imageUtils';

const Categories = () => {
  const [mainCategories, setMainCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    fetchCategories();
    
    // Only listen for storage events (when admin updates categories) - no auto-refresh
    const handleStorageChange = (e) => {
      if (e.key === 'categoriesUpdated') {
        fetchCategories();
        localStorage.removeItem('categoriesUpdated');
      }
    };
    window.addEventListener('storage', handleStorageChange);
    
    // Also check localStorage on mount and when window gets focus
    const handleFocus = () => {
      if (localStorage.getItem('categoriesUpdated')) {
        fetchCategories();
        localStorage.removeItem('categoriesUpdated');
      }
    };
    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const fetchCategories = async () => {
    setIsLoading(true);
    setError('');
    try {
      // Fetch only main categories, no sub categories needed here
      const response = await fetch(`${API_URL}/main-categories?isActive=true`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data.success && data.mainCategories) {
        // Sort by order, then by createdAt
        const sorted = data.mainCategories.sort((a, b) => {
          if (a.order !== b.order) return a.order - b.order;
          return new Date(b.createdAt) - new Date(a.createdAt);
        });
        setMainCategories(sorted);
      } else {
        setError(data.message || 'Failed to fetch categories');
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError(err.message || 'Failed to connect to server. Please check if the backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="pt-[113px] min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-16 text-center"
        >
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 text-gray-900 tracking-tight">
            All Categories
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Explore our wide range of categories and find exactly what you're looking for.
          </p>
        </motion.div>

        {/* Categories Grid */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <LoadingSpinner />
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 max-w-md mx-auto">
              <p className="text-red-600 font-medium">{error}</p>
            </div>
          </div>
        ) : mainCategories.length === 0 ? (
          <div className="text-center py-20">
            <div className="bg-gray-50 rounded-xl p-12 max-w-md mx-auto">
              <p className="text-gray-600 text-lg">No categories found</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {mainCategories.map((mainCategory, index) => (
              <motion.div
                key={mainCategory._id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08, duration: 0.5 }}
              >
                <Link
                  to={`/main-category/${mainCategory.slug}`}
                  className="group block h-full"
                >
                  <div className="bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden h-full flex flex-col border border-gray-100">
                    {/* Image Container */}
                    <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
                      {mainCategory.image ? (
                        <img
                          src={getImageUrl(mainCategory.image, 'maincategories')}
                          alt={mainCategory.name}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300"><span class="text-gray-400 text-sm font-medium">No Image</span></div>';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300">
                          <span className="text-gray-400 text-sm font-medium">No Image</span>
                        </div>
                      )}
                      {/* Overlay gradient */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      {/* Hover effect overlay */}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300" />
                      
                      {/* Sub category count badge */}
                      {mainCategory.subCategoryCount !== undefined && mainCategory.subCategoryCount > 0 && (
                        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-lg">
                          <span className="text-xs font-semibold text-gray-900">
                            {mainCategory.subCategoryCount} {mainCategory.subCategoryCount === 1 ? 'Collection' : 'Collections'}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    {/* Content */}
                    <div className="p-6 md:p-8 flex-grow flex flex-col">
                      <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3 group-hover:text-black transition-colors">
                        {mainCategory.name}
                      </h2>
                      {mainCategory.description && (
                        <p className="text-gray-600 text-sm md:text-base mb-4 line-clamp-2 flex-grow">
                          {mainCategory.description}
                        </p>
                      )}
                      <div className="mt-auto pt-4 border-t border-gray-100">
                        <span className="inline-flex items-center gap-2 text-sm font-semibold text-gray-700 group-hover:text-black transition-colors">
                          Explore Collection
                          <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
      {/* Bottom padding */}
      <div className="pb-16 md:pb-20"></div>
    </div>
  );
};

export default Categories;

