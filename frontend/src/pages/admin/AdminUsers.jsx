import { useState, useEffect } from 'react';
import { FiEdit2 } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useLanguage } from '../../i18n';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const { t } = useLanguage();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ role: 'user', credit_balance: 0 });
  const [editId, setEditId] = useState(null);

  const loadData = async () => {
    const snap = await getDocs(collection(db, 'users'));
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    list.sort((a, b) => (b.created_at?.seconds || 0) - (a.created_at?.seconds || 0));
    setUsers(list);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const openEdit = (u) => {
    setForm({ role: u.role || 'user', credit_balance: u.credit_balance || 0 });
    setEditId(u.id);
    setModal('edit');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await updateDoc(doc(db, 'users', editId), {
        role: form.role,
        credit_balance: Number(form.credit_balance),
      });
      toast.success(t.admin.userUpdated);
      setModal(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div>
      <div className="admin-table-wrapper">
        <div className="admin-table-header">
          <h2>{t.admin.users} ({users.length})</h2>
        </div>

        {users.length === 0 ? (
          <div className="empty-admin">{t.common.noData}</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>{t.admin.username}</th>
                <th>{t.admin.email}</th>
                <th>{t.admin.role}</th>
                <th>{t.admin.credit}</th>
                <th>{t.admin.actions}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 600 }}>{u.username}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`badge-admin ${u.role === 'admin' ? 'blue' : 'gray'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td>฿{Number(u.credit_balance || 0).toFixed(2)}</td>
                  <td className="actions">
                    <button className="btn-icon" onClick={() => openEdit(u)}><FiEdit2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <AnimatePresence>
        {modal && (
          <motion.div
            className="admin-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModal(null)}
          >
            <motion.div
              className="admin-modal"
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
            >
            <h2>{t.admin.editUser}</h2>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>{t.admin.role}</label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="form-group">
                <label>{t.admin.credit} (฿)</label>
                <input type="number" step="0.01" value={form.credit_balance} onChange={(e) => setForm({ ...form, credit_balance: e.target.value })} />
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>{t.common.cancel}</button>
                <button type="submit" className="btn btn-primary">{t.common.save}</button>
              </div>
            </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
