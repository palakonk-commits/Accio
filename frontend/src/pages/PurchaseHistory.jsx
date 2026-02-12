import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import {
  FiShoppingBag,
  FiClock,
  FiEye,
  FiAlertTriangle,
  FiChevronLeft,
  FiChevronRight,
  FiX,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { orderService } from '../services/endpoints';
import { useLanguage } from '../i18n';
import './PurchaseHistory.css';

export default function PurchaseHistory() {
  const { t } = useLanguage();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [preorders, setPreorders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  // Modal states
  const [detailModal, setDetailModal] = useState(null);
  const [reportModal, setReportModal] = useState(null);
  const [reportForm, setReportForm] = useState({ issue_type: 'gmail_issue', description: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    const fetch = tab === 'orders' ? orderService.getOrderHistory : orderService.getPreorderHistory;
    fetch({ page, per_page: 10 })
      .then((res) => {
        if (tab === 'orders') {
          setOrders(res.data || []);
        } else {
          setPreorders(res.data || []);
        }
        setPagination({
          currentPage: res.current_page,
          lastPage: res.last_page,
          total: res.total,
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [tab, page]);

  const handleViewDetails = async (orderId) => {
    try {
      const res = await orderService.getOrder(orderId);
      setDetailModal(res);
    } catch {
      toast.error(t.purchaseHistory.loadFailed);
    }
  };

  const handleClaimOrder = async (orderId) => {
    try {
      const res = await orderService.claimOrder(orderId);
      setDetailModal((prev) => ({
        ...prev,
        claim_status: 'claimed',
        credentials: res.credentials,
      }));
      toast.success(t.purchaseHistory.claimSuccess);
    } catch (err) {
      toast.error(err.message || t.purchaseHistory.claimFailed);
    }
  };

  const handleReport = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await orderService.reportOrder(reportModal, reportForm);
      toast.success(t.purchaseHistory.reportSuccess);
      setReportModal(null);
      setReportForm({ issue_type: 'gmail_issue', description: '' });
    } catch (err) {
      toast.error(err.message || t.purchaseHistory.reportFailed);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      completed: 'badge-success',
      pending: 'badge-warning',
      cancelled: 'badge-danger',
      refunded: 'badge-info',
    };
    return map[status] || 'badge-neutral';
  };

  const getClaimBadge = (status) => {
    const map = {
      claimed: 'badge-success',
      unclaimed: 'badge-warning',
      expired: 'badge-danger',
    };
    return map[status] || 'badge-neutral';
  };

  const items = tab === 'orders' ? orders : preorders;

  return (
    <div className="purchase-history container">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="section-header">
          <h1>{t.purchaseHistory.title}</h1>
          <p>{t.purchaseHistory.subtitle}</p>
        </div>

        {/* Tabs */}
        <div className="history-tabs">
          <button
            className={`tab-btn ${tab === 'orders' ? 'tab-active' : ''}`}
            onClick={() => { setTab('orders'); setPage(1); }}
          >
            <FiShoppingBag size={16} />
            {t.purchaseHistory.orderHistory}
          </button>
          <button
            className={`tab-btn ${tab === 'preorders' ? 'tab-active' : ''}`}
            onClick={() => { setTab('preorders'); setPage(1); }}
          >
            <FiClock size={16} />
            {t.purchaseHistory.preorderHistory}
          </button>
        </div>

        {loading ? (
          <div className="page-loader"><div className="spinner" /></div>
        ) : items.length === 0 ? (
          <div className="empty-state glass-card">
            <p>{tab === 'orders' ? t.purchaseHistory.noOrders : t.purchaseHistory.noPreorders}</p>
          </div>
        ) : (
          <>
            <div className="order-cards">
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  className="order-card glass-card"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="order-card-header">
                    <h3 className="order-product-name">{item.product_name}</h3>
                    <span className={`badge ${getStatusBadge(item.status)}`}>
                      {item.status}
                    </span>
                  </div>

                  <div className="order-card-body">
                    <div className="order-detail-row">
                      <span>{t.purchaseHistory.quantity}</span>
                      <span>{item.quantity}</span>
                    </div>
                    <div className="order-detail-row">
                      <span>{t.purchaseHistory.totalPrice}</span>
                      <span className="order-price">
                        ฿{Number(item.total_price).toFixed(2)}
                      </span>
                    </div>

                    {tab === 'orders' && (
                      <div className="order-detail-row">
                        <span>{t.purchaseHistory.claimStatus}</span>
                        <span className={`badge ${getClaimBadge(item.claim_status)}`}>
                          {item.claim_status}
                        </span>
                      </div>
                    )}

                    {tab === 'preorders' && (
                      <>
                        <div className="order-detail-row">
                          <span>{t.purchaseHistory.queue}</span>
                          <span className="queue-number">#{item.queue_number}</span>
                        </div>
                        <div className="order-detail-row">
                          <span>{t.purchaseHistory.status}</span>
                          <span className={`badge ${item.preorder_status === 'delivered' ? 'badge-success' : 'badge-warning'}`}>
                            {item.preorder_status}
                          </span>
                        </div>
                      </>
                    )}

                    <div className="order-detail-row">
                      <span>{t.purchaseHistory.date}</span>
                      <span className="order-date">
                        {format(new Date(item.created_at), 'MMM dd, yyyy HH:mm')}
                      </span>
                    </div>
                  </div>

                  {tab === 'orders' && (
                    <div className="order-card-actions">
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handleViewDetails(item.id)}
                      >
                        <FiEye size={14} />
                        {t.purchaseHistory.viewDetails}
                      </button>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setReportModal(item.id)}
                      >
                        <FiAlertTriangle size={14} />
                        {t.purchaseHistory.reportProblem}
                      </button>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>

            {/* Pagination */}
            <div className="pagination">
              <div className="pagination-info">
                {t.common.page} {pagination.currentPage} {t.common.of} {pagination.lastPage}
                ({pagination.total} {t.common.total})
              </div>
              <div className="pagination-controls">
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                >
                  <FiChevronLeft /> {t.common.previous}
                </button>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setPage((p) => Math.min(pagination.lastPage, p + 1))}
                  disabled={page >= pagination.lastPage}
                >
                  {t.common.next} <FiChevronRight />
                </button>
              </div>
            </div>
          </>
        )}
      </motion.div>

      {/* Detail Modal */}
      <AnimatePresence>
        {detailModal && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDetailModal(null)}
          >
            <motion.div
              className="modal glass"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h2>{t.purchaseHistory.orderDetails}</h2>
                <button className="modal-close" onClick={() => setDetailModal(null)}>
                  <FiX size={20} />
                </button>
              </div>
              <div className="modal-body">
                <p className="modal-order-num">{detailModal.order_number}</p>
                <div className="modal-info-grid">
                  <div className="modal-info-item">
                    <span>{t.purchaseHistory.product}</span>
                    <span>{detailModal.product_name}</span>
                  </div>
                  <div className="modal-info-item">
                    <span>{t.purchaseHistory.quantity}</span>
                    <span>{detailModal.quantity}</span>
                  </div>
                  <div className="modal-info-item">
                    <span>{t.purchaseHistory.total}</span>
                    <span>฿{Number(detailModal.total_price).toFixed(2)}</span>
                  </div>
                  <div className="modal-info-item">
                    <span>{t.purchaseHistory.status}</span>
                    <span className={`badge ${getStatusBadge(detailModal.status)}`}>
                      {detailModal.status}
                    </span>
                  </div>
                </div>

                {/* Credentials */}
                {detailModal.status === 'completed' && (
                  <div className="credentials-section">
                    <h3>{t.purchaseHistory.accountCredentials}</h3>
                    {detailModal.claim_status === 'unclaimed' ? (
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handleClaimOrder(detailModal.id)}
                      >
                        {t.purchaseHistory.claimCredentials}
                      </button>
                    ) : detailModal.credentials?.length > 0 ? (
                      <div className="credentials-list">
                        {detailModal.credentials.map((cred, i) => (
                          <div key={i} className="credential-card">
                            {Object.entries(cred).map(([key, value]) => (
                              <div key={key} className="credential-row">
                                <span className="credential-key">{key}</span>
                                <span className="credential-value">{value}</span>
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="no-credentials">{t.purchaseHistory.noCredentials}</p>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Report Modal */}
      <AnimatePresence>
        {reportModal && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setReportModal(null)}
          >
            <motion.div
              className="modal glass"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h2>{t.purchaseHistory.reportTitle}</h2>
                <button className="modal-close" onClick={() => setReportModal(null)}>
                  <FiX size={20} />
                </button>
              </div>
              <form className="modal-body" onSubmit={handleReport}>
                <div className="input-group">
                  <label>{t.purchaseHistory.issueType}</label>
                  <select
                    className="input"
                    value={reportForm.issue_type}
                    onChange={(e) =>
                      setReportForm({ ...reportForm, issue_type: e.target.value })
                    }
                  >
                    <option value="gmail_issue">{t.purchaseHistory.issueGmail}</option>
                    <option value="access_issue">{t.purchaseHistory.issueAccess}</option>
                    <option value="credential_issue">{t.purchaseHistory.issueCredential}</option>
                    <option value="other">{t.purchaseHistory.issueOther}</option>
                  </select>
                </div>
                <div className="input-group">
                  <label>{t.purchaseHistory.description}</label>
                  <textarea
                    className="input"
                    rows={4}
                    placeholder={t.purchaseHistory.describePlaceholder}
                    value={reportForm.description}
                    onChange={(e) =>
                      setReportForm({ ...reportForm, description: e.target.value })
                    }
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-danger"
                  disabled={submitting}
                >
                  {submitting ? t.purchaseHistory.submitting : t.purchaseHistory.submitReport}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
