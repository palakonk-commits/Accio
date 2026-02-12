import { useState, useEffect } from 'react';
import { FiDollarSign } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useLanguage } from '../../i18n';
import toast from 'react-hot-toast';

export default function AdminTopups() {
  const { t } = useLanguage();
  const [topups, setTopups] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    const snap = await getDocs(collection(db, 'topups'));
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    list.sort((a, b) => (b.created_at?.seconds || 0) - (a.created_at?.seconds || 0));
    setTopups(list);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const updateStatus = async (id, status) => {
    await updateDoc(doc(db, 'topups', id), { status });
    toast.success(t.admin.statusUpdated);
    loadData();
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <div className="admin-table-wrapper">
        <div className="admin-table-header">
          <h2><FiDollarSign size={16} style={{ marginRight: 8, opacity: 0.5 }} />{t.admin.topups} ({topups.length})</h2>
        </div>

        {topups.length === 0 ? (
          <div className="empty-admin">{t.common.noData}</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>{t.admin.user}</th>
                <th>{t.admin.amount}</th>
                <th>{t.admin.fee}</th>
                <th>{t.admin.net}</th>
                <th>{t.admin.method}</th>
                <th>{t.admin.status}</th>
                <th>{t.admin.actions}</th>
              </tr>
            </thead>
            <tbody>
              {topups.map((tp) => (
                <tr key={tp.id}>
                  <td>{tp.user_id?.slice(0, 8)}...</td>
                  <td style={{ fontWeight: 700 }}>฿{Number(tp.amount || 0).toFixed(2)}</td>
                  <td>฿{Number(tp.fee || 0).toFixed(2)}</td>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>฿{Number(tp.net_amount || 0).toFixed(2)}</td>
                  <td>{tp.payment_method}</td>
                  <td>
                    <span className={`badge-admin ${tp.status === 'completed' ? 'green' : tp.status === 'pending' ? 'yellow' : 'red'}`}>
                      {tp.status}
                    </span>
                  </td>
                  <td>
                    <select
                      className="admin-status-select"
                      value={tp.status}
                      onChange={(e) => updateStatus(tp.id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="completed">Completed</option>
                      <option value="failed">Failed</option>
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
