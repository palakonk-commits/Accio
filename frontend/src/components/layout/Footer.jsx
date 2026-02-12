import { Link } from 'react-router-dom';
import { FiMail, FiMessageCircle } from 'react-icons/fi';
import { useLanguage } from '../../i18n';
import './Footer.css';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="footer">
      <div className="footer-inner container">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <img src="/accio-icon.svg" alt="Accio" className="logo-icon-img" />
            <span className="logo-text">Accio</span>
          </Link>
          <p className="footer-desc">
            {t.footer.description}
          </p>
        </div>

        <div className="footer-links">
          <h4>{t.footer.quickLinks}</h4>
          <Link to="/">{t.nav.home}</Link>
          <Link to="/products">{t.nav.products}</Link>
          <Link to="/topup">{t.nav.topup}</Link>
        </div>

        <div className="footer-links">
          <h4>{t.footer.account}</h4>
          <Link to="/profile">{t.nav.profile}</Link>
          <Link to="/purchase-history">{t.footer.orders}</Link>
          <Link to="/topup-history">{t.nav.topupHistory}</Link>
        </div>

        <div className="footer-contact">
          <h4>{t.footer.contactUs}</h4>
          <a href="mailto:support@accio.store" className="contact-link">
            <FiMail size={14} />
            support@accio.store
          </a>
          <a href="#" className="contact-link">
            <FiMessageCircle size={14} />
            {t.footer.discordServer}
          </a>
        </div>
      </div>

      <div className="footer-bottom container">
        <p>{t.footer.copyright}</p>
      </div>
    </footer>
  );
}
