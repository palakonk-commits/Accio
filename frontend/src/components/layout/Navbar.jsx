import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiLogOut, FiClock, FiShoppingBag, FiMenu, FiX, FiGlobe, FiSettings } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../i18n';
import './Navbar.css';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { t, lang, toggleLanguage } = useLanguage();
  const { setLanguage } = useLanguage();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const dropdownRef = useRef(null);
  const langRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close language dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const navLinks = [
    { path: '/', label: t.nav.home },
    { path: '/products', label: t.nav.products },
    { path: '/topup', label: t.nav.topup },
  ];

  return (
    <nav className="navbar glass">
      <div className="navbar-inner container">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <img src="/accio-icon.svg" alt="Accio" className="logo-icon-img" />
          <span className="logo-text">Accio</span>
        </Link>

        {/* Desktop Nav */}
        <div className="navbar-links">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'nav-link-active' : ''}`
              }
              end={link.path === '/'}
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        {/* Right side */}
        <div className="navbar-right">
          {isAuthenticated ? (
            <div className="avatar-wrapper" ref={dropdownRef}>
              <button
                className="avatar-btn"
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.username} className="avatar-img" />
                ) : (
                  <div className="avatar-placeholder">
                    {user?.username?.charAt(0).toUpperCase()}
                  </div>
                )}
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    className="dropdown glass"
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                  >
                    {/* User info */}
                    <div className="dropdown-header">
                      <p className="dropdown-username">{user?.username}</p>
                      <p className="dropdown-email">{user?.email}</p>
                      <div className="dropdown-balance">
                        <span>{t.common.credit}</span>
                        <span className="balance-amount">
                          ฿{Number(user?.credit_balance || 0).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="dropdown-divider" />

                    {/* Navigation */}
                    <Link
                      to="/profile"
                      className="dropdown-item"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <FiUser size={16} />
                      {t.nav.profile}
                    </Link>
                    <Link
                      to="/topup-history"
                      className="dropdown-item"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <FiClock size={16} />
                      {t.nav.topupHistory}
                    </Link>
                    <Link
                      to="/purchase-history"
                      className="dropdown-item"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <FiShoppingBag size={16} />
                      {t.nav.purchaseHistory}
                    </Link>

                    {user?.role === 'admin' && (
                      <>
                        <div className="dropdown-divider" />
                        <Link
                          to="/admin"
                          className="dropdown-item dropdown-admin"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <FiSettings size={16} />
                          {t.admin.adminPanel}
                        </Link>
                      </>
                    )}

                    <div className="dropdown-divider" />

                    <button className="dropdown-item dropdown-logout" onClick={handleLogout}>
                      <FiLogOut size={16} />
                      {t.common.signOut}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">
              {t.common.signIn}
            </Link>
          )}

          {/* Language selector */}
          <div className="lang-select-wrap" ref={langRef}>
            <button
              className="lang-toggle-btn"
              onClick={() => setLangOpen(!langOpen)}
              title="Change language"
            >
              <FiGlobe size={16} />
              <span className="lang-short">{lang.toUpperCase()}</span>
            </button>

            <AnimatePresence>
              {langOpen && (
                <motion.div
                  className="lang-dropdown glass"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.15 }}
                >
                  {/* Minimal list - add more as desired */}
                  <button className="lang-option" onClick={() => { setLanguage('th'); setLangOpen(false); }}>
                    <span className="flag">🇹🇭</span>
                    <span>ไทย (TH)</span>
                  </button>
                  <button className="lang-option" onClick={() => { setLanguage('en'); setLangOpen(false); }}>
                    <span className="flag">🇺🇸</span>
                    <span>English (EN)</span>
                  </button>
                  <button className="lang-option" onClick={() => { setLanguage('zh'); setLangOpen(false); }}>
                    <span className="flag">🇨🇳</span>
                    <span>中文 (ZH)</span>
                  </button>
                  <button className="lang-option" onClick={() => { setLanguage('ru'); setLangOpen(false); }}>
                    <span className="flag">🇷🇺</span>
                    <span>Русский (RU)</span>
                  </button>
                  <div className="lang-divider" />
                  <button className="lang-option" onClick={() => { setLanguage('en'); setLangOpen(false); }}>
                    <span className="flag">🌐</span>
                    <span>Other</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile toggle */}
          <button
            className="mobile-toggle"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-menu glass"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className="mobile-link"
                onClick={() => setMobileOpen(false)}
                end={link.path === '/'}
              >
                {link.label}
              </NavLink>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
