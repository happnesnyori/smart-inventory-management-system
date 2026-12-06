import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Loader2, Image as ImageIcon } from 'lucide-react';
import api from '../services/api';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = () => {
    api
      .get('/products/products/')
      .then(({ data }) => setProducts(data.results ?? data))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/products/products/${id}/`);
      fetchProducts();
    } catch (err) {
      alert('Failed to delete product');
    }
  };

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
                  <td>${p.selling_price}</td>
                  <td>{p.quantity}</td>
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