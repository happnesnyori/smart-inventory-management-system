import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, PlusCircle, MinusCircle } from 'lucide-react';
import api from '../services/api';

export default function PurchaseForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    supplier: '',
    reference_number: '',
    items: [{ product: '', quantity: 1, unit_cost: '' }],
  });

  useEffect(() => {
    api
      .get('/products/products/')
      .then(({ data }) => setProducts(data.results ?? data))
      .catch(() => setProducts([]));
  }, []);

  useEffect(() => {
    api
      .get('/suppliers/suppliers/')
      .then(({ data }) => setSuppliers(data.results ?? data))
      .catch(() => setSuppliers([]));
  }, []);

  useEffect(() => {
    if (!isEditing) return;

    api
      .get(`/purchases/${id}/`)
      .then(({ data }) => {
        setFormData({
          supplier: data.supplier,
          reference_number: data.reference_number,
          items: data.items.map((item) => ({
            product: item.product,
            quantity: item.quantity,
            unit_cost: item.unit_cost,
          })),
        });
      })
      .catch(() => setError('Failed to load purchase'))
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
      items: [...prev.items, { product: '', quantity: 1, unit_cost: '' }],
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
        .filter((item) => item.product && item.quantity && item.unit_cost)
        .map((item) => ({
          product: Number(item.product),
          quantity: Number(item.quantity),
          unit_cost: Number(item.unit_cost),
        }));

      if (items.length === 0) {
        setError('Please add at least one item');
        return;
      }

      if (isEditing) {
        await api.put(`/purchases/${id}/`, { supplier: Number(formData.supplier), reference_number: formData.reference_number, items });
      } else {
        await api.post('/purchases/', { supplier: Number(formData.supplier), reference_number: formData.reference_number, items });
      }
      navigate('/purchases');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save purchase');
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
        <button className="btn btn-secondary btn-back" onClick={() => navigate('/purchases')}>
          <ArrowLeft size={16} style={{ marginRight: 8 }} /> Back to Purchases
        </button>
        <div>
          <h1 className="page-title">{isEditing ? 'Edit Purchase' : 'New Purchase'}</h1>
          <p className="page-subtitle">{isEditing ? 'Update purchase details' : 'Create a new purchase'}</p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <h3>Purchase Details</h3>
            <div className="form-grid">
              <div className="form-field">
                <label>Supplier *</label>
                <select
                  name="supplier"
                  value={formData.supplier}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select supplier</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label>Reference Number *</label>
                <input
                  type="text"
                  name="reference_number"
                  value={formData.reference_number}
                  onChange={handleChange}
                  required
                  placeholder="e.g., PO-2024-001"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Purchase Items</h3>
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
                          {p.name} (${p.purchase_price})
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
                    <label>Unit Cost *</label>
                    <input
                      type="number"
                      value={item.unit_cost}
                      onChange={(e) => handleItemChange(index, 'unit_cost', e.target.value)}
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
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/purchases')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 size={16} className="spin" style={{ marginRight: 8 }} />
                  Saving...
                </>
              ) : (
                isEditing ? 'Update Purchase' : 'Create Purchase'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}