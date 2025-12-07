import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Package, 
  MessageSquare, 
  FileText, 
  Eye, 
  XCircle,
  Lock,
  Mail,
  Clock
} from 'lucide-react';
import Sidebar from '../components/admin/Sidebar';
import Header from '../components/admin/Header';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [adminData, setAdminData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [newMessagesCount, setNewMessagesCount] = useState(0);
  const [contactStats, setContactStats] = useState(null);
  const [blogStats, setBlogStats] = useState(null);
  const [recentMessages, setRecentMessages] = useState([]);
  const [productStats, setProductStats] = useState(null);

  const API_URL = 'http://localhost:5000/api/admin';
  const CONTACTS_API_URL = 'http://localhost:5000/api/contacts';
  const BLOGS_API_URL = 'http://localhost:5000/api/blogs';
  const PRODUCTS_API_URL = 'http://localhost:5000/api/products';

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    const savedAdminData = localStorage.getItem('adminData');

    if (!token) {
      navigate('/admin/login');
      return;
    }

    if (savedAdminData) {
      setAdminData(JSON.parse(savedAdminData));
      setIsLoading(false);
    }

    verifyToken(token);
  }, [navigate]);

  const verifyToken = async (token) => {
    try {
      const response = await fetch(`${API_URL}/verify`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (data.success && data.valid) {
        getProfile(token);
      } else {
        handleLogout();
      }
    } catch (err) {
      console.error('Token verification error:', err);
      setError('Connection error. Please check backend server.');
      setIsLoading(false);
    }
  };

  const getProfile = async (token) => {
    try {
      const response = await fetch(`${API_URL}/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (data.success) {
        setAdminData(data.admin);
        localStorage.setItem('adminData', JSON.stringify(data.admin));
        // Fetch all stats after profile loaded
        fetchStats(token);
        fetchBlogStats(token);
        fetchProductStats(token);
        fetchRecentMessages(token);
      } else {
        handleLogout();
      }
    } catch (err) {
      console.error('Profile error:', err);
      setError('Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStats = async (token) => {
    try {
      const response = await fetch(`${CONTACTS_API_URL}/stats/summary`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (data.success) {
        setContactStats(data.stats);
        setNewMessagesCount(data.stats.new || 0);
        // Store in localStorage for other pages
        localStorage.setItem('newMessagesCount', data.stats.new.toString());
      }
    } catch (err) {
      console.error('Fetch stats error:', err);
    }
  };

  const fetchBlogStats = async (token) => {
    try {
      const response = await fetch(`${BLOGS_API_URL}/stats/summary`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        console.error('Blog stats response not OK:', response.status, response.statusText);
        return;
      }

      const data = await response.json();

      if (data.success) {
        setBlogStats(data.stats);
      } else {
        console.error('Blog stats API error:', data.message);
      }
    } catch (err) {
      console.error('Fetch blog stats error:', err);
      console.error('Error details:', err.message, err.stack);
    }
  };

  const fetchProductStats = async (token) => {
    try {
      const response = await fetch(`${PRODUCTS_API_URL}?limit=1`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (data.success) {
        setProductStats({
          total: data.pagination?.total || 0
        });
      }
    } catch (err) {
      console.error('Fetch product stats error:', err);
    }
  };

  const fetchRecentMessages = async (token) => {
    try {
      const response = await fetch(`${CONTACTS_API_URL}?limit=5&sort=-createdAt`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (data.success) {
        setRecentMessages(data.contacts || []);
      }
    } catch (err) {
      console.error('Fetch recent messages error:', err);
    }
  };

  // Real-time updates - fetch stats every 30 seconds
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) return;

    // Initial fetch
    fetchStats(token);
    fetchBlogStats(token);
    fetchProductStats(token);
    fetchRecentMessages(token);

    // Set up polling every 30 seconds
    const interval = setInterval(() => {
      fetchStats(token);
      fetchBlogStats(token);
      fetchProductStats(token);
      fetchRecentMessages(token);
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    navigate('/admin/login');
  };

  // Format numbers
  const formatNumber = (num) => {
    if (!num) return '0';
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  // Stats Data from API
  const dashboardStats = [
    {
      name: 'Total Products',
      value: formatNumber(productStats?.total || 0),
      icon: Package,
      color: 'bg-blue-500'
    },
    {
      name: 'Total Contacts',
      value: formatNumber(contactStats?.total || 0),
      icon: MessageSquare,
      color: 'bg-green-500'
    },
    {
      name: 'Total Blogs',
      value: blogStats ? formatNumber(blogStats.total || 0) : 'Loading...',
      icon: FileText,
      color: 'bg-purple-500'
    },
    {
      name: 'Blog Views',
      value: blogStats ? formatNumber(blogStats.totalViews || 0) : 'Loading...',
      icon: Eye,
      color: 'bg-orange-500'
    }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="text-gray-600 mt-4">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error && !adminData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full text-center"
        >
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <Button onClick={handleLogout} variant="primary">
            Go to Login
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <Sidebar onLogout={handleLogout} newMessagesCount={newMessagesCount} />
      </aside>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header
          adminData={adminData}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          isSidebarOpen={isSidebarOpen}
          onLogout={handleLogout}
          onChangePassword={() => {}}
          newMessagesCount={newMessagesCount}
        />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome back, {adminData?.username}! 👋
            </h1>
            <p className="text-gray-600">Here's what's happening with your store today.</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {dashboardStats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className={`${stat.color} p-3 rounded-lg`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</h3>
                  <p className="text-sm text-gray-600">{stat.name}</p>
                </motion.div>
              );
            })}
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Messages */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Recent Messages</h2>
                <Link 
                  to="/admin/messages" 
                  className="text-sm text-gray-600 hover:text-gray-900"
                >
                  View all
                </Link>
              </div>
              <div className="space-y-4">
                {recentMessages.length > 0 ? (
                  recentMessages.map((message) => (
                    <div key={message._id} className="flex items-start justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium text-gray-900">{message.name}</p>
                          {message.status === 'new' && (
                            <span className="px-2 py-0.5 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                              New
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 line-clamp-1">{message.message}</p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {message.email}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(message.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <MessageSquare className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                    <p>No messages yet</p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
            >
              <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
              <div className="grid grid-cols-2 gap-4">
                <Link 
                  to="/admin/products" 
                  className="p-4 border-2 border-gray-200 rounded-lg hover:border-black hover:bg-gray-50 transition-all text-left"
                >
                  <Package className="w-6 h-6 text-gray-600 mb-2" />
                  <p className="font-medium text-gray-900">Add Product</p>
                </Link>
                <Link 
                  to="/admin/blogs" 
                  className="p-4 border-2 border-gray-200 rounded-lg hover:border-black hover:bg-gray-50 transition-all text-left"
                >
                  <FileText className="w-6 h-6 text-gray-600 mb-2" />
                  <p className="font-medium text-gray-900">Create Blog</p>
                </Link>
                <Link 
                  to="/admin/messages" 
                  className="p-4 border-2 border-gray-200 rounded-lg hover:border-black hover:bg-gray-50 transition-all text-left"
                >
                  <MessageSquare className="w-6 h-6 text-gray-600 mb-2" />
                  <p className="font-medium text-gray-900">View Messages</p>
                </Link>
                <Link 
                  to="/admin/settings" 
                  className="p-4 border-2 border-gray-200 rounded-lg hover:border-black hover:bg-gray-50 transition-all text-left"
                >
                  <Lock className="w-6 h-6 text-gray-600 mb-2" />
                  <p className="font-medium text-gray-900">Settings</p>
                </Link>
              </div>
            </motion.div>
          </div>
        </main>
      </div>

    </div>
  );
};

export default AdminDashboard;
