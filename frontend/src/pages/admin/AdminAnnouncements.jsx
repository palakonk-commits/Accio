import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useLanguage } from '../../i18n';
import { useConfirm } from '../../components/ui/ConfirmModal';
import toast from 'react-hot-toast';

export default function AdminAnnouncements() {
  const { t } = useLanguage();
  const confirm = useConfirm();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', type: 'info' });
  const [editId, setEditId] = useState(null);

  const loadData = async () => {
    const snap = await getDocs(query(collection(db, 'announcements'), orderBy('created_at', 'desc')));
    setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const resetForm = () => { setForm({ title: '', content: '', type: 'info' }); setEditId(null); };
  const openAdd = () => { resetForm(); setModal('add'); };
  const openEdit = (a) => {
    setForm({ title: a.title || '', content: a.content || '', type: a.type || 'info' });
    setEditId(a.id);
    setModal('edit');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (modal === 'add') {
        await addDoc(collection(db, 'announcements'), { ...form, created_at: serverTimestamp() });
        toast.success(t.admin.announcementAdded);
      } else {
        await updateDoc(doc(db, 'announcements', editId), { ...form, updated_at: serverTimestamp() });
        toast.success(t.admin.announcementUpdated);
      }
      setModal(null);
      resetForm();
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    const ok = await confirm({ title: t.admin.confirmDelete, message: t.admin.confirmDeleteMessage || 'การดำเนินการนี้ไม่สามารถย้อนกลับได้', confirmText: t.admin.delete || 'ลบ', cancelText: t.admin.cancel || 'ยกเลิก' });
    if (!ok) return;
    await deleteDoc(doc(db, 'announcements', id));
    toast.success(t.admin.deleted);
    loadData();
  };

  const typeColors = { info: 'blue', warning: 'yellow', success: 'green', danger: 'red' };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div>
      <div className="admin-table-wrapper">
        <div className="admin-table-header">
          <h2>{t.admin.announcements}</h2>
          <button className="btn btn-primary btn-sm" onClick={openAdd}>
            <FiPlus size={16} /> {t.admin.addAnnouncement}
          </button>
        </div>

        {items.length === 0 ? (
          <div className="empty-admin">{t.common.noData}</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>{t.admin.title}</th>
                <th>{t.admin.content}</th>
                <th>{t.admin.type}</th>
                <th>{t.admin.actions}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((a) => (
                <tr key={a.id}>
                  <td style={{ fontWeight: 600 }}>{a.title}</td>
                  <td style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.content}</td>
                  <td><span className={`badge-admin ${typeColors[a.type] || 'gray'}`}>{a.type}</span></td>
                  <td className="actions">
                    <button className="btn-icon" onClick={() => openEdit(a)}><FiEdit2 size={14} /></button>
                    <button className="btn-icon btn-danger" onClick={() => handleDelete(a.id)}><FiTrash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="admin-modal-overlay" onClick={() => setModal(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <h2>{modal === 'add' ? t.admin.addAnnouncement : t.admin.editAnnouncement}</h2>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>{t.admin.title}</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>{t.admin.content}</label>
                <textarea rows={4} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>{t.admin.type}</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="info">Info</option>
                  <option value="warning">Warning</option>
                  <option value="success">Success</option>
                  <option value="danger">Danger</option>
                </select>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>{t.common.cancel}</button>
                <button type="submit" className="btn btn-primary">{t.common.save}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
