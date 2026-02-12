import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMinus, FiPlus, FiShoppingCart } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { productService, orderService } from '../services/endpoints';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n';
import './ProductDetail.css';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, refreshUser } = useAuth();
  const { t } = useLanguage();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    productService
      .getProduct(slug)
      .then((res) => {
        if (!res) navigate('/products');
        else setProduct(res);
      })
      .catch(() => navigate('/products'))
      .finally(() => setLoading(false));
  }, [slug, navigate]);

  const totalPrice = product ? product.price * quantity : 0;

  const handleQuantity = (delta) => {
    setQuantity((prev) => {
      const next = prev + delta;
      if (next < 1) return 1;
      if (next > Math.min(product.stock, 10)) return Math.min(product.stock, 10);
      return next;
    });
  };

  const handlePurchase = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setPurchasing(true);
    try {
      await orderService.placeOrder(product.id, quantity);
      toast.success(t.productDetail.purchaseSuccess);
      refreshUser();
      navigate('/purchase-history');
    } catch (err) {
      toast.error(err.message || t.productDetail.purchaseFailed);
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="product-detail container">
      <motion.div
        className="detail-grid"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* Image */}
        <div className="detail-image-wrap glass-card">
          {product.image ? (
            <img src={product.image} alt={product.name} className="detail-image" />
          ) : (
            <div className="detail-image-placeholder">📦</div>
          )}
        </div>

        {/* Info */}
        <div className="detail-info">
          <span className="detail-category">{product.category?.name}</span>
          <h1 className="detail-name">{product.name}</h1>
          <p className="detail-description">
            {product.detailed_description || product.description}
          </p>

          {/* Stock */}
          <div className="detail-stock">
            {product.is_preorder ? (
              <span className="badge badge-warning">{t.products.preOrder}</span>
            ) : product.stock > 0 ? (
              <span className="badge badge-success">{product.stock} {t.productDetail.inStock}</span>
            ) : (
              <span className="badge badge-danger">{t.productDetail.outOfStock}</span>
            )}
          </div>

          {/* Price & Quantity */}
          <div className="detail-purchase glass-card">
            <div className="price-row">
              <span className="detail-price">฿{Number(product.price).toFixed(2)}</span>
              <span className="price-per">{t.productDetail.perUnit}</span>
            </div>

            <div className="quantity-row">
              <span className="quantity-label">{t.productDetail.quantity}</span>
              <div className="quantity-control">
                <button
                  className="qty-btn"
                  onClick={() => handleQuantity(-1)}
                  disabled={quantity <= 1}
                >
                  <FiMinus />
                </button>
                <span className="qty-value">{quantity}</span>
                <button
                  className="qty-btn"
                  onClick={() => handleQuantity(1)}
                  disabled={quantity >= Math.min(product.stock, 10)}
                >
                  <FiPlus />
                </button>
              </div>
            </div>

            <div className="total-row">
              <span>{t.productDetail.total}</span>
              <span className="total-price">฿{totalPrice.toFixed(2)}</span>
            </div>

            <button
              className="btn btn-primary btn-lg purchase-btn"
              onClick={handlePurchase}
              disabled={purchasing || (!product.is_preorder && product.stock < 1)}
            >
              <FiShoppingCart />
              {purchasing ? t.common.processing : t.productDetail.purchaseNow}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
