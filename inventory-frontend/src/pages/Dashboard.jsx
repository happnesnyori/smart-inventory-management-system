import { useEffect, useState, useMemo, useCallback } from 'react';
import { Plus, Loader2, Eye, Edit, Trash2, Package, Tags, Boxes, ChevronDown, ChevronRight, ShoppingCart, Truck, DollarSign, AlertTriangle, Bug } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import '../styles/dashboard.css';

export default function Dashboard() {
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedCategories, setExpandedCategories] = useState({});
  const [debugInfo, setDebugInfo] = useState({ token: false, apiStatus: 'unknown' });

  // Debug: check token and API on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    setDebugInfo(prev => ({ ...prev, token: !!token }));
    
    if (token) {
      api.get('/products/categories/')
        .then(() => setDebugInfo(prev => ({ ...prev, apiStatus: 'ok' })))
        .catch(err => setDebugInfo(prev => ({ ...prev, apiStatus: err.response?.status || 'error' })));
    } else {
      setDebugInfo(prev => ({ ...prev, apiStatus: 'no-token' }));
    }
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [catRes, prodRes, statsRes] = await Promise.allSettled([
        api.get('/products/categories/'),
        api.get('/products/products/'),
        api.get('/dashboard/stats/'),
      ]);

      if (catRes.status === 'rejected') {
        const catError = catRes.reason;
        if (catError?.response?.status === 401) {
          setDebugInfo(prev => ({ ...prev, apiStatus: '401-unauthorized' }));
          return;
        }
        setCategories([]);
      } else {
        const categoriesData = catRes.value.data.results ?? catRes.value.data;
        setCategories(categoriesData);
      }

      if (prodRes.status === 'rejected') {
        const prodError = prodRes.reason;
        if (prodError?.response?.status === 401) {
          setDebugInfo(prev => ({ ...prev, apiStatus: '401-unauthorized' }));
          return;
        }
      } else {
        const productsData = prodRes.value.data.results ?? prodRes.value.data;

        if (catRes.status === 'fulfilled') {
          const categoriesData = catRes.value.data.results ?? catRes.value.data;
          const productsByCategory = {};
          productsData.forEach((p) => {
            if (!productsByCategory[p.category]) {
              productsByCategory[p.category] = [];
            }
            productsByCategory[p.category].push(p);
          });

          const mergedCategories = categoriesData.map((c) => ({
            ...c,
            products: productsByCategory[c.id] || [],
          }));

          setCategories(mergedCategories);

          const initialExpanded = {};
          mergedCategories.forEach((c) => {
            initialExpanded[c.id] = true;
          });
          setExpandedCategories(initialExpanded);
        }
      }

      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value.data);
      }

      setDebugInfo(prev => ({ ...prev, apiStatus: 'ok' }));
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
      setDebugInfo(prev => ({ ...prev, apiStatus: 'error' }));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const toggleCategory = useCallback((categoryId) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  }, []);

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete this category and all its products?')) return;
    try {
      await api.delete(`/products/categories/${id}/`);
      fetchData();
    } catch (err) {
      alert('Failed to delete category');
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/products/${productId}/`);
      fetchData();
    } catch (err) {
      alert('Failed to delete product');
    }
  };

  const totalProducts = useMemo(() => 
    categories.reduce((sum, c) => sum + (c.products?.length || 0), 0), 
    [categories]
  );

  const lowStockCount = useMemo(() =>
    categories.reduce((sum, c) => 
      sum + (c.products?.filter(p => p.quantity <= (p.reorder_level || 0)).length || 0), 0
    ), 
    [categories]
  );

  const totalStockValue = useMemo(() =>
    categories.reduce((sum, c) => 
      sum + (c.products?.reduce((s, p) => s + (p.quantity * parseFloat(p.selling_price)), 0) || 0), 0
    ), 
    [categories]
  );

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading-center">
          <Loader2 size={32} className="spin" />
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-container" style={{ textAlign: 'center', padding: 60 }}>
        <div className="alert alert-danger" style={{ maxWidth: 400, margin: '0 auto 20px' }}>
          {error}
        </div>
        <button className="btn" onClick={fetchData}>
          Retry
        </button>
      </div>
    );
  }

  const statsCards = [
    { title: 'Categories', value: stats.categories ?? categories.length, icon: Tags, color: '#c084fc', link: '/categories' },
    { title: 'Total Products', value: stats.products ?? totalProducts, icon: Package, color: '#818cf8', link: '/products' },
    { title: 'Low Stock Alerts', value: stats.low_stock ?? lowStockCount, icon: AlertTriangle, color: (stats.low_stock ?? lowStockCount) > 0 ? '#f59e0b' : '#22c55e', link: '/stock' },
    { title: 'Total Sales', value: stats.sales ?? 0, icon: ShoppingCart, color: '#fbbf24', link: '/sales' },
    { title: 'Total Purchases', value: stats.purchases ?? 0, icon: Truck, color: '#4ade80', link: '/purchases' },
    { title: 'Stock Value', value: `TZS ${totalStockValue.toLocaleString('en-TZ')}`, icon: DollarSign, color: '#818cf8', link: '/products' },
  ];

  return (
    <div className="dashboard-container">
      <div className="page-heading dashboard-heading">
        <div>
          <h1 className="page-title">Inventory Overview</h1>
          <p>Categories and their products at a glance</p>
        </div>
      </div>

      {(stats.low_stock ?? lowStockCount) > 0 && (
        <div className="alert-banner">
          <AlertTriangle size={18} />
          <span className="badge badge-warning" style={{ marginLeft: 8 }}>
            {(stats.low_stock ?? lowStockCount)} product(s) at or below reorder level
          </span>
        </div>
      )}

      <div className="stats-grid">
        {statsCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.title} to={card.link} className="stat-card" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="stat-info">
                <div className="stat-label">{card.title}</div>
                <div className="stat-value" style={{ color: card.color }}>{card.value}</div>
              </div>
              <div className="stat-icon" style={{ backgroundColor: `${card.color}20` }}>
                <Icon size={24} style={{ color: card.color }} />
              </div>
            </Link>
          );
        })}
      </div>

      <div style={{ marginTop: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 20 }}>Categories & Products</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <Link to="/categories/add" className="btn btn-secondary">
              <Plus size={16} style={{ marginRight: 6 }} /> Add Category
            </Link>
            <Link to="/products/add" className="btn">
              <Plus size={16} style={{ marginRight: 6 }} /> Add Product
            </Link>
          </div>
        </div>

        {categories.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 60 }}>
            <Tags size={48} style={{ color: 'var(--color-text-muted)', marginBottom: 16 }} />
            <h3 style={{ marginBottom: 8 }}>No categories yet</h3>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 20 }}>
              Create your first category to start organizing products
            </p>
            <Link to="/categories/add" className="btn">
              <Plus size={16} style={{ marginRight: 6 }} /> Create Category
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {categories.map((category) => {
              const isExpanded = expandedCategories[category.id] !== false;
              const products = category.products || [];
              const lowStockProducts = products.filter(p => p.quantity <= (p.reorder_level || 0)).length;

              return (
                <div key={category.id} className="card category-card">
                  <div 
                    className="category-header"
                    onClick={() => toggleCategory(category.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 16,
                      cursor: 'pointer',
                      padding: '16px 0',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <button
                        className="category-toggle"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          border: '1px solid var(--color-border)',
                          background: 'var(--color-surface)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          color: 'var(--color-text-muted)',
                        }}
                      >
                        {isExpanded ? (
                          <ChevronDown size={16} />
                        ) : (
                          <ChevronRight size={16} />
                        )}
                      </button>

                      {category.image && (
                        <img 
                          src={category.image} 
                          alt={category.name} 
                          style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 8 }}
                        />
                      )}

                      <div>
                        <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>
                          {category.name}
                        </h3>
                        {category.description && (
                          <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--color-text-muted)' }}>
                            {category.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Products</div>
                        <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-text)' }}>
                          {products.length}
                        </div>
                      </div>

                      {lowStockProducts > 0 && (
                        <span className="badge badge-warning" style={{ fontSize: 11 }}>
                          {lowStockProducts} low stock
                        </span>
                      )}

                      <div style={{ display: 'flex', gap: 8 }}>
                        <Link
                          to={`/categories/${category.id}`}
                          className="btn btn-sm btn-secondary"
                          onClick={(e) => e.stopPropagation()}
                          title="View Details"
                        >
                          <Eye size={14} />
                        </Link>
                        <Link
                          to={`/categories/${category.id}/edit`}
                          className="btn btn-sm btn-secondary"
                          onClick={(e) => e.stopPropagation()}
                          title="Edit Category"
                        >
                          <Edit size={14} />
                        </Link>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={(e) => { e.stopPropagation(); handleDeleteCategory(category.id); }}
                          title="Delete Category"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {isExpanded && products.length > 0 && (
                    <div className="category-products" style={{ 
                      borderTop: '1px solid var(--color-border)', 
                      marginTop: 8,
                      paddingTop: 16,
                    }}>
                      <div className="table-responsive">
                        <table className="table" style={{ marginBottom: 0 }}>
                          <thead>
                            <tr style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                              <th style={{ width: 50 }}>Image</th>
                              <th>Product</th>
                              <th>SKU</th>
                              <th>Price</th>
                              <th>Stock</th>
                              <th style={{ width: 80 }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {products.map((product) => (
                              <tr key={product.id} style={{ 
                                opacity: product.quantity <= (product.reorder_level || 0) ? 0.7 : 1,
                              }}>
                                <td>
                                  {product.image ? (
                                    <img 
                                      src={product.image} 
                                      alt={product.name} 
                                      style={{ width: 36, height: 36, objectFit: 'cover', borderRadius: 4 }}
                                    />
                                  ) : (
                                    <span style={{ 
                                      width: 36, 
                                      height: 36, 
                                      borderRadius: 4, 
                                      background: 'var(--color-surface-hover)',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      color: 'var(--color-text-muted)',
                                      fontSize: 10,
                                    }}>
                                      <Package size={14} />
                                    </span>
                                  )}
                                </td>
                                <td>
                                  <Link 
                                    to={`/products/${product.id}/edit`} 
                                    style={{ color: 'inherit', textDecoration: 'none', fontWeight: 500 }}
                                  >
                                    {product.name}
                                  </Link>
                                </td>
                                <td style={{ fontSize: 13, fontFamily: 'monospace' }}>{product.sku}</td>
                                <td style={{ fontWeight: 500 }}>{`TZS ${Number(product.selling_price).toLocaleString('en-TZ')}`}</td>
                                <td>
                                  <span className={`badge ${product.quantity <= (product.reorder_level || 0) ? 'badge-danger' : 'badge-success'}`}>
                                    {product.quantity}
                                  </span>
                                </td>
                                <td>
                                  <div style={{ display: 'flex', gap: 6 }}>
                                    <Link
                                      to={`/products/${product.id}/edit`}
                                      className="btn btn-sm btn-secondary"
                                      title="Edit"
                                      style={{ padding: '4px 8px' }}
                                    >
                                      <Edit size={12} />
                                    </Link>
                                    <button
                                      className="btn btn-sm btn-danger"
                                      onClick={() => handleDeleteProduct(product.id)}
                                      title="Delete"
                                      style={{ padding: '4px 8px' }}
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {products.length > 5 && (
                        <Link 
                          to={`/categories/${category.id}`}
                          className="btn btn-sm btn-secondary"
                          style={{ marginTop: 12, width: 'fit-content' }}
                        >
                          View all {products.length} products →
                        </Link>
                      )}
                    </div>
                  )}

                  {isExpanded && products.length === 0 && (
                    <div className="category-empty" style={{ 
                      borderTop: '1px solid var(--color-border)', 
                      marginTop: 8,
                      paddingTop: 16,
                      textAlign: 'center',
                      color: 'var(--color-text-muted)',
                    }}>
                      <p style={{ marginBottom: 12 }}>No products in this category yet</p>
                      <Link to="/products/add" className="btn btn-sm">
                        <Plus size={14} style={{ marginRight: 6 }} /> Add First Product
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Debug Panel */}
      <div style={{ 
        position: 'fixed', 
        bottom: 12, 
        right: 12, 
        zIndex: 9999,
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 8,
        padding: 12,
        fontSize: 12,
        fontFamily: 'monospace',
        maxWidth: 300,
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <strong>Debug</strong>
          <Bug size={14} style={{ color: 'var(--color-text-muted)' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div>Token: <span style={{ color: debugInfo.token ? '#22c55e' : '#ef4444' }}>{debugInfo.token ? '✓' : '✗'}</span></div>
          <div>API: <span style={{ 
            color: debugInfo.apiStatus === 'ok' ? '#22c55e' : 
                   debugInfo.apiStatus === '401-unauthorized' ? '#ef4444' : 
                   debugInfo.apiStatus === 'no-token' ? '#f59e0b' : '#6b7280'
          }}>{debugInfo.apiStatus}</span></div>
          <div>Categories: {categories.length}</div>
          <button 
            onClick={fetchData}
            className="btn btn-sm"
            style={{ marginTop: 8, padding: '4px 8px', fontSize: 11 }}
          >
            Refresh Data
          </button>
        </div>
      </div>
    </div>
  );
}