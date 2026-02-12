import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiShield, FiLock, FiSave } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/endpoints';
import { resetPassword } from '../firebase/authService';
import { useLanguage } from '../i18n';
import './Profile.css';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const { t } = useLanguage();
  const [passwords, setPasswords] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  });
  const [changingPassword, setChangingPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [sendingReset, setSendingReset] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.new_password !== passwords.new_password_confirmation) {
      toast.error(t.profile.passwordMismatch);
      return;
    }

    setChangingPassword(true);
    try {
      await userService.changePassword(passwords);
      toast.success(t.profile.passwordChanged);
      setPasswords({
        current_password: '',
        new_password: '',
        new_password_confirmation: '',
      });
    } catch (err) {
      toast.error(err.message || t.profile.passwordChangeFailed);
    } finally {
      setChangingPassword(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!resetEmail) {
      setResetEmail(user?.email || '');
      return;
    }
    setSendingReset(true);
    try {
      await resetPassword(resetEmail);
      toast.success(t.profile.resetLinkSent);
    } catch (err) {
      toast.error(err.message || t.profile.resetLinkFailed);
    } finally {
      setSendingReset(false);
    }
  };

  return (
    <div className="profile-page container">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="section-header">
          <h1>{t.profile.title}</h1>
          <p>{t.profile.subtitle}</p>
        </div>

        <div className="profile-grid">
          {/* User Information */}
          <div className="profile-section glass-card">
            <h2 className="profile-section-title">
              <FiUser size={18} />
              {t.profile.userInfo}
            </h2>

            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">
                  <FiUser size={14} /> {t.profile.username}
                </span>
                <span className="info-value">{user?.username}</span>
              </div>
              <div className="info-item">
                <span className="info-label">
                  <FiMail size={14} /> {t.profile.email}
                </span>
                <span className="info-value">{user?.email}</span>
              </div>
              <div className="info-item">
                <span className="info-label">
                  <FiShield size={14} /> {t.profile.role}
                </span>
                <span className="info-value">
                  <span className={`badge ${user?.role === 'admin' ? 'badge-info' : 'badge-neutral'}`}>
                    {user?.role?.toUpperCase()}
                  </span>
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">💰 {t.profile.creditBalance}</span>
                <span className="info-value info-balance">
                  ฿{Number(user?.credit_balance || 0).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Change Password */}
          <div className="profile-section glass-card">
            <h2 className="profile-section-title">
              <FiLock size={18} />
              {t.profile.changePassword}
            </h2>

            <form className="password-form" onSubmit={handlePasswordChange}>
              <div className="input-group">
                <label>{t.profile.currentPassword}</label>
                <input
                  type="password"
                  className="input"
                  placeholder={t.profile.enterCurrentPassword}
                  value={passwords.current_password}
                  onChange={(e) =>
                    setPasswords({ ...passwords, current_password: e.target.value })
                  }
                  required
                />
              </div>
              <div className="input-group">
                <label>{t.profile.newPassword}</label>
                <input
                  type="password"
                  className="input"
                  placeholder={t.profile.enterNewPassword}
                  value={passwords.new_password}
                  onChange={(e) =>
                    setPasswords({ ...passwords, new_password: e.target.value })
                  }
                  required
                  minLength={8}
                />
              </div>
              <div className="input-group">
                <label>{t.profile.confirmNewPassword}</label>
                <input
                  type="password"
                  className="input"
                  placeholder={t.profile.confirmNewPasswordPlaceholder}
                  value={passwords.new_password_confirmation}
                  onChange={(e) =>
                    setPasswords({
                      ...passwords,
                      new_password_confirmation: e.target.value,
                    })
                  }
                  required
                  minLength={8}
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={changingPassword}
              >
                <FiSave size={16} />
                {changingPassword ? t.profile.saving : t.profile.updatePassword}
              </button>
            </form>
          </div>

          {/* Forgot Password */}
          <div className="profile-section glass-card">
            <h2 className="profile-section-title">
              <FiMail size={18} />
              {t.profile.forgotPassword}
            </h2>
            <p className="forgot-desc">
              {t.profile.forgotDesc}
            </p>
            <div className="input-group">
              <input
                type="email"
                className="input"
                placeholder={t.profile.enterEmail}
                value={resetEmail || user?.email || ''}
                onChange={(e) => setResetEmail(e.target.value)}
              />
            </div>
            <button
              className="btn btn-secondary"
              onClick={handleForgotPassword}
              disabled={sendingReset}
              style={{ marginTop: '12px' }}
            >
              {sendingReset ? t.profile.sending : t.profile.sendResetLink}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
