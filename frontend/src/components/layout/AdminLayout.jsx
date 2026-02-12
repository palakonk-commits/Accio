import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiHome,
  FiBox,
  FiGrid,
  FiShoppingCart,
  FiDollarSign,
  FiUsers,
  FiMessageSquare,
  FiArrowLeft,
  FiMenu,
  FiX,
} from 'react-icons/fi';
import { useLanguage } from '../../i18n';
import './AdminLayout.css';

export default function AdminLayout() {
  const { t } = useLanguage();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const menuItems = [
    { path: '/admin', icon: <FiHome />, label: t.admin.dashboard, end: true },
    { path: '/admin/products', icon: <FiBox />, label: t.admin.products },
    { path: '/admin/categories', icon: <FiGrid />, label: t.admin.categories },
    { path: '/admin/orders', icon: <FiShoppingCart />, label: t.admin.orders },
    { path: '/admin/topups', icon: <FiDollarSign />, label: t.admin.topups },
    { path: '/admin/users', icon: <FiUsers />, label: t.admin.users },
    { path: '/admin/announcements', icon: <FiMessageSquare />, label: t.admin.announcements },
  ];

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <img src="/accio-icon.svg" alt="Accio" className="sidebar-logo" />
          <span className="sidebar-title">Accio Admin</span>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
              }
              onClick={() => setSidebarOpen(false)}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-link" onClick={() => navigate('/')}>
            <FiArrowLeft />
            <span>{t.admin.backToSite}</span>
          </button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content */}
      <div className="admin-main">
        <header className="admin-topbar">
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
          <h2 className="topbar-title">Admin Panel</h2>
        </header>

        <motion.div
          className="admin-content"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Outlet />
        </motion.div>
      </div>
    </div>
  );
}
