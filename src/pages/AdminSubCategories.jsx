import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FolderTree,
  Plus,
  Edit,
  Trash2,
  Search,
  X,
  Save,
  ArrowLeft
} from 'lucide-react';
import Sidebar from '../components/admin/Sidebar';
import Header from '../components/admin/Header';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getImageUrl } from '../utils/imageUtils';

const AdminSubCategories = () => {
  const [subCategories, setSubCategories] = useState([]);
  const [mainCategories, setMainCategories] = useState([]);
  const [selectedMainCategory, setSelectedMainCategory] = useState(null);
  const [selectedMainCategoryId, setSelectedMainCategoryId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [adminData, setAdminData] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [newMessagesCount, setNewMessagesCount] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [editingSubCategory, setEditingSubCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    mainCategory: '',
    description: '',
    image: '',
    isActive: true,
    order: 0
  });

  const API_URL = 'http://localhost:5000/api/sub-categories';
  const MAIN_CATEGORIES_API_URL = 'http://localhost:5000/api/main-categories';
  const CONTACTS_API_URL = 'http://localhost:5000/api/contacts';

  useEffect(() => {
    const savedAdminData = localStorage.getItem('adminData');
    if (savedAdminData) {
      setAdminData(JSON.parse(savedAdminData));
    }
    fetchMainCategories();
    fetchSubCategories(); // Initial fetch
    fetchNewMessagesCount();
    
    const interval = setInterval(() => fetchNewMessagesCount(), 30000);
    return () => clearInterval(interval);
  }, []);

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

  const fetchSubCategories = async (mainCategoryId = null) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      let url = API_URL;
      
      // Backend expects mainCategory as slug, but we have ID
      // So we need to find the main category by ID first to get its slug
      if (mainCategoryId) {
        const mainCat = mainCategories.find(mc => mc._id === mainCategoryId || mc._id?.toString() === mainCategoryId?.toString());
        if (mainCat && mainCat.slug) {
          url += `?mainCategory=${mainCat.slug}`;
        } else {
          // Fallback: try with ID directly (backend might support it)
          url += `?mainCategory=${mainCategoryId}`;
        }
      }
      
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (data.success) {
        setSubCategories(data.subCategories || []);
      } else {
        setError(data.message || 'Failed to fetch sub categories');
      }
    } catch (err) {
      console.error('Error fetching sub categories:', err);
      setError('Failed to connect to server.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenModal = (subCategory = null) => {
    if (subCategory) {
      setEditingSubCategory(subCategory);
      setFormData({
        name: subCategory.name,
        slug: subCategory.slug,
        mainCategory: subCategory.mainCategory?._id || subCategory.mainCategory || '',
        description: subCategory.description || '',
        image: subCategory.image || '',
        isActive: subCategory.isActive !== undefined ? subCategory.isActive : true,
        order: subCategory.order || 0
      });
    } else {
      setEditingSubCategory(null);
      setFormData({
        name: '',
        slug: '',
        mainCategory: selectedMainCategoryId || '',
        description: '',
        image: '',
        isActive: true,
        order: 0
      });
    }
    setShowModal(true);
    setError('');
    setSuccess('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingSubCategory(null);
    setFormData({
      name: '',
      slug: '',
      mainCategory: selectedMainCategoryId || '',
        description: '',
        image: '',
        isActive: true,
        order: 0
    });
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
      slug: editingSubCategory ? formData.slug : generateSlug(name)
    });
  };

  const handleImageUpload = async (file) => {
    try {
      const token = localStorage.getItem('adminToken');
      const formData = new FormData();
      formData.append('image', file);
      
      const response = await fetch('http://localhost:5000/api/upload/category', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();
      
      if (data.success) {
        return data.file.path;
      } else {
        throw new Error(data.message || 'Upload failed');
      }
    } catch (err) {
      console.error('Image upload error:', err);
      throw err;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.mainCategory) {
      setError('Please select a main category');
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      
      let imageUrl = formData.image;
      
      // If image is a data URL (preview), we need to upload it
      if (imageUrl && imageUrl.startsWith('data:')) {
        const imageFile = document.getElementById('sub-category-image-input')?.files[0];
        if (imageFile) {
          try {
            imageUrl = await handleImageUpload(imageFile);
          } catch (uploadErr) {
            setError('Image upload failed: ' + uploadErr.message);
            return;
          }
        } else {
          // If no file but data URL exists, keep existing image
          imageUrl = editingSubCategory?.image || '';
        }
      }

      const url = editingSubCategory 
        ? `${API_URL}/${editingSubCategory._id}`
        : API_URL;
      const method = editingSubCategory ? 'PUT' : 'POST';

      const submitData = {
        ...formData,
        image: imageUrl
      };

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
        setSuccess(editingSubCategory ? 'Sub category updated successfully!' : 'Sub category created successfully!');
        // Immediately refresh data
        await fetchSubCategories(formData.mainCategory || selectedMainCategoryId);
        // Also refresh main categories list
        await fetchMainCategories();
        // Trigger navbar refresh
        localStorage.setItem('categoriesUpdated', Date.now().toString());
        setTimeout(() => {
          handleCloseModal();
          setSuccess('');
        }, 1500);
      } else {
        setError(data.message || 'Failed to save sub category');
      }
    } catch (err) {
      console.error('Error saving sub category:', err);
      setError('Server error. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this sub category? All products in this category will also be affected.')) {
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
        setSuccess('Sub category deleted successfully!');
        fetchSubCategories(selectedMainCategoryId);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.message || 'Failed to delete sub category');
      }
    } catch (err) {
      console.error('Error deleting sub category:', err);
      setError('Server error. Please try again.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    window.location.href = '/admin/login';
  };

  const handleMainCategoryFilter = (mainCatId) => {
    setSelectedMainCategoryId(mainCatId || '');
    if (mainCatId) {
      const mainCat = mainCategories.find(mc => {
        const mcId = mc._id?.toString();
        const filterId = mainCatId.toString();
        return mcId === filterId || mc._id === mainCatId;
      });
      setSelectedMainCategory(mainCat);
      setFormData(prev => ({ ...prev, mainCategory: mainCatId }));
      // Fetch sub categories - fetchSubCategories will handle slug conversion
      fetchSubCategories(mainCatId);
    } else {
      setSelectedMainCategory(null);
      setFormData(prev => ({ ...prev, mainCategory: '' }));
      fetchSubCategories();
    }
  };

  // Client-side filtering only by search term
  // Main category filtering is done server-side via fetchSubCategories
  const filteredSubCategories = subCategories.filter(subCat => {
    // Filter by search term only (main category is already filtered by backend)
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return subCat.name.toLowerCase().includes(searchLower) ||
           subCat.slug.toLowerCase().includes(searchLower);
  });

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
              <div className="flex items-center gap-4">
                {selectedMainCategoryId && (
                  <Link
                    to="/admin/main-categories"
                    className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </Link>
                )}
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Sub Categories</h1>
                  <p className="text-gray-600 mt-1">
                    {selectedMainCategory 
                      ? `Manage sub categories for "${selectedMainCategory.name}"`
                      : 'Manage your sub categories'}
                  </p>
                </div>
              </div>
              <Button
                onClick={() => handleOpenModal()}
                className="flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Sub Category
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

            {/* Main Category Filter */}
            <div className="mb-6 flex items-center gap-4">
              <label className="text-sm font-medium text-gray-700">Filter by Main Category:</label>
              <select
                value={selectedMainCategoryId || ''}
                onChange={(e) => handleMainCategoryFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
              >
                <option value="">All Main Categories</option>
                {mainCategories.map(mainCat => (
                  <option key={mainCat._id} value={mainCat._id}>
                    {mainCat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Search */}
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search sub categories..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                />
              </div>
            </div>

            {/* Sub Categories Grid */}
            {isLoading ? (
              <LoadingSpinner />
            ) : filteredSubCategories.length === 0 ? (
              <div className="text-center py-12">
                <FolderTree className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">
                  {selectedMainCategoryId 
                    ? 'No sub categories found for this main category'
                    : 'No sub categories found'}
                </p>
                <Button 
                  onClick={() => handleOpenModal()}
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Create First Sub Category
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredSubCategories.map((subCat) => (
                  <motion.div
                    key={subCat._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    <div className="h-48 bg-gray-100 overflow-hidden">
                      {subCat.image ? (
                        <img 
                          src={getImageUrl(subCat.image, 'subcategories')}
                          alt={subCat.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            console.error('Image load error for sub category:', subCat.name, 'Path:', subCat.image, 'Full URL:', getImageUrl(subCat.image, 'subcategories'));
                            e.target.style.display = 'none';
                            e.target.parentElement.className = 'h-48 bg-gray-200 flex items-center justify-center';
                            e.target.parentElement.innerHTML = '<span class="text-gray-400 text-sm">No Image</span>';
                          }}
                          onLoad={() => {
                          }}
                        />
                      ) : (
                        <div className="h-full w-full bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-400 text-sm">No Image</span>
                        </div>
                      )}
                    </div>
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-gray-900 mb-1">
                            {subCat.name}
                          </h3>
                          <p className="text-sm text-gray-500 mb-2">{subCat.slug}</p>
                          {subCat.mainCategory && (
                            <p className="text-xs text-gray-400">
                              Main: {subCat.mainCategory.name || 'N/A'}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          {!subCat.isActive && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded">
                              Inactive
                            </span>
                          )}
                        </div>
                      </div>

                      {subCat.description && (
                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                          {subCat.description}
                        </p>
                      )}

                      {subCat.productCount !== undefined && (
                        <p className="text-sm text-gray-500 mb-4">
                          {subCat.productCount} product{subCat.productCount !== 1 ? 's' : ''}
                        </p>
                      )}

                      <div className="flex items-center gap-2">
                        <Button
                          onClick={() => handleOpenModal(subCat)}
                          variant="outline"
                          className="flex-1 flex items-center justify-center gap-2"
                        >
                          <Edit className="w-4 h-4" />
                          Edit
                        </Button>
                        <Button
                          onClick={() => handleDelete(subCat._id)}
                          variant="danger"
                          className="flex items-center justify-center gap-2"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Add/Edit Modal */}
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
              className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingSubCategory ? 'Edit Sub Category' : 'Add New Sub Category'}
                </h2>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Main Category *
                  </label>
                  <select
                    required
                    value={formData.mainCategory}
                    onChange={(e) => setFormData({ ...formData, mainCategory: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                  >
                    <option value="">Select Main Category</option>
                    {mainCategories.map(mainCat => (
                      <option key={mainCat._id} value={mainCat._id}>
                        {mainCat.name}
                      </option>
                    ))}
                  </select>
                </div>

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
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Image
                  </label>
                  <input
                    id="sub-category-image-input"
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files[0];
                      if (file) {
                        // Show preview immediately
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          setFormData({ ...formData, image: event.target.result });
                        };
                        reader.readAsDataURL(file);
                        
                        // Upload image and get path
                        try {
                          const token = localStorage.getItem('adminToken');
                          const uploadFormData = new FormData();
                          uploadFormData.append('image', file);
                          
                          const response = await fetch('http://localhost:5000/api/upload/category', {
                            method: 'POST',
                            headers: {
                              'Authorization': `Bearer ${token}`
                            },
                            body: uploadFormData
                          });
                          
                          const data = await response.json();
                          if (data.success) {
                            // Update with actual path from server
                            setFormData({ ...formData, image: data.file.path });
                          } else {
                            console.error('Image upload failed:', data);
                          }
                        } catch (err) {
                          console.error('Image upload error:', err);
                        }
                      } else {
                        // Reset image if file removed
                        setFormData({ ...formData, image: editingSubCategory?.image || '' });
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                  />
                  {formData.image && (
                    <div className="mt-2">
                      <img 
                        src={formData.image.startsWith('data:') || formData.image.startsWith('http') ? formData.image : getImageUrl(formData.image, 'subcategories')}
                        alt="Preview" 
                        className="h-32 w-32 object-cover rounded-lg border border-gray-200"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.parentElement.innerHTML = '<div class="h-32 w-32 bg-gray-200 rounded-lg border border-gray-200 flex items-center justify-center"><span class="text-gray-400 text-xs">No Image</span></div>';
                        }}
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Display Order
                    </label>
                    <input
                      type="number"
                      value={formData.order}
                      onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-6 flex-wrap">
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

                <div className="flex items-center gap-3 pt-4">
                  <Button type="submit" className="flex-1 flex items-center justify-center gap-2">
                    <Save className="w-5 h-5" />
                    {editingSubCategory ? 'Update Sub Category' : 'Create Sub Category'}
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

export default AdminSubCategories;

