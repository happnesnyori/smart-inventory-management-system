import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, PlusCircle, MinusCircle } from 'lucide-react';
import api from '../services/api';

export default function SaleForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    customer_name: '',
    items: [{ product: '', quantity: 1, unit_price: '' }],
  });

  useEffect(() => {
    api
      .get('/products/products/')
      .then(({ data }) => setProducts(data.results ?? data))
      .catch(() => setProducts([]));
  }, []);

  useEffect(() => {
    if (!isEditing) return;

    api
      .get(`/sales/${id}/`)
      .then(({ data }) => {
        setFormData({
          customer_name: data.customer_name || '',
          items: data.items.map((item) => ({
            product: item.product,
            quantity: item.quantity,
            unit_price: item.unit_price,
          })),
        });
      })
      .catch(() => setError('Failed to load sale'))
      .finally(() => setLoading(false));
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleItemChange = (index, field, value) => {
    setFormData((prev) => {
      const newItems = [...prev.items];
      newItems[index] = { ...newItems[index], [field]: value };
      return { ...prev, items: newItems };
    });
  };

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, { product: '', quantity: 1, unit_price: '' }],
    }));
  };

  const removeItem = (index) => {
    if (formData.items.length <= 1) return;
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const items = formData.items
        .filter((item) => item.product && item.quantity && item.unit_price)
        .map((item) => ({
          product: Number(item.product),
          quantity: Number(item.quantity),
          unit_price: Number(item.unit_price),
        }));

      if (items.length === 0) {
        setError('Please add at least one item');
        return;
      }

      if (isEditing) {
        await api.put(`/sales/${id}/`, { customer_name: formData.customer_name, items });
      } else {
        await api.post('/sales/', { customer_name: formData.customer_name, items });
      }
      navigate('/sales');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save sale');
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

  return (
    <div className="page-container">
      <div className="page-header">
        <button className="btn btn-secondary btn-back" onClick={() => navigate('/sales')}>
          <ArrowLeft size={16} style={{ marginRight: 8 }} /> Back to Sales
        </button>
        <div>
          <h1 className="page-title">{isEditing ? 'Edit Sale' : 'New Sale'}</h1>
          <p className="page-subtitle">{isEditing ? 'Update sale details' : 'Create a new sale'}</p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <div className="form-field">
              <label>Customer Name</label>
              <input
                type="text"
                name="customer_name"
                value={formData.customer_name}
                onChange={handleChange}
                placeholder="Optional - leave blank for walk-in"
              />
            </div>
          </div>

          <div className="form-section">
            <h3>Sale Items</h3>
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h4 style={{ margin: 0 }}>Items</h4>
                <button type="button" className="btn btn-sm btn-secondary" onClick={addItem}>
                  <PlusCircle size={16} style={{ marginRight: 4 }} /> Add Item
                </button>
              </div>

              {formData.items.map((item, index) => (
                <div
                  key={index}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '2fr 1fr 1fr auto',
                    gap: 12,
                    alignItems: 'end',
                    padding: 12,
                    background: 'var(--bg-secondary)',
                    borderRadius: 8,
                    marginBottom: 12,
                  }}
                >
                  <div className="form-field" style={{ margin: 0 }}>
                    <label>Product *</label>
                    <select
                      value={item.product}
                      onChange={(e) => handleItemChange(index, 'product', e.target.value)}
                      required
                    >
                      <option value="">Select product</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (${p.selling_price})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field" style={{ margin: 0 }}>
                    <label>Quantity *</label>
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                      min="1"
                      required
                    />
                  </div>
                  <div className="form-field" style={{ margin: 0 }}>
                    <label>Unit Price *</label>
                    <input
                      type="number"
                      value={item.unit_price}
                      onChange={(e) => handleItemChange(index, 'unit_price', e.target.value)}
                      step="0.01"
                      min="0"
                      required
                    />
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => removeItem(index)}
                    disabled={formData.items.length <= 1}
                    title="Remove"
                  >
                    <MinusCircle size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/sales')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 size={16} className="spin" style={{ marginRight: 8 }} />
                  Saving...
                </>
              ) : (
                isEditing ? 'Update Sale' : 'Create Sale'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}