import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getImageUrl } from '../utils/imageUtils';
import LoadingSpinner from '../components/common/LoadingSpinner';

const MainCategoryPage = () => {
  const { slug } = useParams();
  const [mainCategory, setMainCategory] = useState(null);
  const [subCategories, setSubCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    fetchMainCategoryAndSubCategories();
  }, [slug]);

  const fetchMainCategoryAndSubCategories = async () => {
    setIsLoading(true);
    setError('');

    try {
      // Fetch main category details
      const mainCategoryResponse = await fetch(`${API_URL}/main-categories/slug/${slug}?isActive=true`);
      const mainCategoryData = await mainCategoryResponse.json();

      if (mainCategoryData.success) {
        setMainCategory(mainCategoryData.mainCategory);

        // Fetch sub categories for this main category using slug
        const subCategoriesResponse = await fetch(`${API_URL}/sub-categories?mainCategory=${slug}&isActive=true`);
        const subCategoriesData = await subCategoriesResponse.json();

        if (subCategoriesData.success) {
          setSubCategories(subCategoriesData.subCategories || []);
        } else {
          setSubCategories([]);
        }
      } else {
        setError('Main category not found');
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to connect to server.');
      setSubCategories([]);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="pt-[113px] min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !mainCategory) {
    return (
      <div className="pt-[113px] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg">{error || 'Main category not found'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-[113px] min-h-screen bg-white">
      {/* Main Category Hero */}
      <div className="relative h-64 md:h-96 overflow-hidden">
        {mainCategory.image ? (
          <div className="absolute inset-0">
            <img
              src={getImageUrl(mainCategory.image, 'maincategories')}
              alt={mainCategory.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'block';
              }}
            />
            <div className="hidden absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-black" />
          </div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-black" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30" />
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center text-white px-4 max-w-4xl"
          >
            <h1 className="text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold mb-6 uppercase tracking-tight">
              {mainCategory.name}
            </h1>
            {mainCategory.description && (
              <p className="text-xl md:text-2xl max-w-3xl mx-auto text-gray-100 leading-relaxed">
                {mainCategory.description}
              </p>
            )}
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-20">
        {/* Sub Categories Header */}
        {subCategories && subCategories.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12 text-center"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Explore {mainCategory.name}
            </h2>
            <p className="text-lg md:text-xl text-gray-600">
              Browse through our {subCategories.length} collection{subCategories.length !== 1 ? 's' : ''}
            </p>
          </motion.div>
        )}

        {/* Sub Categories Grid */}
        {subCategories && subCategories.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
            {subCategories.map((subCategory, index) => (
              <motion.div
                key={subCategory._id || subCategory.slug}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06, duration: 0.5 }}
              >
                <Link
                  to={`/sub-category/${subCategory.slug}`}
                  className="group block h-full"
                >
                  <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden h-full flex flex-col border border-gray-100">
                    {/* Image Container */}
                    <div className="relative aspect-[3/4] overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
                      {subCategory.image ? (
                        <img
                          src={getImageUrl(subCategory.image, 'subcategories')}
                          alt={subCategory.name}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300"><span class="text-gray-400 text-xs font-medium">No Image</span></div>';
                          }}
                        />
                      ) : mainCategory.image ? (
                        <img
                          src={getImageUrl(mainCategory.image, 'maincategories')}
                          alt={mainCategory.name}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300"><span class="text-gray-400 text-xs font-medium">No Image</span></div>';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300">
                          <span className="text-gray-400 text-xs font-medium">No Image</span>
                        </div>
                      )}
                      {/* Overlay gradient */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      {/* Hover effect overlay */}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300" />
                      
                      {/* Product count badge */}
                      {subCategory.productCount !== undefined && subCategory.productCount > 0 && (
                        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-md">
                          <span className="text-xs font-semibold text-gray-900">
                            {subCategory.productCount} {subCategory.productCount === 1 ? 'Item' : 'Items'}
                          </span>
                        </div>
                      )}
                      
                      {/* Hover overlay with name */}
                      <div className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm px-4 py-3 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                        <p className="text-sm font-semibold text-gray-900 text-center">
                          {subCategory.name}
                        </p>
                      </div>
                    </div>
                    
                    {/* Content */}
                    <div className="p-4 md:p-5 text-center">
                      <h3 className="text-base md:text-lg font-bold text-gray-900 group-hover:text-black transition-colors line-clamp-2">
                        {subCategory.name}
                      </h3>
                      {subCategory.productCount !== undefined && subCategory.productCount > 0 && (
                        <p className="text-xs text-gray-500 mt-1.5">
                          {subCategory.productCount} product{subCategory.productCount !== 1 ? 's' : ''}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="bg-gray-50 rounded-2xl p-12 max-w-2xl mx-auto border border-gray-200">
              <div className="mb-4">
                <svg className="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
              </div>
              <p className="text-gray-600 text-lg font-medium">
                No collections available for {mainCategory.name} yet.
              </p>
              <p className="text-gray-500 text-sm mt-2">
                Check back soon for new collections!
              </p>
            </div>
          </motion.div>
        )}
      </div>
      {/* Bottom padding */}
      <div className="pb-16 md:pb-20"></div>
    </div>
  );
};

export default MainCategoryPage;

