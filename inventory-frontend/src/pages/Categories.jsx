import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Loader2, Eye } from 'lucide-react';
import api from '../services/api';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = () => {
    api
      .get('/products/categories/')
      .then(({ data }) => setCategories(data.results ?? data))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      await api.delete(`/products/categories/${id}/`);
      fetchCategories();
    } catch (err) {
      alert('Failed to delete category');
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
          Categories
        </h1>
        <Link to="/categories/add" className="btn">
          <Plus size={16} style={{ marginRight: 6 }} /> Add Category
        </Link>
      </div>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: 60 }}>Image</th>
              <th>Name</th>
              <th>Description</th>
              <th>Products</th>
              <th style={{ width: 120 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5">
                  <div className="loading-center">
                    <Loader2 size={24} className="spin" />
                  </div>
                </td>
              </tr>
            ) : categories.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: 40 }}>
                  <div style={{ color: 'var(--text-muted)' }}>
                    <p>No categories found</p>
                    <Link to="/categories/add" className="btn" style={{ marginTop: 12 }}>
                      <Plus size={16} style={{ marginRight: 6 }} /> Add Your First Category
                    </Link>
                  </div>
                </td>
              </tr>
            ) : (
              categories.map((c) => (
                <tr key={c.id}>
                  <td>
                    {c.image ? (
                      <img src={c.image} alt={c.name} style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4 }} />
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>No image</span>
                    )}
                  </td>
                  <td>
                    <Link to={`/categories/${c.id}`} style={{ color: 'inherit', textDecoration: 'none', fontWeight: 500 }}>
                      {c.name}
                    </Link>
                  </td>
                  <td>{c.description || '—'}</td>
                  <td>
                    <span className="badge badge-success">{c.product_count ?? 0} products</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link
                        to={`/categories/${c.id}`}
                        className="btn btn-sm btn-secondary"
                        title="View Products"
                      >
                        <Eye size={14} />
                      </Link>
                      <Link
                        to={`/categories/${c.id}/edit`}
                        className="btn btn-sm btn-secondary"
                        title="Edit"
                      >
                        <Edit size={14} />
                      </Link>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(c.id)}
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