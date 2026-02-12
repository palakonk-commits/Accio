import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMail, FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { authService } from '../services/endpoints';
import { useLanguage } from '../i18n';
import './Auth.css';

export default function ForgotPassword() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      setSent(true);
      toast.success(t.auth.resetSent);
    } catch (err) {
      toast.error(err.message || t.auth.resetFailed);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-orb auth-orb-1" />
        <div className="auth-orb auth-orb-2" />
      </div>

      <motion.div
        className="auth-card glass"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="auth-header">
          <Link to="/" className="auth-logo">
            <img src="/accio-icon.svg" alt="Accio" className="logo-icon-img auth-logo-img" />
            <span className="logo-text">Accio</span>
          </Link>
          <h1>{t.auth.resetPassword}</h1>
          <p>{t.auth.resetSubtitle}</p>
        </div>

        {sent ? (
          <div className="auth-success">
            <div className="success-icon">✉️</div>
            <h2>{t.auth.checkEmail}</h2>
            <p>{t.auth.resetEmailSent} <strong>{email}</strong>.</p>
            <Link to="/login" className="btn btn-primary">
              <FiArrowLeft /> {t.auth.backToLogin}
            </Link>
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="input-group">
              <label>
                <FiMail size={14} /> {t.auth.emailAddress}
              </label>
              <input
                type="email"
                className="input"
                placeholder={t.auth.emailPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading}>
              {loading ? t.auth.sendingLink : t.auth.sendResetLink}
            </button>
          </form>
        )}

        <p className="auth-switch">
          <Link to="/login">
            <FiArrowLeft size={14} /> {t.auth.backToLoginLink}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
