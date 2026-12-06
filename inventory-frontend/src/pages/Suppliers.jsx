import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Loader2 } from 'lucide-react';
import api from '../services/api';

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSuppliers = () => {
    api
      .get('/suppliers/suppliers/')
      .then(({ data }) => setSuppliers(data.results ?? data))
      .catch(() => setSuppliers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this supplier?')) return;
    try {
      await api.delete(`/suppliers/suppliers/${id}/`);
      fetchSuppliers();
    } catch (err) {
      alert('Failed to delete supplier');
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
          Suppliers
        </h1>
        <Link to="/suppliers/add" className="btn">
          <Plus size={16} style={{ marginRight: 6 }} /> Add Supplier
        </Link>
      </div>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Contact Person</th>
              <th>Email</th>
              <th>Phone</th>
              <th style={{ width: 100 }}>Actions</th>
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
            ) : suppliers.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: 40 }}>
                  <div style={{ color: 'var(--text-muted)' }}>
                    <p>No suppliers found</p>
                    <Link to="/suppliers/add" className="btn" style={{ marginTop: 12 }}>
                      <Plus size={16} style={{ marginRight: 6 }} /> Add Your First Supplier
                    </Link>
                  </div>
                </td>
              </tr>
            ) : (
              suppliers.map((s) => (
                <tr key={s.id}>
                  <td>
                    <Link to={`/suppliers/${s.id}/edit`} style={{ color: 'inherit', textDecoration: 'none' }}>
                      {s.name}
                    </Link>
                  </td>
                  <td>{s.contact_person || '—'}</td>
                  <td>{s.email || '—'}</td>
                  <td>{s.phone || '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link
                        to={`/suppliers/${s.id}/edit`}
                        className="btn btn-sm btn-secondary"
                        title="Edit"
                      >
                        <Edit size={14} />
                      </Link>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(s.id)}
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