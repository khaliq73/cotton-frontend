import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import ProductCard from '../components/ui/ProductCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getImageUrl } from '../utils/imageUtils';

const SubCategoryPage = () => {
  const { slug } = useParams();
  const [subCategory, setSubCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [sortBy, setSortBy] = useState('featured');

  const API_URL = 'http://localhost:5000/api';
  
  useEffect(() => {
    fetchSubCategoryAndProducts();
  }, [slug]);

  const fetchSubCategoryAndProducts = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      // Fetch sub category details
      const subCategoryResponse = await fetch(`${API_URL}/sub-categories/slug/${slug}?isActive=true`);
      const subCategoryData = await subCategoryResponse.json();
      
      if (subCategoryData.success) {
        setSubCategory(subCategoryData.subCategory);
        
        // Fetch products for this sub category
        const productsResponse = await fetch(`${API_URL}/products/sub-category/${slug}?isActive=true`);
        const productsData = await productsResponse.json();
        
        if (productsData.success) {
          setProducts(productsData.products);
        } else {
          setError('Failed to load products');
        }
      } else {
        setError('Sub category not found');
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to connect to server.');
    } finally {
      setIsLoading(false);
    }
  };

  // Apply sorting
  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === 'featured') {
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    }
    if (sortBy === 'best-selling') {
      return (b.bestSeller ? 1 : 0) - (a.bestSeller ? 1 : 0);
    }
    if (sortBy === 'name-asc') {
      return a.name.localeCompare(b.name);
    }
    if (sortBy === 'name-desc') {
      return b.name.localeCompare(a.name);
    }
    return 0;
  });


  if (isLoading) {
    return (
      <div className="pt-[113px] min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !subCategory) {
    return (
      <div className="pt-[113px] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg">{error || 'Sub category not found'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-[113px] min-h-screen bg-white">
      {/* Sub Category Hero */}
      <div className="relative h-64 md:h-96 overflow-hidden mb-12">
        {subCategory.image ? (
          <div className="absolute inset-0">
            <img
              src={getImageUrl(subCategory.image, 'subcategories')}
              alt={subCategory.name}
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
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center text-white px-4"
          >
            {subCategory.mainCategory && (
              <p className="text-sm md:text-base mb-2 text-gray-300 uppercase">
                {subCategory.mainCategory.name}
              </p>
            )}
            <h1 className="text-4xl md:text-6xl font-bold mb-4">{subCategory.name}</h1>
            {subCategory.description && (
              <p className="text-lg md:text-xl max-w-2xl mx-auto text-gray-200">{subCategory.description}</p>
            )}
          </motion.div>
        </div>
      </div>

      <div className="w-[90%] max-w-7xl mx-auto px-2 sm:px-3 md:px-4">
        {/* Sort and View Options - Moved to left */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-200">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent bg-white text-sm font-medium text-gray-900 hover:border-gray-400 transition-colors cursor-pointer"
          >
            <option value="featured">Featured</option>
            <option value="best-selling">Best selling</option>
            <option value="name-asc">Alphabetically, A-Z</option>
            <option value="name-desc">Alphabetically, Z-A</option>
          </select>
          <div className="text-sm text-gray-600">
            Showing <span className="font-semibold text-gray-900">{sortedProducts.length}</span> product{sortedProducts.length !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Products Grid */}
        {sortedProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 lg:gap-5">
            {sortedProducts.map((product, index) => (
              <ProductCard key={product._id || product.id} product={product} index={index} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-gray-50 rounded-lg">
            <p className="text-gray-500 text-lg">No products available in this sub category yet.</p>
          </div>
        )}
      </div>
      {/* Bottom padding */}
      <div className="pb-12 md:pb-16"></div>
    </div>
  );
};

export default SubCategoryPage;

