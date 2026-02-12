import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiAlertCircle, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { topupService } from '../services/endpoints';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n';
import './TopUp.css';

export default function TopUp() {
  const { refreshUser } = useAuth();
  const { t } = useLanguage();
  const [methods, setMethods] = useState([]);
  const [selectedMethod, setSelectedMethod] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const presetAmounts = [50, 100, 200, 500, 1000, 2000];

  useEffect(() => {
    topupService.getPaymentMethods().then((res) => {
      setMethods(res);
      if (res.length > 0) {
        setSelectedMethod(res[0].id);
      }
    });
  }, []);

  const selectedMethodData = methods.find((m) => m.id === selectedMethod);
  const fee = selectedMethodData
    ? (Number(amount) * selectedMethodData.fee_percent) / 100
    : 0;
  const netAmount = Number(amount) - fee;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || Number(amount) < 10) {
      toast.error(t.topup.minAmount);
      return;
    }

    setLoading(true);
    try {
      const res = await topupService.initiateTopup(Number(amount), selectedMethod);
      setResult(res);
      toast.success(t.topup.topupInitiated);
      refreshUser();
    } catch (err) {
      toast.error(err.message || t.topup.topupFailed);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="topup-page container">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="section-header">
          <h1>{t.topup.title}</h1>
          <p>{t.topup.subtitle}</p>
        </div>

        {/* Notices */}
        <div className="topup-notices">
          <div className="notice notice-info glass-card">
            <FiAlertCircle size={18} />
            <span>{t.topup.notice}</span>
          </div>
        </div>

        {result ? (
          /* Result / QR display */
          <div className="topup-result glass-card">
            <div className="result-icon">
              <FiCheck size={40} />
            </div>
            <h2>{t.topup.initiated}</h2>
            <p className="result-txn">{t.topup.transaction}: {result.transaction_id}</p>
            <div className="result-details">
              <div className="result-row">
                <span>{t.topup.amount}</span>
                <span>฿{Number(result.amount).toFixed(2)}</span>
              </div>
              <div className="result-row">
                <span>{t.topup.fee}</span>
                <span>฿{Number(result.fee).toFixed(2)}</span>
              </div>
              <div className="result-row result-row-total">
                <span>{t.topup.netCredit}</span>
                <span>฿{Number(result.net_amount).toFixed(2)}</span>
              </div>
              <div className="result-row">
                <span>{t.topup.method}</span>
                <span className="capitalize">{result.payment_method.replace('_', ' ')}</span>
              </div>
              <div className="result-row">
                <span>{t.topup.status}</span>
                <span className="badge badge-warning">{result.status}</span>
              </div>
            </div>
            {result.qr_data?.qr_available && (
              <div className="qr-section">
                <p>{t.topup.scanQr}</p>
                <div className="qr-placeholder glass">
                  <span>{t.topup.qrCode}</span>
                  <small>{t.topup.promptpayId}: {result.qr_data.promptpay_id}</small>
                </div>
              </div>
            )}
            <button className="btn btn-secondary" onClick={() => setResult(null)}>
              {t.topup.makeAnother}
            </button>
          </div>
        ) : (
          /* Top-up form */
          <form className="topup-form" onSubmit={handleSubmit}>
            {/* Payment method */}
            <div className="topup-section">
              <h3>{t.topup.paymentMethod}</h3>
              <div className="method-grid">
                {methods.map((method) => (
                  <button
                    type="button"
                    key={method.id}
                    className={`method-card glass-card ${
                      selectedMethod === method.id ? 'method-active' : ''
                    } ${!method.available ? 'method-disabled' : ''}`}
                    onClick={() => method.available && setSelectedMethod(method.id)}
                    disabled={!method.available}
                  >
                    <span className="method-name">{method.name}</span>
                    <span className="method-fee">
                      {method.fee_percent > 0
                        ? `${method.fee_percent}% ${t.topup.feePercent}`
                        : t.topup.noFee}
                    </span>
                    {!method.available && (
                      <span className="method-unavailable">{t.topup.unavailable}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Amount */}
            <div className="topup-section">
              <h3>{t.topup.amountLabel}</h3>
              <div className="preset-amounts">
                {presetAmounts.map((preset) => (
                  <button
                    type="button"
                    key={preset}
                    className={`preset-btn ${Number(amount) === preset ? 'preset-active' : ''}`}
                    onClick={() => setAmount(String(preset))}
                  >
                    ฿{preset}
                  </button>
                ))}
              </div>
              <div className="input-group">
                <label>{t.topup.customAmount}</label>
                <input
                  type="number"
                  className="input"
                  placeholder={t.topup.enterAmount}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="10"
                  max="100000"
                />
              </div>
            </div>

            {/* Summary */}
            {amount && Number(amount) >= 10 && (
              <div className="topup-summary glass-card">
                <div className="summary-row">
                  <span>{t.topup.topupAmount}</span>
                  <span>฿{Number(amount).toFixed(2)}</span>
                </div>
                {fee > 0 && (
                  <div className="summary-row">
                    <span>{t.topup.fee} ({selectedMethodData?.fee_percent}%)</span>
                    <span>-฿{fee.toFixed(2)}</span>
                  </div>
                )}
                <div className="summary-row summary-total">
                  <span>{t.topup.youllReceive}</span>
                  <span>฿{netAmount.toFixed(2)}</span>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-lg topup-submit"
              disabled={loading || !amount || Number(amount) < 10}
            >
              {loading ? t.common.processing : t.topup.proceedPayment}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
