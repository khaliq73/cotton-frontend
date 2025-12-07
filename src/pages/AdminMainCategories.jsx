import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FolderTree,
  Plus,
  Edit,
  Trash2,
  Search,
  Eye,
  EyeOff,
  X,
  Save,
  ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/admin/Sidebar';
import Header from '../components/admin/Header';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getImageUrl } from '../utils/imageUtils';

const AdminMainCategories = () => {
  const [mainCategories, setMainCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [adminData, setAdminData] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [newMessagesCount, setNewMessagesCount] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [editingMainCategory, setEditingMainCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    image: '',
    isActive: true,
    order: 0
  });

  const API_URL = 'http://localhost:5000/api/main-categories';
  const CONTACTS_API_URL = 'http://localhost:5000/api/contacts';

  useEffect(() => {
    const savedAdminData = localStorage.getItem('adminData');
    if (savedAdminData) {
      setAdminData(JSON.parse(savedAdminData));
    }
    fetchMainCategories();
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
    setIsLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(API_URL, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setMainCategories(data.mainCategories);
      } else {
        setError(data.message || 'Failed to fetch main categories');
      }
    } catch (err) {
      console.error('Error fetching main categories:', err);
      setError('Failed to connect to server.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenModal = (mainCategory = null) => {
    if (mainCategory) {
      setEditingMainCategory(mainCategory);
      setFormData({
        name: mainCategory.name,
        slug: mainCategory.slug,
        description: mainCategory.description || '',
        image: mainCategory.image || '',
        isActive: mainCategory.isActive !== undefined ? mainCategory.isActive : true,
        order: mainCategory.order || 0
      });
    } else {
      setEditingMainCategory(null);
      setFormData({
        name: '',
        slug: '',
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
    setEditingMainCategory(null);
    setFormData({
      name: '',
      slug: '',
      description: '',
      image: '',
      featured: false,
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
      slug: editingMainCategory ? formData.slug : generateSlug(name)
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

    try {
      const token = localStorage.getItem('adminToken');
      
      let imageUrl = formData.image;
      
      // If image is a data URL (preview), we need to upload it
      if (imageUrl && imageUrl.startsWith('data:')) {
        const imageFile = document.getElementById('main-category-image-input')?.files[0];
        if (imageFile) {
          try {
            imageUrl = await handleImageUpload(imageFile);
          } catch (uploadErr) {
            setError('Image upload failed: ' + uploadErr.message);
            return;
          }
        } else {
          // If no file but data URL exists, keep existing image
          imageUrl = editingMainCategory?.image || '';
        }
      }

      const url = editingMainCategory 
        ? `${API_URL}/${editingMainCategory._id}`
        : API_URL;
      const method = editingMainCategory ? 'PUT' : 'POST';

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
        setSuccess(editingMainCategory ? 'Main category updated successfully!' : 'Main category created successfully!');
        // Immediately refresh data
        await fetchMainCategories();
        // Trigger navbar refresh
        localStorage.setItem('categoriesUpdated', Date.now().toString());
        setTimeout(() => {
          handleCloseModal();
          setSuccess('');
        }, 1500);
      } else {
        setError(data.message || 'Failed to save main category');
      }
    } catch (err) {
      console.error('Error saving main category:', err);
      setError('Server error. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this main category? All sub categories will also be deleted.')) {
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
        setSuccess('Main category deleted successfully!');
        fetchMainCategories();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.message || 'Failed to delete main category');
      }
    } catch (err) {
      console.error('Error deleting main category:', err);
      setError('Server error. Please try again.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    window.location.href = '/admin/login';
  };

  const filteredMainCategories = mainCategories.filter(mainCat =>
    mainCat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    mainCat.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
                <h1 className="text-3xl font-bold text-gray-900">Main Categories</h1>
                <p className="text-gray-600 mt-1">Manage your main product categories</p>
              </div>
              <Button
                onClick={() => handleOpenModal()}
                className="flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Main Category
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

            {/* Search */}
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search main categories..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                />
              </div>
            </div>

            {/* Main Categories Grid */}
            {isLoading ? (
              <LoadingSpinner />
            ) : filteredMainCategories.length === 0 ? (
              <div className="text-center py-12">
                <FolderTree className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">No main categories found</p>
                <Button onClick={() => handleOpenModal()}>
                  <Plus className="w-5 h-5 mr-2" />
                  Create First Main Category
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMainCategories.map((mainCat) => (
                  <motion.div
                    key={mainCat._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    <div className="h-48 bg-gray-100 overflow-hidden">
                      {mainCat.image ? (
                        <img 
                          src={getImageUrl(mainCat.image, 'maincategories')}
                          alt={mainCat.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            console.error('Image load error for main category:', mainCat.name, 'Path:', mainCat.image, 'Full URL:', getImageUrl(mainCat.image, 'maincategories'));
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
                            {mainCat.name}
                          </h3>
                          <p className="text-sm text-gray-500">{mainCat.slug}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {!mainCat.isActive && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded">
                              Inactive
                            </span>
                          )}
                        </div>
                      </div>

                      {mainCat.description && (
                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                          {mainCat.description}
                        </p>
                      )}

                      {mainCat.subCategoryCount !== undefined && (
                        <p className="text-sm text-gray-500 mb-4">
                          {mainCat.subCategoryCount} sub categor{mainCat.subCategoryCount === 1 ? 'y' : 'ies'}
                        </p>
                      )}

                      <div className="flex items-center gap-2 mb-3">
                        <Link
                          to={`/admin/sub-categories?mainCategory=${mainCat._id}`}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors text-sm font-medium"
                        >
                          <ChevronRight className="w-4 h-4" />
                          Manage Sub Categories
                        </Link>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          onClick={() => handleOpenModal(mainCat)}
                          variant="outline"
                          className="flex-1 flex items-center justify-center gap-2"
                        >
                          <Edit className="w-4 h-4" />
                          Edit
                        </Button>
                        <Button
                          onClick={() => handleDelete(mainCat._id)}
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
                  {editingMainCategory ? 'Edit Main Category' : 'Add New Main Category'}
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
                    id="main-category-image-input"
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
                        setFormData({ ...formData, image: editingMainCategory?.image || '' });
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                  />
                  {formData.image && (
                    <div className="mt-2">
                      <img 
                        src={formData.image.startsWith('data:') || formData.image.startsWith('http') ? formData.image : getImageUrl(formData.image, 'maincategories')}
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

                <div className="flex items-center gap-6">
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
                    {editingMainCategory ? 'Update Main Category' : 'Create Main Category'}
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

export default AdminMainCategories;

