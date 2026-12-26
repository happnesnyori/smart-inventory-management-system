import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Loader2, Filter, X } from 'lucide-react';
import api from '../services/api';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('');

  const fetchProducts = () => {
    const url = categoryFilter
      ? `/products/products/?category=${categoryFilter}`
      : '/products/products/';
    api
      .get(url)
      .then(({ data }) => setProducts(data.results ?? data))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  };

  const fetchCategories = () => {
    api
      .get('/products/categories/')
      .then(({ data }) => setCategories(data.results ?? data))
      .catch(() => setCategories([]));
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [categoryFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/products/products/${id}/`);
      fetchProducts();
    } catch (err) {
      alert('Failed to delete product');
    }
  };

  const clearFilter = () => setCategoryFilter('');

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
        }}
      >
        <h1 className="page-title" style={{ margin: 0 }}>
          Products
        </h1>
        <Link to="/products/add" className="btn">
          <Plus size={16} style={{ marginRight: 6 }} /> Add Product
        </Link>
      </div>

      <div className="card" style={{ marginBottom: 20, padding: 16 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 500 }}>
            <Filter size={16} /> Filter by Category:
          </label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{
              padding: '8px 12px',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius)',
              backgroundColor: 'var(--color-bg)',
              color: 'var(--color-text)',
              minWidth: 200,
            }}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {categoryFilter && (
            <button
              className="btn btn-sm btn-secondary"
              onClick={clearFilter}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
            >
              <X size={14} /> Clear
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: 60 }}>Image</th>
              <th>Name</th>
              <th>SKU</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th style={{ width: 100 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7">
                  <div className="loading-center">
                    <Loader2 size={24} className="spin" />
                  </div>
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: 40 }}>
                  <div style={{ color: 'var(--text-muted)' }}>
                    <p>No products found</p>
                    <Link to="/products/add" className="btn" style={{ marginTop: 12 }}>
                      <Plus size={16} style={{ marginRight: 6 }} /> Add Your First Product
                    </Link>
                  </div>
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id}>
                  <td>
                    {p.image ? (
                      <img src={p.image} alt={p.name} style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4 }} />
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>No image</span>
                    )}
                  </td>
                  <td>
                    <Link to={`/products/${p.id}/edit`} style={{ color: 'inherit', textDecoration: 'none' }}>
                      {p.name}
                    </Link>
                  </td>
                  <td>{p.sku}</td>
                  <td>{p.category_name || '—'}</td>
                  <td>{`TZS ${Number(p.selling_price).toLocaleString('en-TZ')}`}</td>
                  <td>
                    {p.selling_method === 'MULTIPLE'
                      ? `${p.quantity} ${p.base_unit || 'units'} (${Math.floor(p.quantity / (p.purchase_to_base_factor || 1))} ${p.purchase_unit || 'units'})`
                      : `${p.quantity} ${p.unit || ''}`}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link
                        to={`/products/${p.id}/edit`}
                        className="btn btn-sm btn-secondary"
                        title="Edit"
                      >
                        <Edit size={14} />
                      </Link>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(p.id)}
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}