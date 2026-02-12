import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiLock } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n';
import './Auth.css';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { t } = useLanguage();
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.password_confirmation) {
      toast.error(t.auth.passwordMismatch);
      return;
    }

    setLoading(true);
    try {
      await register(form);
      toast.success(t.auth.registerSuccess);
      navigate('/');
    } catch (err) {
      toast.error(err.message || t.auth.registerFailed);
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field) => (e) => setForm({ ...form, [field]: e.target.value });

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
          <h1>{t.auth.createAccount}</h1>
          <p>{t.auth.joinAccio}</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label>
              <FiUser size={14} /> {t.auth.username}
            </label>
            <input
              type="text"
              className="input"
              placeholder={t.auth.usernamePlaceholder}
              value={form.username}
              onChange={updateField('username')}
              required
              minLength={3}
            />
          </div>

          <div className="input-group">
            <label>
              <FiMail size={14} /> {t.auth.email}
            </label>
            <input
              type="email"
              className="input"
              placeholder={t.auth.emailPlaceholder}
              value={form.email}
              onChange={updateField('email')}
              required
            />
          </div>

          <div className="input-group">
            <label>
              <FiLock size={14} /> {t.auth.password}
            </label>
            <input
              type="password"
              className="input"
              placeholder={t.auth.minChars}
              value={form.password}
              onChange={updateField('password')}
              required
              minLength={8}
            />
          </div>

          <div className="input-group">
            <label>
              <FiLock size={14} /> {t.auth.confirmPassword}
            </label>
            <input
              type="password"
              className="input"
              placeholder={t.auth.confirmPasswordPlaceholder}
              value={form.password_confirmation}
              onChange={updateField('password_confirmation')}
              required
              minLength={8}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading}>
            {loading ? t.auth.creatingAccount : t.auth.createAccount}
          </button>
        </form>

        <p className="auth-switch">
          {t.auth.hasAccount} <Link to="/login">{t.auth.signInLink}</Link>
        </p>
      </motion.div>
    </div>
  );
}
