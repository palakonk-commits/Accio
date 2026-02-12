import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSearch } from 'react-icons/fi';
import { productService } from '../services/endpoints';
import { useLanguage } from '../i18n';
import './Products.css';

export default function Products() {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const activeCategory = searchParams.get('category') || '';

  // Load categories
  useEffect(() => {
    productService.getCategories().then((res) => {
      setCategories(res);
    });
  }, []);

  // Load products
  useEffect(() => {
    setLoading(true);
    const params = {};
    if (activeCategory) params.category = activeCategory;
    if (search) params.search = search;

    productService
      .getProducts(params)
      .then((res) => setProducts(res || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [activeCategory, search]);

  // Build a category map for displaying category name on cards
  const categoryMap = {};
  categories.forEach((c) => { categoryMap[c.id] = c; });

  const handleCategoryClick = (slug) => {
    const params = new URLSearchParams(searchParams);
    if (slug === activeCategory) {
      params.delete('category');
    } else {
      params.set('category', slug);
    }
    setSearchParams(params);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (search) {
      params.set('search', search);
    } else {
      params.delete('search');
    }
    setSearchParams(params);
  };

  return (
    <div className="products-page container">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="section-header">
          <h1>{t.products.title}</h1>
          <p>{t.products.subtitle}</p>
        </div>

        {/* Search */}
        <form className="search-bar glass-card" onSubmit={handleSearch}>
          <FiSearch size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder={t.products.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>

        {/* Category filters */}
        <div className="category-filters">
          <button
            className={`category-chip ${!activeCategory ? 'active' : ''}`}
            onClick={() => handleCategoryClick('')}
          >
            {t.common.all}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`category-chip ${activeCategory === cat.slug ? 'active' : ''}`}
              onClick={() => handleCategoryClick(cat.slug)}
            >
              {cat.icon} {cat.name}
            </button>
          ))}
        </div>

        {/* Product grid */}
        {loading ? (
          <div className="page-loader">
            <div className="spinner" />
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <p>{t.products.noProducts}</p>
          </div>
        ) : (
          <div className="products-grid">
            {products.map((product, i) => (
              <motion.div
                key={product.id}
                className="product-card glass-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <div className="product-image-wrap">
                  {product.image ? (
                    <img src={product.image} alt={product.name} className="product-image" />
                  ) : (
                    <div className="product-image-placeholder">
                      <span>📦</span>
                    </div>
                  )}
                  {product.is_preorder && (
                    <span className="preorder-badge">{t.products.preOrder}</span>
                  )}
                </div>
                <div className="product-info">
                  <span className="product-category">
                    {categoryMap[product.category_id]?.icon} {categoryMap[product.category_id]?.name || ''}
                  </span>
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-desc">{product.description}</p>
                  <div className="product-footer">
                    <span className="product-price">฿{Number(product.price).toFixed(2)}</span>
                    <Link to={`/products/${product.slug}`} className="btn btn-primary btn-sm">
                      {t.common.view}
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
