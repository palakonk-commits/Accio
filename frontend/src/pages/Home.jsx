import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { FiUsers, FiBox, FiDatabase, FiShoppingCart } from 'react-icons/fi';
import { homeService } from '../services/endpoints';
import { useLanguage } from '../i18n';
import './Home.css';

export default function Home() {
  const { t } = useLanguage();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const carouselRef = useRef(null);

  useEffect(() => {
    homeService
      .getData()
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Continuous auto-scroll carousel (seamless)
  useEffect(() => {
    if (!data?.recent_purchases?.length) return;
    const el = carouselRef.current;
    if (!el) return;

    // ensure content is duplicated for seamless looping
    // we'll render items twice in JSX and then use the half-width as loop reset
    let rafId = null;
    let lastTime = null;
    const speed = 60; // pixels per second, tweak as needed

    const step = (time) => {
      if (!lastTime) lastTime = time;
      const dt = time - lastTime;
      lastTime = time;
      const move = (speed * dt) / 1000;
      try {
        const half = el.scrollWidth / 2;
        el.scrollLeft = (el.scrollLeft + move) % half;
      } catch (e) {
        // ignore if element detached
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [data]);

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
      </div>
    );
  }

  const stats = [
    { icon: <FiUsers />, label: t.home.statUsers, value: data?.stats?.total_users || 0 },
    { icon: <FiBox />, label: t.home.statProducts, value: data?.stats?.total_products || 0 },
    { icon: <FiDatabase />, label: t.home.statStock, value: data?.stats?.total_stock || 0 },
    { icon: <FiShoppingCart />, label: t.home.statSales, value: data?.stats?.total_sales || 0 },
  ];

  return (
    <div className="home container">
      {/* Hero */}
      <motion.section
        className="hero"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="hero-content">
          <h1 className="hero-title">
            {t.home.heroTitle1}
            <br />
            <span className="hero-accent">{t.home.heroTitle2}</span>
          </h1>
          <p className="hero-subtitle">
            {t.home.heroSubtitle}
          </p>
          <a href="/products" className="btn btn-primary btn-lg">
            {t.home.browseProducts}
          </a>
        </div>
        <div className="hero-graphic">
          <div className="hero-orb hero-orb-1" />
          <div className="hero-orb hero-orb-2" />
          <div className="hero-orb hero-orb-3" />
        </div>
      </motion.section>

      {/* Announcements */}
      {data?.announcements?.length > 0 && (
        <motion.section
          className="announcements"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <h2 className="section-title">{t.home.announcements}</h2>
          <div className="announcement-list">
            {data.announcements.map((a) => (
              <div key={a.id} className={`announcement-card glass-card announcement-${a.type}`}>
                <h3>{a.title}</h3>
                <p>{a.content}</p>
              </div>
            ))}
          </div>
        </motion.section>
      )}

      {/* Stats */}
      <motion.section
        className="stats-section"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h2 className="section-title">{t.home.platformStats}</h2>
        <div className="stats-grid">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              className="stat-card glass-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 + i * 0.1 }}
            >
              <div className="stat-icon">{stat.icon}</div>
              <div className="stat-value">{stat.value.toLocaleString()}</div>
              <div className="stat-label">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Recent Purchases Carousel */}
      {data?.recent_purchases?.length > 0 && (
        <motion.section
          className="recent-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <h2 className="section-title">{t.home.recentPurchases}</h2>
          <div className="carousel" ref={carouselRef}>
            {/* duplicate items to enable seamless looping */}
            {[...data.recent_purchases, ...data.recent_purchases].map((purchase, i) => (
              <div key={i} className="carousel-card glass-card">
                <div className="carousel-product">{purchase.product_name}</div>
                <div className="carousel-meta">
                  <span>{t.home.qty}: {purchase.quantity}</span>
                  <span>{new Date(purchase.date).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.section>
      )}
    </div>
  );
}
