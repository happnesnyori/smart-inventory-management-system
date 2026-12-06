import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import api from '../services/api';

export default function StockAdjustmentForm() {
  const navigate = useNavigate();
  const { id, type } = useParams();
  const isEditing = Boolean(id);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    product: '',
    movement_type: type || 'IN',
    quantity: 1,
    reference: '',
    notes: '',
  });

  useEffect(() => {
    api
      .get('/products/products/')
      .then(({ data }) => setProducts(data.results ?? data))
      .catch(() => setProducts([]));
  }, []);

  const handleChange = (e) => {
    const { name, value, type: inputType } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: inputType === 'number' ? (value === '' ? 0 : Number(value)) : value,
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      await api.post('/stock-movements/', formData);
      navigate('/stock');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record stock movement');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-center">
          <Loader2 size={32} className="spin" />
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  const typeLabels = {
    IN: 'Stock In (Increase)',
    OUT: 'Stock Out (Decrease)',
    ADJUSTMENT: 'Adjustment (Set/Correct)',
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <button className="btn btn-secondary btn-back" onClick={() => navigate('/stock')}>
          <ArrowLeft size={16} style={{ marginRight: 8 }} /> Back to Stock
        </button>
        <div>
          <h1 className="page-title">Stock Adjustment</h1>
          <p className="page-subtitle">Record a stock movement</p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <div className="form-field">
              <label>Product *</label>
              <select
                name="product"
                value={formData.product}
                onChange={handleChange}
                required
              >
                <option value="">Select product</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku}) - Current: {p.quantity}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-section">
            <h3>Movement Details</h3>
            <div className="form-grid">
              <div className="form-field">
                <label>Movement Type *</label>
                <select
                  name="movement_type"
                  value={formData.movement_type}
                  onChange={handleChange}
                  required
                >
                  <option value="IN">Stock In (Increase)</option>
                  <option value="OUT">Stock Out (Decrease)</option>
                  <option value="ADJUSTMENT">Adjustment (Set/Correct)</option>
                </select>
              </div>
              <div className="form-field">
                <label>Quantity *</label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <div className="form-grid">
              <div className="form-field">
                <label>Reference</label>
                <input
                  type="text"
                  name="reference"
                  value={formData.reference}
                  onChange={handleChange}
                  placeholder="e.g., PO-123, SO-456, ADJ-001"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <div className="form-field full-width">
              <label>Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                placeholder="Optional notes"
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/stock')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 size={16} className="spin" style={{ marginRight: 8 }} />
                  Recording...
                </>
              ) : (
                'Record Movement'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}