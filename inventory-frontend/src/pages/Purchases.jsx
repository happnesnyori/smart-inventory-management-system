import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Loader2, Eye, Trash2 } from 'lucide-react';
import api from '../services/api';

export default function Purchases() {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPurchases = () => {
    api
      .get('/purchases/')
      .then(({ data }) => setPurchases(data.results ?? data))
      .catch(() => setPurchases([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPurchases();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this purchase?')) return;
    try {
      await api.delete(`/purchases/${id}/`);
      fetchPurchases();
    } catch (err) {
      alert('Failed to delete purchase');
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
          Purchases
        </h1>
        <Link to="/purchases/add" className="btn">
          <Plus size={16} style={{ marginRight: 6 }} /> New Purchase
        </Link>
      </div>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Supplier</th>
              <th>Date</th>
              <th>Amount</th>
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
            ) : purchases.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: 40 }}>
                  <div style={{ color: 'var(--text-muted)' }}>
                    <p>No purchases found</p>
                    <Link to="/purchases/add" className="btn" style={{ marginTop: 12 }}>
                      <Plus size={16} style={{ marginRight: 6 }} /> Create Your First Purchase
                    </Link>
                  </div>
                </td>
              </tr>
            ) : (
              purchases.map((p) => (
                <tr key={p.id}>
                  <td>
                    <Link to={`/purchases/${p.id}/edit`} style={{ color: 'inherit', textDecoration: 'none' }}>
                      {p.reference_number}
                    </Link>
                  </td>
                  <td>{p.supplier_name || '—'}</td>
                  <td>{new Date(p.purchase_date).toLocaleDateString()}</td>
                  <td>{`TZS ${Number(p.total_amount).toLocaleString('en-TZ')}`}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link
                        to={`/purchases/${p.id}/edit`}
                        className="btn btn-sm btn-secondary"
                        title="View/Edit"
                      >
                        <Eye size={14} />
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