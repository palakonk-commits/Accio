import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useLanguage } from '../../i18n';
import { useConfirm } from '../../components/ui/ConfirmModal';
import toast from 'react-hot-toast';

export default function AdminCategories() {
  const { t } = useLanguage();
  const confirm = useConfirm();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: '', slug: '', icon: '', sort_order: 0 });
  const [editId, setEditId] = useState(null);

  const loadData = async () => {
    const snap = await getDocs(query(collection(db, 'categories'), orderBy('sort_order', 'asc')));
    setCategories(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const resetForm = () => { setForm({ name: '', slug: '', icon: '', sort_order: 0 }); setEditId(null); };

  const openAdd = () => { resetForm(); setModal('add'); };
  const openEdit = (c) => {
    setForm({ name: c.name || '', slug: c.slug || '', icon: c.icon || '', sort_order: c.sort_order || 0 });
    setEditId(c.id);
    setModal('edit');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const data = {
      ...form,
      sort_order: Number(form.sort_order),
      slug: form.slug || form.name.toLowerCase().replace(/\s+/g, '-'),
      updated_at: serverTimestamp(),
    };

    try {
      if (modal === 'add') {
        data.created_at = serverTimestamp();
        await addDoc(collection(db, 'categories'), data);
        toast.success(t.admin.categoryAdded);
      } else {
        await updateDoc(doc(db, 'categories', editId), data);
        toast.success(t.admin.categoryUpdated);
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
    await deleteDoc(doc(db, 'categories', id));
    toast.success(t.admin.deleted);
    loadData();
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div>
      <div className="admin-table-wrapper">
        <div className="admin-table-header">
          <h2>{t.admin.categories}</h2>
          <button className="btn btn-primary btn-sm" onClick={openAdd}>
            <FiPlus size={16} /> {t.admin.addCategory}
          </button>
        </div>

        {categories.length === 0 ? (
          <div className="empty-admin">{t.common.noData}</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>{t.admin.icon}</th>
                <th>{t.admin.name}</th>
                <th>Slug</th>
                <th>{t.admin.sortOrder}</th>
                <th>{t.admin.actions}</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td style={{ fontSize: 20 }}>{c.icon || '📁'}</td>
                  <td style={{ fontWeight: 600 }}>{c.name}</td>
                  <td>{c.slug}</td>
                  <td>{c.sort_order}</td>
                  <td className="actions">
                    <button className="btn-icon" onClick={() => openEdit(c)}><FiEdit2 size={14} /></button>
                    <button className="btn-icon btn-danger" onClick={() => handleDelete(c.id)}><FiTrash2 size={14} /></button>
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
            <h2>{modal === 'add' ? t.admin.addCategory : t.admin.editCategory}</h2>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>{t.admin.name}</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Slug</label>
                <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder={t.admin.autoGenerate} />
              </div>
              <div className="form-group">
                <label>{t.admin.icon} (emoji)</label>
                <input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="🎮" />
              </div>
              <div className="form-group">
                <label>{t.admin.sortOrder}</label>
                <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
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
