import { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, ChevronDown } from 'lucide-react';
import MobileMenu from './MobileMenu';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mainCategories, setMainCategories] = useState([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const location = useLocation();

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
    try {
      setIsLoadingCategories(true);
      const response = await fetch(`${API_URL}/main-categories/with-subcategories?isActive=true`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data.success && data.mainCategories && Array.isArray(data.mainCategories)) {
        // Sort by order, then by createdAt
        const sorted = data.mainCategories
          .filter(cat => cat && cat.name) // Filter out invalid categories
          .sort((a, b) => {
            if (a.order !== b.order) return (a.order || 0) - (b.order || 0);
            return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
          });
        setMainCategories(sorted);
      } else {
        console.warn('No categories found in response:', data);
        setMainCategories([]);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
      setMainCategories([]); // Set empty array on error
    } finally {
      setIsLoadingCategories(false);
    }
  };

  // Build categories dropdown structure
  const categoriesDropdown = useMemo(() => {
    if (!mainCategories || mainCategories.length === 0) {
      return [];
    }
    
    return mainCategories
      .filter(mainCat => {
        // Filter: must have name and be active
        if (!mainCat || !mainCat.name) return false;
        if (mainCat.isActive === false) return false;
        return true;
      })
      .map(mainCat => {
        // Get sub categories - handle both populated and non-populated cases
        const subCats = Array.isArray(mainCat.subCategories) ? mainCat.subCategories : [];
        const validSubCats = subCats
          .filter(subCat => {
            if (!subCat) return false;
            if (!subCat.name) return false;
            if (subCat.isActive === false) return false;
            if (!subCat.slug) return false;
            return true;
          })
          .map(subCat => ({
            label: subCat.name,
            path: `/sub-category/${subCat.slug}`
          }));
        
        return {
          mainCategory: mainCat.name.toUpperCase(),
          subCategories: validSubCats
        };
      })
      .filter(group => group.subCategories && group.subCategories.length > 0); // Only show if has sub categories
  }, [mainCategories]);

  const menuItems = [
    { label: 'HOME', path: '/' },
    { label: 'PRODUCTS', path: '/products' },
    { label: 'ABOUT', path: '/about' },
    {
      label: 'CATEGORIES',
      path: '/categories',
      dropdown: categoriesDropdown.length > 0 ? categoriesDropdown : undefined,
      isCategories: true,
      alwaysShowDropdown: true // Always show dropdown icon for categories
    },
    { label: 'FAQS', path: '/faqs' },
    { label: 'CONTACT', path: '/contact' },
  ];

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className={`fixed left-0 right-0 z-50 transition-all duration-300 w-full ${
          isScrolled ? 'top-0 bg-white shadow-md' : 'top-[33px] bg-white'
        }`}
      >
        <div className="w-full max-w-full overflow-x-hidden">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16 md:h-20">
              {/* Logo */}
              <Link to="/" className="flex items-center flex-shrink-0 z-10">
                <span className="text-xl sm:text-2xl font-bold whitespace-nowrap">Kottncotton</span>
              </Link>

              {/* Desktop Navigation */}
              <div className="hidden lg:flex items-center gap-4 xl:gap-6 absolute left-1/2 -translate-x-1/2">
                {menuItems.map((item) => (
                  <div
                    key={item.label}
                    className="relative group"
                    onMouseEnter={() => {
                      if (item.isCategories) {
                        // Always open dropdown for categories on hover
                        setOpenDropdown(item.label);
                      } else if (item.dropdown && Array.isArray(item.dropdown) && item.dropdown.length > 0) {
                        setOpenDropdown(item.label);
                      }
                    }}
                    onMouseLeave={() => {
                      // Small delay to allow moving to dropdown
                      setTimeout(() => {
                        setOpenDropdown(null);
                      }, 150);
                    }}
                  >
                    {(item.alwaysShowDropdown || (item.dropdown && item.dropdown.length > 0)) ? (
                      <div className="flex items-center gap-1">
                        <Link
                          to={item.path}
                          className={`text-xs md:text-sm font-medium transition-colors uppercase whitespace-nowrap ${
                            location.pathname === item.path
                              ? 'text-black'
                              : 'text-gray-700 hover:text-black'
                          }`}
                        >
                          {item.label}
                        </Link>
                        <ChevronDown className="w-3 h-3 md:w-4 md:h-4 text-gray-600" />
                      </div>
                    ) : (
                      <Link
                        to={item.path}
                        className={`flex items-center gap-1 text-xs md:text-sm font-medium transition-colors uppercase whitespace-nowrap ${
                          location.pathname === item.path
                            ? 'text-black'
                            : 'text-gray-700 hover:text-black'
                        }`}
                      >
                        {item.label}
                      </Link>
                    )}

                    {/* Dropdown Menu */}
                    {item.isCategories && openDropdown === item.label && (
                      <>
                        {/* Gap Bridge - prevents dropdown from closing when moving mouse */}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 w-full h-4 bg-transparent" />
                        
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="dropdown-container absolute top-full left-1/2 -translate-x-1/2 pt-4 bg-white shadow-xl rounded-lg py-4 z-50 min-w-[600px] max-w-[800px] max-h-[500px] overflow-y-auto border border-gray-100"
                          onMouseEnter={() => {
                            setOpenDropdown(item.label);
                          }}
                          onMouseLeave={() => setOpenDropdown(null)}
                        >
                          {isLoadingCategories ? (
                            <div className="px-6 py-4 text-sm text-gray-500">Loading categories...</div>
                          ) : item.isCategories ? (
                            // Categories dropdown with main and sub categories
                            categoriesDropdown.length > 0 ? (
                              <div className="grid grid-cols-4 gap-6 px-6">
                                {categoriesDropdown.map((categoryGroup, idx) => {
                                  // Find main category slug
                                  const mainCat = mainCategories.find(mc => 
                                    mc.name.toUpperCase() === categoryGroup.mainCategory
                                  );
                                  const mainCategoryPath = mainCat ? `/main-category/${mainCat.slug}` : '#';
                                  
                                  return (
                                    <div key={idx} className="min-w-[140px]">
                                      <Link
                                        to={mainCategoryPath}
                                        className="block mb-3 pb-2 border-b border-gray-200"
                                        onClick={() => setOpenDropdown(null)}
                                      >
                                        <h3 className="text-xs font-bold text-gray-900 uppercase hover:text-gray-700 transition-colors">
                                          {categoryGroup.mainCategory}
                                        </h3>
                                      </Link>
                                      <ul className="space-y-2">
                                        {categoryGroup.subCategories.length > 0 ? (
                                          categoryGroup.subCategories.map((subCat) => (
                                            <li key={subCat.path}>
                                              <Link
                                                to={subCat.path}
                                                className="block text-sm text-gray-700 hover:text-black hover:underline transition-colors"
                                                onClick={() => setOpenDropdown(null)}
                                              >
                                                {subCat.label}
                                              </Link>
                                            </li>
                                          ))
                                        ) : (
                                          <li className="text-xs text-gray-400">No sub categories</li>
                                        )}
                                      </ul>
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              <div className="px-6 py-4 text-center">
                                <p className="text-sm text-gray-500 mb-2">No categories available yet.</p>
                                <Link 
                                  to="/categories" 
                                  className="text-sm text-blue-600 hover:underline"
                                  onClick={() => setOpenDropdown(null)}
                                >
                                  View all categories →
                                </Link>
                              </div>
                            )
                          ) : item.dropdown && item.dropdown.length === 0 ? (
                            <div className="px-4 py-2 text-sm text-gray-500">No items available</div>
                          ) : (
                            // Simple dropdown for non-categories
                            item.dropdown.map((subItem) => (
                              <Link
                                key={subItem.path}
                                to={subItem.path}
                                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-black transition-colors"
                                onClick={() => setOpenDropdown(null)}
                              >
                                {subItem.label}
                              </Link>
                            ))
                          )}
                        </motion.div>
                      </>
                    )}
                  </div>
                ))}
              </div>


              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-2 flex-shrink-0 z-10"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        menuItems={menuItems}
        mainCategories={mainCategories}
        isLoadingCategories={isLoadingCategories}
      />
    </>
  );
};

export default Navbar;
