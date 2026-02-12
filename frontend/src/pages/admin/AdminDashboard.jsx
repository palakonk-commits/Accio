import { useState, useEffect } from 'react';
import { FiUsers, FiBox, FiShoppingCart, FiDollarSign, FiTrendingUp, FiAlertCircle, FiArrowUpRight, FiClock } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { collection, getCountFromServer, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useLanguage } from '../../i18n';

export default function AdminDashboard() {
  const { t } = useLanguage();
  const [stats, setStats] = useState({});
  const [recentOrders, setRecentOrders] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [usersC, productsC, ordersC, topupsC] = await Promise.all([
          getCountFromServer(collection(db, 'users')),
          getCountFromServer(collection(db, 'products')),
          getCountFromServer(collection(db, 'orders')),
          getCountFromServer(collection(db, 'topups')),
        ]);

        setStats({
          users: usersC.data().count,
          products: productsC.data().count,
          orders: ordersC.data().count,
          topups: topupsC.data().count,
        });

        // Recent orders
        const ordSnap = await getDocs(collection(db, 'orders'));
        const allOrders = ordSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        allOrders.sort((a, b) => (b.created_at?.seconds || 0) - (a.created_at?.seconds || 0));
        setRecentOrders(allOrders.slice(0, 5));

        // Recent users
        const usrSnap = await getDocs(collection(db, 'users'));
        const allUsers = usrSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        allUsers.sort((a, b) => (b.created_at?.seconds || 0) - (a.created_at?.seconds || 0));
        setRecentUsers(allUsers.slice(0, 5));
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return <div className="page-loader"><div className="spinner" /></div>;
  }

  const statCards = [
    { icon: <FiUsers />, label: t.admin.totalUsers, value: stats.users || 0, gradient: 'linear-gradient(135deg, #7CB8FF, #9B8BF4)', bg: 'rgba(124,184,255,0.1)' },
    { icon: <FiBox />, label: t.admin.totalProducts, value: stats.products || 0, gradient: 'linear-gradient(135deg, #FFBB55, #F59E0B)', bg: 'rgba(255,187,85,0.1)' },
    { icon: <FiShoppingCart />, label: t.admin.totalOrders, value: stats.orders || 0, gradient: 'linear-gradient(135deg, #22C55E, #10B981)', bg: 'rgba(34,197,94,0.1)' },
    { icon: <FiDollarSign />, label: t.admin.totalTopups, value: stats.topups || 0, gradient: 'linear-gradient(135deg, #C084FC, #F0A0D0)', bg: 'rgba(192,132,252,0.1)' },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', damping: 20, stiffness: 200 } },
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">{t.admin.dashboard}</h1>
          <p className="admin-page-subtitle">ภาพรวมระบบทั้งหมด</p>
        </div>
      </div>

      {/* Stats Grid */}
      <motion.div
        className="admin-stats-grid"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {statCards.map((s) => (
          <motion.div className="admin-card admin-stat-card" key={s.label} variants={itemVariants}>
            <div className="stat-card-top">
              <div className="stat-card-icon" style={{ background: s.bg }}>
                <div style={{ background: s.gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontSize: 20, display: 'flex' }}>
                  {s.icon}
                </div>
              </div>
              <h3>{s.label}</h3>
            </div>
            <div className="stat-card-bottom">
              <div className="card-value">{s.value.toLocaleString()}</div>
            </div>
            <div className="stat-card-accent" style={{ background: s.gradient }} />
          </motion.div>
        ))}
      </motion.div>

      {/* Tables */}
      <motion.div
        style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {/* Recent Orders */}
        <motion.div className="admin-table-wrapper" variants={itemVariants}>
          <div className="admin-table-header">
            <h2><FiShoppingCart size={16} style={{ marginRight: 8, opacity: 0.5 }} />{t.admin.recentOrders}</h2>
          </div>
          {recentOrders.length === 0 ? (
            <div className="empty-admin">{t.common.noData}</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t.admin.product}</th>
                  <th>{t.admin.amount}</th>
                  <th>{t.admin.status}</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td style={{ fontWeight: 600 }}>{o.product_name}</td>
                    <td style={{ fontWeight: 700 }}>฿{Number(o.total_price || 0).toFixed(2)}</td>
                    <td><span className={`badge-admin ${o.status === 'completed' ? 'green' : 'yellow'}`}>{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </motion.div>

        {/* Recent Users */}
        <motion.div className="admin-table-wrapper" variants={itemVariants}>
          <div className="admin-table-header">
            <h2><FiUsers size={16} style={{ marginRight: 8, opacity: 0.5 }} />{t.admin.recentUsers}</h2>
          </div>
          {recentUsers.length === 0 ? (
            <div className="empty-admin">{t.common.noData}</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t.admin.username}</th>
                  <th>{t.admin.email}</th>
                  <th>{t.admin.role}</th>
                </tr>
              </thead>
              <tbody>
                {recentUsers.map((u) => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600 }}>{u.username}</td>
                    <td>{u.email}</td>
                    <td><span className={`badge-admin ${u.role === 'admin' ? 'blue' : 'gray'}`}>{u.role}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
