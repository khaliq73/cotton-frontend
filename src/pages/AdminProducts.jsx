import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package,
  Plus,
  Edit,
  Trash2,
  Search,
  X,
  Save,
  PlusCircle,
  MinusCircle,
  Image as ImageIcon
} from 'lucide-react';
import Sidebar from '../components/admin/Sidebar';
import Header from '../components/admin/Header';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getImageUrl, getImageUrls } from '../utils/imageUtils';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [mainCategories, setMainCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [adminData, setAdminData] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [newMessagesCount, setNewMessagesCount] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
        subCategory: '',
    category: '',
    description: '',
    images: [''],
    featured: false,
    bestSeller: false,
    newArrivals: false,
    isActive: true,
    fit: '',
    fabric: '',
    print: '',
    unisex: false,
    modelHeight: '',
    modelSize: '',
    sizeChart: [],
    sizeChartNote: '',
    productCare: [],
    pleaseNote: [],
    price: 0,
    comparePrice: 0,
    inStock: true,
    stockQuantity: 0,
    order: 0
  });
  const [imageFiles, setImageFiles] = useState({}); // Store file references

  const API_URL = 'http://localhost:5000/api/products';
  const SUB_CATEGORIES_API_URL = 'http://localhost:5000/api/sub-categories';
  const MAIN_CATEGORIES_API_URL = 'http://localhost:5000/api/main-categories';
  const CONTACTS_API_URL = 'http://localhost:5000/api/contacts';

  // Initial load - fetch sub categories first
  useEffect(() => {
    const savedAdminData = localStorage.getItem('adminData');
    if (savedAdminData) {
      setAdminData(JSON.parse(savedAdminData));
    }
    fetchSubCategories();
    fetchMainCategories();
    fetchNewMessagesCount();
    
    const interval = setInterval(() => fetchNewMessagesCount(), 30000);
    return () => clearInterval(interval);
  }, []);

  // Fetch products when filters or page changes
  useEffect(() => {
    // Always fetch products when filters change
    // If filtering by sub category, we'll handle the slug conversion in fetchProducts
    fetchProducts();
  }, [currentPage, categoryFilter, searchTerm]);

  const fetchNewMessagesCount = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${CONTACTS_API_URL}/stats/summary`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) setNewMessagesCount(data.stats.new || 0);
    } catch (err) {
      console.error('Error fetching messages count:', err);
    }
  };

  const fetchSubCategories = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(SUB_CATEGORIES_API_URL, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setSubCategories(data.subCategories);
      }
    } catch (err) {
      console.error('Error fetching sub categories:', err);
    }
  };

  const fetchMainCategories = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(MAIN_CATEGORIES_API_URL, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setMainCategories(data.mainCategories);
      }
    } catch (err) {
      console.error('Error fetching main categories:', err);
    }
  };

  const fetchProducts = async () => {
    setIsLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '12'
      });

      if (categoryFilter && categoryFilter !== 'all') {
        // Find the sub category by ID to get its slug
        const selectedSubCat = subCategories.find(sc => {
          const scId = sc._id?.toString();
          const filterId = categoryFilter.toString();
          return scId === filterId || sc._id === categoryFilter;
        });
        
        if (selectedSubCat && selectedSubCat.slug) {
          params.append('subCategory', selectedSubCat.slug);
        } else {
          console.warn('Sub category not found for filter:', categoryFilter);
          // Don't add subCategory param if we can't find it - this will show all products
        }
      }

      if (searchTerm && searchTerm.trim() !== '') {
        params.append('search', searchTerm.trim());
      }

      const url = `${API_URL}?${params.toString()}`;
      
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (data.success) {
        setProducts(data.products || []);
        setTotalPages(data.pagination?.pages || 1);
      } else {
        setError(data.message || 'Failed to fetch products');
      }
    } catch (err) {
      console.error('Error fetching products:', err);
      setError('Failed to connect to server.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name || '',
        slug: product.slug || '',
        subCategory: product.subCategory?._id || product.subCategory || '',
        category: product.category || '',
        description: product.description || '',
        images: product.images && product.images.length > 0 ? product.images : [''],
        featured: product.featured || false,
        bestSeller: product.bestSeller || false,
        newArrivals: product.newArrivals || false,
        isActive: product.isActive !== undefined ? product.isActive : true,
        fit: product.fit || '',
        fabric: product.fabric || '',
        print: product.print || '',
        unisex: product.unisex || false,
        modelHeight: product.modelHeight || '',
        modelSize: product.modelSize || '',
        sizeChart: product.sizeChart && product.sizeChart.length > 0 ? product.sizeChart : [],
        sizeChartNote: product.sizeChartNote || '',
        productCare: product.productCare && product.productCare.length > 0 ? product.productCare : [],
        pleaseNote: product.pleaseNote && product.pleaseNote.length > 0 ? product.pleaseNote : [],
        price: product.price || 0,
        comparePrice: product.comparePrice || 0,
        inStock: product.inStock !== undefined ? product.inStock : true,
        stockQuantity: product.stockQuantity || 0,
        order: product.order || 0
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        slug: '',
        subCategory: '',
        category: '',
        description: '',
        images: [''],
        featured: false,
        bestSeller: false,
        isActive: true,
        fit: '',
        fabric: '',
        print: '',
        unisex: false,
        modelHeight: '',
        modelSize: '',
        sizeChart: [],
        sizeChartNote: '',
        productCare: [],
        pleaseNote: [],
        price: 0,
        comparePrice: 0,
        inStock: true,
        stockQuantity: 0,
        order: 0
      });
      setImageFiles({});
    }
    setShowModal(true);
    setError('');
    setSuccess('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
  };

  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const handleNameChange = (e) => {
    const name = e.target.value;
    setFormData({
      ...formData,
      name,
      slug: editingProduct ? formData.slug : generateSlug(name)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validation
    if (!formData.name || !formData.slug || !formData.subCategory || !formData.category || !formData.description) {
      setError('Please fill all required fields');
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      
      // Upload new image files first
      let finalImages = [...formData.images];
      const filesToUpload = Object.entries(imageFiles);
      
      if (filesToUpload.length > 0) {
        for (const [indexStr, file] of filesToUpload) {
          const index = parseInt(indexStr);
          try {
            const uploadedUrls = await handleImageUpload([file]);
            if (uploadedUrls && uploadedUrls.length > 0) {
              finalImages[index] = uploadedUrls[0];
            }
          } catch (uploadErr) {
            setError(`Image upload failed: ${uploadErr.message}`);
            return;
          }
        }
      }

      // Filter out empty images
      finalImages = finalImages.filter(img => img && img.trim() !== '');
      
      if (finalImages.length === 0) {
        setError('At least one image is required');
        return;
      }

      const url = editingProduct 
        ? `${API_URL}/${editingProduct._id}`
        : API_URL;
      const method = editingProduct ? 'PUT' : 'POST';

      // Prepare submit data - only include fields that have values
      const submitData = {
        ...formData,
        images: finalImages
      };

      // Remove empty sizeChart array if no sizes added
      if (!submitData.sizeChart || submitData.sizeChart.length === 0 || 
          submitData.sizeChart.every(size => !size.size && !size.chest && !size.length && !size.sleeve)) {
        delete submitData.sizeChart;
      }

      // Remove empty sizeChartNote if not provided
      if (!submitData.sizeChartNote || submitData.sizeChartNote.trim() === '') {
        delete submitData.sizeChartNote;
      }

      // Remove empty productCare array if no care items added
      if (!submitData.productCare || submitData.productCare.length === 0 || 
          submitData.productCare.every(care => !care || care.trim() === '')) {
        delete submitData.productCare;
      }

      // Remove empty pleaseNote array if no notes added
      if (!submitData.pleaseNote || submitData.pleaseNote.length === 0 || 
          submitData.pleaseNote.every(note => !note || note.trim() === '')) {
        delete submitData.pleaseNote;
      }

      // Remove empty string fields
      if (!submitData.fit || submitData.fit.trim() === '') {
        delete submitData.fit;
      }
      if (!submitData.fabric || submitData.fabric.trim() === '') {
        delete submitData.fabric;
      }
      if (!submitData.print || submitData.print.trim() === '') {
        delete submitData.print;
      }
      if (!submitData.modelHeight || submitData.modelHeight.trim() === '') {
        delete submitData.modelHeight;
      }
      if (!submitData.modelSize || submitData.modelSize.trim() === '') {
        delete submitData.modelSize;
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(submitData)
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(editingProduct ? 'Product updated successfully!' : 'Product created successfully!');
        setImageFiles({}); // Clear file references
        // Immediately refresh data
        await fetchProducts();
        // Trigger navbar refresh if categories might have changed
        localStorage.setItem('categoriesUpdated', Date.now().toString());
        setTimeout(() => {
          handleCloseModal();
          setSuccess('');
        }, 1500);
      } else {
        setError(data.message || 'Failed to save product');
      }
    } catch (err) {
      console.error('Error saving product:', err);
      setError('Server error. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Product deleted successfully!');
        fetchProducts();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.message || 'Failed to delete product');
      }
    } catch (err) {
      console.error('Error deleting product:', err);
      setError('Server error. Please try again.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    window.location.href = '/admin/login';
  };

  // Size Chart helpers
  const addSizeRow = () => {
    setFormData({
      ...formData,
      sizeChart: [...formData.sizeChart, { size: '', chest: '', length: '', sleeve: '' }]
    });
  };

  const removeSizeRow = (index) => {
    const newSizeChart = formData.sizeChart.filter((_, i) => i !== index);
    setFormData({ ...formData, sizeChart: newSizeChart });
  };

  const updateSizeRow = (index, field, value) => {
    const newSizeChart = [...formData.sizeChart];
    newSizeChart[index][field] = value;
    setFormData({ ...formData, sizeChart: newSizeChart });
  };

  // Product Care helpers
  const addCareItem = () => {
    setFormData({
      ...formData,
      productCare: [...formData.productCare, '']
    });
  };

  const removeCareItem = (index) => {
    const newCare = formData.productCare.filter((_, i) => i !== index);
    setFormData({ ...formData, productCare: newCare });
  };

  const updateCareItem = (index, value) => {
    const newCare = [...formData.productCare];
    newCare[index] = value;
    setFormData({ ...formData, productCare: newCare });
  };

  // Please Note helpers
  const addNoteItem = () => {
    setFormData({
      ...formData,
      pleaseNote: [...formData.pleaseNote, '']
    });
  };

  const removeNoteItem = (index) => {
    const newNotes = formData.pleaseNote.filter((_, i) => i !== index);
    setFormData({ ...formData, pleaseNote: newNotes });
  };

  const updateNoteItem = (index, value) => {
    const newNotes = [...formData.pleaseNote];
    newNotes[index] = value;
    setFormData({ ...formData, pleaseNote: newNotes });
  };

  // Image helpers
  const handleImageUpload = async (files) => {
    try {
      const token = localStorage.getItem('adminToken');
      const formData = new FormData();
      
      Array.from(files).forEach((file) => {
        formData.append('images', file);
      });
      
      const response = await fetch('http://localhost:5000/api/upload/product?type=products', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();
      
      if (data.success) {
        return data.files.map(file => file.path);
      } else {
        throw new Error(data.message || 'Upload failed');
      }
    } catch (err) {
      console.error('Image upload error:', err);
      throw err;
    }
  };

  const handleImageFileSelect = (e, index) => {
    const file = e.target.files[0];
    if (!file) return;

    // Store file reference
    setImageFiles({ ...imageFiles, [index]: file });

    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => {
      const newImages = [...formData.images];
      newImages[index] = e.target.result; // Preview URL
      setFormData({ ...formData, images: newImages });
    };
    reader.readAsDataURL(file);
  };

  const addImageField = () => {
    setFormData({
      ...formData,
      images: [...formData.images, '']
    });
  };

  const removeImageField = (index) => {
    const newImages = formData.images.filter((_, i) => i !== index);
    setFormData({ ...formData, images: newImages.length > 0 ? newImages : [''] });
  };

  // Show all sub categories in filter dropdown (not just ones with products)
  // This allows filtering by any sub category, even if no products are currently loaded
  const availableSubCategories = subCategories;

  return (
    <div className="flex h-screen bg-gray-100">
      <AnimatePresence>
        {(isSidebarOpen || window.innerWidth >= 1024) && (
          <motion.div
            initial={{ x: -250 }}
            animate={{ x: 0 }}
            exit={{ x: -250 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-y-0 left-0 w-64 z-50 lg:relative lg:translate-x-0"
          >
            <Sidebar onLogout={handleLogout} newMessagesCount={newMessagesCount} />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          adminData={adminData}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          isSidebarOpen={isSidebarOpen}
          onLogout={handleLogout}
          onChangePassword={() => {}}
          newMessagesCount={newMessagesCount}
        />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Products</h1>
                <p className="text-gray-600 mt-1">Manage your products</p>
              </div>
              <Button
                onClick={() => handleOpenModal()}
                className="flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Product
              </Button>
            </div>

            {/* Messages */}
            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                {error}
              </div>
            )}
            {success && (
              <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
                {success}
              </div>
            )}

            {/* Filters */}
            <div className="mb-6 flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                />
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
              >
                <option value="all">All Sub Categories</option>
                {availableSubCategories.map(subCat => (
                  <option key={subCat._id} value={subCat._id}>
                    {subCat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Products Grid */}
            {isLoading ? (
              <LoadingSpinner />
            ) : products.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No products found</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                  {products.map((product) => (
                    <motion.div
                      key={product._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white rounded-lg shadow-md overflow-hidden"
                    >
                      {product.images && product.images[0] && (
                        <div className="aspect-square bg-gray-100 overflow-hidden">
                          <img
                            src={getImageUrl(product.images[0], 'products')}
                            alt={product.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.parentElement.className = 'aspect-square bg-gray-200 flex items-center justify-center';
                              e.target.parentElement.innerHTML = '<span class="text-gray-400 text-sm">No Image</span>';
                            }}
                          />
                        </div>
                      )}
                      {(!product.images || !product.images[0]) && (
                        <div className="aspect-square bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-400 text-sm">No Image</span>
                        </div>
                      )}
                      <div className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
                            {product.name}
                          </h3>
                          <div className="flex gap-1">
                            {product.featured && (
                              <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded">
                                F
                              </span>
                            )}
                            {product.bestSeller && (
                              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                                BS
                              </span>
                            )}
                            {product.newArrivals && (
                              <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">
                                NA
                              </span>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-gray-500 mb-2">{product.category}</p>
                        <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                          {product.description}
                        </p>
                        <div className="flex items-center gap-2">
                          <Button
                            onClick={() => handleOpenModal(product)}
                            variant="outline"
                            className="flex-1 flex items-center justify-center gap-2"
                          >
                            <Edit className="w-4 h-4" />
                            Edit
                          </Button>
                          <Button
                            onClick={() => handleDelete(product._id)}
                            className="bg-red-600 hover:bg-red-700 text-white flex items-center justify-center gap-2"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <span className="text-gray-600">
                      Page {currentPage} of {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {/* Add/Edit Modal - Part 1: Basic Info */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
            onClick={handleCloseModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white z-10">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h2>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Basic Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={handleNameChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Slug *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.slug}
                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Sub Category *
                      </label>
                      <select
                        required
                        value={formData.subCategory}
                        onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                      >
                        <option value="">Select Sub Category</option>
                        {subCategories.map(subCat => (
                          <option key={subCat._id} value={subCat._id}>
                            {subCat.mainCategory?.name ? `${subCat.mainCategory.name} > ${subCat.name}` : subCat.name}
                          </option>
                        ))}
                      </select>
                      {subCategories.length === 0 && (
                        <p className="text-xs text-gray-500 mt-1">
                          No sub categories found. <Link to="/admin/sub-categories" className="text-blue-600 hover:underline">Create one first</Link>
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Category *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        placeholder="e.g., new-arrivals, hoodies"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description *
                    </label>
                    <textarea
                      required
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Images */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Images *</h3>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={addImageField}
                      className="flex items-center gap-2"
                    >
                      <PlusCircle className="w-4 h-4" />
                      Add Image
                    </Button>
                  </div>
                  <div className="space-y-4">
                    {formData.images.map((img, index) => (
                      <div key={index} className="flex items-start gap-2">
                        <div className="flex-1">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageFileSelect(e, index)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                          />
                          {img && (
                            <div className="mt-2">
                              <img 
                                src={img.startsWith('data:') || img.startsWith('http') ? img : getImageUrl(img, 'products')} 
                                alt={`Preview ${index + 1}`} 
                                className="h-24 w-24 object-cover rounded-lg border border-gray-200"
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                  e.target.parentElement.innerHTML = '<div class="h-24 w-24 bg-gray-200 rounded-lg border border-gray-200 flex items-center justify-center"><span class="text-gray-400 text-xs">No Image</span></div>';
                                }}
                              />
                            </div>
                          )}
                        </div>
                        {formData.images.length > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => removeImageField(index)}
                            className="text-red-600 mt-0"
                          >
                            <MinusCircle className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Product Details */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Product Details</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Fit</label>
                      <input
                        type="text"
                        value={formData.fit}
                        onChange={(e) => setFormData({ ...formData, fit: e.target.value })}
                        placeholder="e.g., Oversized"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Fabric</label>
                      <input
                        type="text"
                        value={formData.fabric}
                        onChange={(e) => setFormData({ ...formData, fabric: e.target.value })}
                        placeholder="e.g., Cotton Fleece"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Print</label>
                      <input
                        type="text"
                        value={formData.print}
                        onChange={(e) => setFormData({ ...formData, print: e.target.value })}
                        placeholder="e.g., DTF - Direct To Film"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Model Height</label>
                      <input
                        type="text"
                        value={formData.modelHeight}
                        onChange={(e) => setFormData({ ...formData, modelHeight: e.target.value })}
                        placeholder="e.g., 6'3"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Model Size</label>
                      <input
                        type="text"
                        value={formData.modelSize}
                        onChange={(e) => setFormData({ ...formData, modelSize: e.target.value })}
                        placeholder="e.g., L"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                      />
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.unisex}
                        onChange={(e) => setFormData({ ...formData, unisex: e.target.checked })}
                        className="w-4 h-4 text-black border-gray-300 rounded focus:ring-black"
                      />
                      <span className="text-sm font-medium text-gray-700">Unisex</span>
                    </label>
                  </div>
                </div>

                {/* Size Chart */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Size Chart</h3>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={addSizeRow}
                      className="flex items-center gap-2"
                    >
                      <PlusCircle className="w-4 h-4" />
                      Add Size
                    </Button>
                  </div>
                  {formData.sizeChart.length > 0 && (
                    <div className="overflow-x-auto mb-4">
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="bg-gray-100">
                            <th className="border border-gray-300 px-3 py-2 text-left text-sm font-medium">Size</th>
                            <th className="border border-gray-300 px-3 py-2 text-left text-sm font-medium">Chest</th>
                            <th className="border border-gray-300 px-3 py-2 text-left text-sm font-medium">Length</th>
                            <th className="border border-gray-300 px-3 py-2 text-left text-sm font-medium">Sleeve</th>
                            <th className="border border-gray-300 px-3 py-2 text-left text-sm font-medium">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {formData.sizeChart.map((size, index) => (
                            <tr key={index}>
                              <td className="border border-gray-300 px-3 py-2">
                                <input
                                  type="text"
                                  value={size.size}
                                  onChange={(e) => updateSizeRow(index, 'size', e.target.value)}
                                  placeholder="S, M, L, XL..."
                                  className="w-full px-2 py-1 border border-gray-200 rounded focus:ring-2 focus:ring-black"
                                />
                              </td>
                              <td className="border border-gray-300 px-3 py-2">
                                <input
                                  type="text"
                                  value={size.chest}
                                  onChange={(e) => updateSizeRow(index, 'chest', e.target.value)}
                                  placeholder="38-40"
                                  className="w-full px-2 py-1 border border-gray-200 rounded focus:ring-2 focus:ring-black"
                                />
                              </td>
                              <td className="border border-gray-300 px-3 py-2">
                                <input
                                  type="text"
                                  value={size.length}
                                  onChange={(e) => updateSizeRow(index, 'length', e.target.value)}
                                  placeholder="27"
                                  className="w-full px-2 py-1 border border-gray-200 rounded focus:ring-2 focus:ring-black"
                                />
                              </td>
                              <td className="border border-gray-300 px-3 py-2">
                                <input
                                  type="text"
                                  value={size.sleeve}
                                  onChange={(e) => updateSizeRow(index, 'sleeve', e.target.value)}
                                  placeholder="24"
                                  className="w-full px-2 py-1 border border-gray-200 rounded focus:ring-2 focus:ring-black"
                                />
                              </td>
                              <td className="border border-gray-300 px-3 py-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() => removeSizeRow(index)}
                                  className="text-red-600"
                                >
                                  <MinusCircle className="w-4 h-4" />
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Size Chart Note
                    </label>
                    <input
                      type="text"
                      value={formData.sizeChartNote}
                      onChange={(e) => setFormData({ ...formData, sizeChartNote: e.target.value })}
                      placeholder="*All measurements are approximate..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Product Care */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Product Care</h3>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={addCareItem}
                      className="flex items-center gap-2"
                    >
                      <PlusCircle className="w-4 h-4" />
                      Add Care Item
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {formData.productCare.map((care, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={care}
                          onChange={(e) => updateCareItem(index, e.target.value)}
                          placeholder="e.g., Avoid bleach"
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => removeCareItem(index)}
                          className="text-red-600"
                        >
                          <MinusCircle className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Please Note */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Please Note</h3>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={addNoteItem}
                      className="flex items-center gap-2"
                    >
                      <PlusCircle className="w-4 h-4" />
                      Add Note
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {formData.pleaseNote.map((note, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={note}
                          onChange={(e) => updateNoteItem(index, e.target.value)}
                          placeholder="e.g., Colors may slightly vary..."
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => removeNoteItem(index)}
                          className="text-red-600"
                        >
                          <MinusCircle className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Settings */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Settings</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Display Order</label>
                      <input
                        type="number"
                        value={formData.order}
                        onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-6 mt-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.featured}
                        onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                        className="w-4 h-4 text-black border-gray-300 rounded focus:ring-black"
                      />
                      <span className="text-sm font-medium text-gray-700">Featured</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.bestSeller}
                        onChange={(e) => setFormData({ ...formData, bestSeller: e.target.checked })}
                        className="w-4 h-4 text-black border-gray-300 rounded focus:ring-black"
                      />
                      <span className="text-sm font-medium text-gray-700">Best Seller</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.newArrivals}
                        onChange={(e) => setFormData({ ...formData, newArrivals: e.target.checked })}
                        className="w-4 h-4 text-black border-gray-300 rounded focus:ring-black"
                      />
                      <span className="text-sm font-medium text-gray-700">New Arrivals</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                        className="w-4 h-4 text-black border-gray-300 rounded focus:ring-black"
                      />
                      <span className="text-sm font-medium text-gray-700">Active</span>
                    </label>
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded text-green-700 text-sm">
                    {success}
                  </div>
                )}

                <div className="flex items-center gap-3 pt-4 border-t">
                  <Button type="submit" className="flex-1 flex items-center justify-center gap-2">
                    <Save className="w-5 h-5" />
                    {editingProduct ? 'Update Product' : 'Create Product'}
                  </Button>
                  <Button type="button" variant="outline" onClick={handleCloseModal}>
                    Cancel
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminProducts;

