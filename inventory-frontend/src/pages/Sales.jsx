import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Loader2, Eye, Trash2 } from 'lucide-react';
import api from '../services/api';

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSales = () => {
    api
      .get('/sales/')
      .then(({ data }) => setSales(data.results ?? data))
      .catch(() => setSales([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSales();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this sale?')) return;
    try {
      await api.delete(`/sales/${id}/`);
      fetchSales();
    } catch (err) {
      alert('Failed to delete sale');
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
          Sales
        </h1>
        <Link to="/sales/add" className="btn">
          <Plus size={16} style={{ marginRight: 6 }} /> New Sale
        </Link>
      </div>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Customer</th>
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
            ) : sales.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: 40 }}>
                  <div style={{ color: 'var(--text-muted)' }}>
                    <p>No sales found</p>
                    <Link to="/sales/add" className="btn" style={{ marginTop: 12 }}>
                      <Plus size={16} style={{ marginRight: 6 }} /> Create Your First Sale
                    </Link>
                  </div>
                </td>
              </tr>
            ) : (
              sales.map((s) => (
                <tr key={s.id}>
                  <td>
                    <Link to={`/sales/${s.id}/edit`} style={{ color: 'inherit', textDecoration: 'none' }}>
                      {s.reference_number}
                    </Link>
                  </td>
                  <td>{s.customer_name || 'Walk-in'}</td>
                  <td>{new Date(s.sale_date).toLocaleDateString()}</td>
                  <td>{`TZS ${Number(s.total_amount).toLocaleString('en-TZ')}`}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link
                        to={`/sales/${s.id}/edit`}
                        className="btn btn-sm btn-secondary"
                        title="View/Edit"
                      >
                        <Eye size={14} />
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