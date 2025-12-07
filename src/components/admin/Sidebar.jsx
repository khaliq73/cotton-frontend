import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  MessageSquare, 
  Settings, 
  FileText,
  FolderTree,
  FolderOpen
} from 'lucide-react';

const Sidebar = ({ onLogout, newMessagesCount = 0 }) => {
  const menuItems = [
    {
      name: 'Dashboard',
      icon: LayoutDashboard,
      path: '/admin/dashboard',
      exact: true
    },
    {
      name: 'Main Categories',
      icon: FolderTree,
      path: '/admin/main-categories',
      badge: null
    },
    {
      name: 'Sub Categories',
      icon: FolderOpen,
      path: '/admin/sub-categories',
      badge: null
    },
    {
      name: 'Products',
      icon: Package,
      path: '/admin/products',
      badge: null
    },
    {
      name: 'Blog',
      icon: FileText,
      path: '/admin/blogs',
      badge: null
    },
    {
      name: 'Messages',
      icon: MessageSquare,
      path: '/admin/messages',
      badge: newMessagesCount > 0 ? newMessagesCount.toString() : null
    },
    {
      name: 'Settings',
      icon: Settings,
      path: '/admin/settings'
    }
  ];

  return (
    <div className="h-full bg-gray-900 text-white flex flex-col">
      {/* Logo/Brand */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-white flex items-center justify-center">
            <span className="text-gray-900 font-bold text-xl">K</span>
          </div>
          <div>
            <h1 className="text-lg font-bold">Kottncotton Admin</h1>
            <p className="text-xs text-gray-400">Wholesale Panel</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.exact}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-all group ${
                  isActive
                    ? 'bg-white text-gray-900 shadow-lg'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-5 h-5 transition-transform group-hover:scale-110" />
              <span className="font-medium flex-1">{item.name}</span>
              {item.badge && (
                <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

    </div>
  );
};

export default Sidebar;

