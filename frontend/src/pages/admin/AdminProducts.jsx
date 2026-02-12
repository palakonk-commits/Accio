import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useLanguage } from '../../i18n';
import { useConfirm } from '../../components/ui/ConfirmModal';
import toast from 'react-hot-toast';

export default function AdminProducts() {
  const { t } = useLanguage();
  const confirm = useConfirm();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | 'edit'
  const [form, setForm] = useState({
    name: '', slug: '', description: '', detailed_description: '',
    price: '', stock: 0, category_id: '', category_slug: '',
    image: '', is_preorder: false, active: true,
  });
  const [editId, setEditId] = useState(null);

  const loadData = async () => {
    const [prodSnap, catSnap] = await Promise.all([
      getDocs(query(collection(db, 'products'), orderBy('created_at', 'desc'))),
      getDocs(query(collection(db, 'categories'), orderBy('sort_order', 'asc'))),
    ]);
    setProducts(prodSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setCategories(catSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const resetForm = () => {
    setForm({ name: '', slug: '', description: '', detailed_description: '', price: '', stock: 0, category_id: '', category_slug: '', image: '', is_preorder: false, active: true });
    setEditId(null);
  };

  const openAdd = () => { resetForm(); setModal('add'); };
  const openEdit = (p) => {
    setForm({
      name: p.name || '', slug: p.slug || '', description: p.description || '',
      detailed_description: p.detailed_description || '', price: p.price || '',
      stock: p.stock || 0, category_id: p.category_id || '', category_slug: p.category_slug || '',
      image: p.image || '', is_preorder: p.is_preorder || false, active: p.active !== false,
    });
    setEditId(p.id);
    setModal('edit');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const data = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      slug: form.slug || form.name.toLowerCase().replace(/\s+/g, '-'),
      updated_at: serverTimestamp(),
    };

    try {
      if (modal === 'add') {
        data.created_at = serverTimestamp();
        await addDoc(collection(db, 'products'), data);
        toast.success(t.admin.productAdded);
      } else {
        await updateDoc(doc(db, 'products', editId), data);
        toast.success(t.admin.productUpdated);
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
    await deleteDoc(doc(db, 'products', id));
    toast.success(t.admin.deleted);
    loadData();
  };

  const handleCategoryChange = (catId) => {
    const cat = categories.find((c) => c.id === catId);
    setForm({ ...form, category_id: catId, category_slug: cat?.slug || '' });
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div>
      <div className="admin-table-wrapper">
        <div className="admin-table-header">
          <h2>{t.admin.products}</h2>
          <button className="btn btn-primary btn-sm" onClick={openAdd}>
            <FiPlus size={16} /> {t.admin.addProduct}
          </button>
        </div>

        {products.length === 0 ? (
          <div className="empty-admin">{t.common.noData}</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>{t.admin.name}</th>
                <th>{t.admin.price}</th>
                <th>{t.admin.stock}</th>
                <th>{t.admin.category}</th>
                <th>{t.admin.status}</th>
                <th>{t.admin.actions}</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td>฿{Number(p.price || 0).toFixed(2)}</td>
                  <td>{p.stock || 0}</td>
                  <td>{categories.find((c) => c.id === p.category_id)?.name || '-'}</td>
                  <td>
                    <span className={`badge-admin ${p.active ? 'green' : 'red'}`}>
                      {p.active ? t.admin.active : t.admin.inactive}
                    </span>
                  </td>
                  <td className="actions">
                    <button className="btn-icon" onClick={() => openEdit(p)}><FiEdit2 size={14} /></button>
                    <button className="btn-icon btn-danger" onClick={() => handleDelete(p.id)}><FiTrash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div className="admin-modal-overlay" onClick={() => setModal(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <h2>{modal === 'add' ? t.admin.addProduct : t.admin.editProduct}</h2>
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
                <label>{t.admin.description}</label>
                <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="form-group">
                <label>{t.admin.detailedDescription}</label>
                <textarea rows={3} value={form.detailed_description} onChange={(e) => setForm({ ...form, detailed_description: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>{t.admin.price} (฿)</label>
                  <input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>{t.admin.stock}</label>
                  <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>{t.admin.category}</label>
                <select value={form.category_id} onChange={(e) => handleCategoryChange(e.target.value)}>
                  <option value="">{t.admin.selectCategory}</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>{t.admin.imageUrl}</label>
                <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." />
              </div>
              <div style={{ display: 'flex', gap: 20, marginBottom: 12 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
                  <input type="checkbox" checked={form.is_preorder} onChange={(e) => setForm({ ...form, is_preorder: e.target.checked })} />
                  {t.admin.preorder}
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
                  <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                  {t.admin.active}
                </label>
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
