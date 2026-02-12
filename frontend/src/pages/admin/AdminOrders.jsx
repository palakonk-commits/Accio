import { useState, useEffect } from 'react';
import { FiShoppingCart } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useLanguage } from '../../i18n';
import toast from 'react-hot-toast';

export default function AdminOrders() {
  const { t } = useLanguage();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    const snap = await getDocs(collection(db, 'orders'));
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    list.sort((a, b) => (b.created_at?.seconds || 0) - (a.created_at?.seconds || 0));
    setOrders(list);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const updateStatus = async (id, status) => {
    await updateDoc(doc(db, 'orders', id), { status });
    toast.success(t.admin.statusUpdated);
    loadData();
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <div className="admin-table-wrapper">
        <div className="admin-table-header">
          <h2><FiShoppingCart size={16} style={{ marginRight: 8, opacity: 0.5 }} />{t.admin.orders} ({orders.length})</h2>
        </div>

        {orders.length === 0 ? (
          <div className="empty-admin">{t.common.noData}</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>{t.admin.product}</th>
                <th>{t.admin.user}</th>
                <th>{t.admin.qty}</th>
                <th>{t.admin.amount}</th>
                <th>{t.admin.status}</th>
                <th>{t.admin.actions}</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td style={{ fontWeight: 600 }}>{o.product_name}</td>
                  <td>{o.user_id?.slice(0, 8)}...</td>
                  <td>{o.quantity}</td>
                  <td style={{ fontWeight: 700 }}>฿{Number(o.total_price || 0).toFixed(2)}</td>
                  <td>
                    <span className={`badge-admin ${o.status === 'completed' ? 'green' : o.status === 'pending' ? 'yellow' : 'red'}`}>
                      {o.status}
                    </span>
                  </td>
                  <td>
                    <select
                      className="admin-status-select"
                      value={o.status}
                      onChange={(e) => updateStatus(o.id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="refunded">Refunded</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </motion.div>
  );
}
