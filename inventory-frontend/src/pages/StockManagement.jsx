import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Loader2, ArrowUp, ArrowDown, Minus } from 'lucide-react';
import api from '../services/api';

export default function StockManagement() {
  const [stock, setStock] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStock = () => {
    api
      .get('/products/products/')
      .then(({ data }) => setStock(data.results ?? data))
      .catch(() => setStock([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStock();
  }, []);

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
          Stock Management
        </h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/stock/adjust?type=IN" className="btn btn-secondary">
            <ArrowUp size={16} style={{ marginRight: 6 }} /> Stock In
          </Link>
          <Link to="/stock/adjust?type=OUT" className="btn btn-secondary">
            <ArrowDown size={16} style={{ marginRight: 6 }} /> Stock Out
          </Link>
          <Link to="/stock/adjust?type=ADJUSTMENT" className="btn">
            <Minus size={16} style={{ marginRight: 6 }} /> Adjust
          </Link>
        </div>
      </div>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Available</th>
              <th>Reorder Level</th>
              <th>Status</th>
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
            ) : stock.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: 40 }}>
                  <div style={{ color: 'var(--text-muted)' }}>
                    <p>No stock records</p>
                  </div>
                </td>
              </tr>
            ) : (
              stock.map((s) => {
                const low = s.quantity <= (s.reorder_level || 0);
                return (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{s.sku}</td>
                    <td>
                      {s.selling_method === 'MULTIPLE'
                        ? `${s.quantity} ${s.base_unit || 'units'} (${Math.floor(s.quantity / (s.purchase_to_base_factor || 1))} ${s.purchase_unit || 'units'})`
                        : `${s.quantity} ${s.unit || ''}`}
                    </td>
                    <td>{s.reorder_level ?? '—'}</td>
                    <td>
                      <span className={`badge ${low ? 'badge-danger' : 'badge-success'}`}>
                        {low ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}