import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import ProductGallery from '../components/ui/ProductGallery';
import SizeChart from '../components/ui/SizeChart';
import WhatsAppButton from '../components/ui/WhatsAppButton';
import ProductCard from '../components/ui/ProductCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

const ProductDetail = () => {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    fetchProduct();
  }, [slug]);

  const fetchProduct = async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_URL}/products/slug/${slug}`);
      const data = await response.json();
      
      if (data.success && data.product) {
        setProduct(data.product);
        // Fetch related products
        fetchRelatedProducts(data.product.category, data.product._id);
      } else {
        setError('Product not found');
      }
    } catch (err) {
      console.error('Error fetching product:', err);
      setError('Failed to load product');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchRelatedProducts = async (category, currentProductId) => {
    try {
      const response = await fetch(`${API_URL}/products?category=${category}&isActive=true&limit=5`);
      const data = await response.json();
      if (data.success) {
        // Filter out current product and limit to 4
        const filtered = data.products
          .filter((p) => p._id !== currentProductId)
          .slice(0, 4);
        setRelatedProducts(filtered);
      }
    } catch (err) {
      console.error('Error fetching related products:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="pt-[113px] min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="pt-[113px] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Product Not Found</h1>
          <p className="text-gray-600 mb-8">{error || 'The product you\'re looking for doesn\'t exist.'}</p>
          <Link to="/products">
            <button className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors">
              Back to Products
            </button>
          </Link>
        </div>
      </div>
    );
  }

  // Check if optional fields have data
  const hasSizeChart = product.sizeChart && Array.isArray(product.sizeChart) && product.sizeChart.length > 0;
  const hasSizeChartNote = product.sizeChartNote && product.sizeChartNote.trim() !== '';
  const hasProductCare = product.productCare && Array.isArray(product.productCare) && product.productCare.length > 0;
  const hasPleaseNote = product.pleaseNote && Array.isArray(product.pleaseNote) && product.pleaseNote.length > 0;
  
  // Product specifications - only include fields that have values
  const productSpecs = {};
  if (product.fit && product.fit.trim() !== '') productSpecs.fit = product.fit;
  if (product.fabric && product.fabric.trim() !== '') productSpecs.fabric = product.fabric;
  if (product.print && product.print.trim() !== '') productSpecs.print = product.print;
  if (product.unisex !== undefined) productSpecs.unisex = product.unisex;
  if (product.modelHeight && product.modelHeight.trim() !== '') productSpecs.modelHeight = product.modelHeight;
  if (product.modelSize && product.modelSize.trim() !== '') productSpecs.modelSize = product.modelSize;
  
  const hasProductSpecs = Object.keys(productSpecs).length > 0;

  return (
    <div className="pt-[113px] min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-6 md:py-8 lg:py-12">

        {/* Back Button */}
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-black mb-6 md:mb-8 transition-colors text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Products
        </Link>

        {/* Main Product Grid - Mobile: Image first, then info | Desktop: Side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-12 md:mb-16">

          {/* Product Gallery - Mobile pe top mein, Desktop pe sticky left side */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:sticky lg:top-28 lg:self-start order-1 lg:order-none -mb-8 lg:mb-0"
          >
            <ProductGallery images={product.images} productName={product.name} />
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-8 order-2"
          >
            <div className="border-b border-gray-200 pb-6">
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 text-gray-900 leading-tight">
                {product.name}
              </h1>
              <p className="text-gray-700 leading-relaxed text-base md:text-lg">
                {product.description}
              </p>
            </div>

            {/* WhatsApp Button */}
            <div className="pt-4">
              <WhatsAppButton productName={product.name} size="lg" />
            </div>
          </motion.div>
        </div>

        {/* Size Chart Section - Only show if sizeChart data exists */}
        {(hasSizeChart || hasSizeChartNote) && (
          <div className="mb-12 md:mb-16 border-t border-gray-200 pt-8 md:pt-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-8 text-gray-900">Size Guide</h2>
            {hasSizeChart && (
              <div className="bg-gray-50 rounded-xl p-6 md:p-8 mb-4">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-gray-300 px-4 py-3 text-left text-sm font-medium">Size</th>
                        <th className="border border-gray-300 px-4 py-3 text-left text-sm font-medium">Chest</th>
                        <th className="border border-gray-300 px-4 py-3 text-left text-sm font-medium">Length</th>
                        <th className="border border-gray-300 px-4 py-3 text-left text-sm font-medium">Sleeve</th>
                      </tr>
                    </thead>
                    <tbody>
                      {product.sizeChart.map((size, index) => (
                        <tr key={index}>
                          <td className="border border-gray-300 px-4 py-3 text-sm">{size.size || '-'}</td>
                          <td className="border border-gray-300 px-4 py-3 text-sm">{size.chest || '-'}</td>
                          <td className="border border-gray-300 px-4 py-3 text-sm">{size.length || '-'}</td>
                          <td className="border border-gray-300 px-4 py-3 text-sm">{size.sleeve || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {hasSizeChartNote && (
              <div className="bg-gray-50 rounded-xl p-6 md:p-8">
                <p className="text-sm md:text-base text-gray-700">{product.sizeChartNote}</p>
              </div>
            )}
          </div>
        )}

        {/* Product Information Section - Only show if there's data to display */}
        {(hasProductSpecs || hasProductCare || hasPleaseNote) && (
          <div className="mb-12 md:mb-16 border-t border-gray-200 pt-8 md:pt-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-8 text-gray-900">Product Information</h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              {/* Specifications - Only show if there are specs */}
              {hasProductSpecs && (
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold mb-4 text-gray-900 border-b border-gray-200 pb-3">Product Specifications</h3>
                  <dl className="space-y-4 text-sm md:text-base">
                    {productSpecs.fit && (
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <dt className="font-medium text-gray-600">Fit</dt>
                        <dd className="font-semibold text-gray-900">{productSpecs.fit}</dd>
                      </div>
                    )}
                    {productSpecs.fabric && (
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <dt className="font-medium text-gray-600">Fabric</dt>
                        <dd className="font-semibold text-gray-900">{productSpecs.fabric}</dd>
                      </div>
                    )}
                    {productSpecs.print && (
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <dt className="font-medium text-gray-600">Print</dt>
                        <dd className="font-semibold text-gray-900">{productSpecs.print}</dd>
                      </div>
                    )}
                    {productSpecs.unisex !== undefined && (
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <dt className="font-medium text-gray-600">Unisex</dt>
                        <dd className="font-semibold text-gray-900">{productSpecs.unisex ? 'Yes' : 'No'}</dd>
                      </div>
                    )}
                    {productSpecs.modelHeight && (
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <dt className="font-medium text-gray-600">Model Height</dt>
                        <dd className="font-semibold text-gray-900">{productSpecs.modelHeight}</dd>
                      </div>
                    )}
                    {productSpecs.modelSize && (
                      <div className="flex justify-between py-2">
                        <dt className="font-medium text-gray-600">Model Wearing</dt>
                        <dd className="font-semibold text-gray-900">Size {productSpecs.modelSize}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}

              {/* Care Instructions - Only show if productCare data exists */}
              {hasProductCare && (
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold mb-4 text-gray-900 border-b border-gray-200 pb-3">Product Care</h3>
                  <ul className="space-y-3 text-gray-700 text-sm md:text-base">
                    {product.productCare.map((care, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <span className="mt-1">•</span>
                        <span>{care}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Note - Only show if pleaseNote data exists */}
            {hasPleaseNote && (
              <div className="mt-8 p-6 bg-amber-50 rounded-xl border border-amber-200">
                <h3 className="font-semibold text-gray-900 mb-3">Please Note</h3>
                <ul className="space-y-2 text-sm md:text-base text-gray-700">
                  {product.pleaseNote.map((note, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <span className="mt-1">•</span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="border-t border-gray-200 pt-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-8 text-gray-900">You May Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {relatedProducts.map((relatedProduct, index) => (
                <ProductCard key={relatedProduct._id || relatedProduct.id} product={relatedProduct} index={index} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;