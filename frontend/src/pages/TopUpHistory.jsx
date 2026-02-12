import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { topupService } from '../services/endpoints';
import { useLanguage } from '../i18n';
import './TopUpHistory.css';

export default function TopUpHistory() {
  const { t } = useLanguage();
  const [topups, setTopups] = useState([]);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    topupService
      .getHistory({ page, per_page: perPage })
      .then((res) => {
        setTopups(res.data || []);
        setPagination({
          currentPage: res.current_page,
          lastPage: res.last_page,
          total: res.total,
        });
      })
      .catch(() => setTopups([]))
      .finally(() => setLoading(false));
  }, [page, perPage]);

  const getStatusBadge = (status) => {
    const map = {
      completed: 'badge-success',
      pending: 'badge-warning',
      failed: 'badge-danger',
      expired: 'badge-neutral',
    };
    return map[status] || 'badge-neutral';
  };

  const formatMethod = (method) => {
    const map = {
      promptpay: 'PromptPay',
      truemoney_wallet: 'TrueMoney Wallet',
      bank_transfer: 'Bank Transfer',
    };
    return map[method] || method;
  };

  return (
    <div className="topup-history container">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="section-header">
          <h1>{t.topupHistory.title}</h1>
          <p>{t.topupHistory.subtitle}</p>
        </div>

        {loading ? (
          <div className="page-loader">
            <div className="spinner" />
          </div>
        ) : topups.length === 0 ? (
          <div className="empty-state glass-card">
            <p>{t.topupHistory.noTransactions}</p>
          </div>
        ) : (
          <>
            {/* Table */}
            <div className="table-wrapper glass-card">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{t.topupHistory.paymentMethod}</th>
                    <th>{t.topupHistory.amount}</th>
                    <th>{t.topupHistory.fee}</th>
                    <th>{t.topupHistory.net}</th>
                    <th>{t.topupHistory.status}</th>
                    <th>{t.topupHistory.dateTime}</th>
                  </tr>
                </thead>
                <tbody>
                  {topups.map((topup) => (
                    <tr key={topup.id}>
                      <td>
                        <span className="method-tag">
                          {formatMethod(topup.payment_method)}
                        </span>
                      </td>
                      <td className="amount-cell">
                        ฿{Number(topup.amount).toFixed(2)}
                      </td>
                      <td className="fee-cell">
                        ฿{Number(topup.fee).toFixed(2)}
                      </td>
                      <td className="net-cell">
                        ฿{Number(topup.net_amount).toFixed(2)}
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadge(topup.status)}`}>
                          {topup.status}
                        </span>
                      </td>
                      <td className="date-cell">
                        {format(new Date(topup.created_at), 'MMM dd, yyyy HH:mm')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="pagination">
              <div className="pagination-info">
                {t.common.showing} {topups.length} {t.common.of} {pagination.total} {t.common.transactions}
              </div>
              <div className="pagination-controls">
                <select
                  className="per-page-select"
                  value={perPage}
                  onChange={(e) => {
                    setPerPage(Number(e.target.value));
                    setPage(1);
                  }}
                >
                  <option value={5}>5 {t.common.perPage}</option>
                  <option value={10}>10 {t.common.perPage}</option>
                  <option value={20}>20 {t.common.perPage}</option>
                  <option value={50}>50 {t.common.perPage}</option>
                </select>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                >
                  <FiChevronLeft /> {t.common.previous}
                </button>
                <span className="page-indicator">
                  {pagination.currentPage} / {pagination.lastPage}
                </span>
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
    </div>
  );
}
