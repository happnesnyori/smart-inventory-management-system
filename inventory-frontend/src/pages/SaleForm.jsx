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
    items: [{ product: '', quantity: 1, unit_price: '', selling_unit: '' }],
  });

  // Format currency in Tanzanian Shillings
  const formatPrice = (price) => {
    return `TZS ${Number(price || 0).toLocaleString('en-TZ')}`;
  };

  // Find a product by id
  const findProduct = (productId) => {
    return products.find((p) => String(p.id) === String(productId));
  };

  // Get selling units for a product
  const getSellingUnits = (product) => {
    if (!product) return [];
    if (product.selling_method === 'MULTIPLE') {
      return Array.isArray(product.selling_units) ? product.selling_units : [];
    }
    return [
      {
        unit_name: product.unit || 'unit',
        price: product.selling_price || 0,
        to_base_factor: 1,
      },
    ];
  };

  // Get the selling unit info for a product and unit name
  const getSellingUnitInfo = (product, unitName) => {
    const units = getSellingUnits(product);
    return units.find((u) => u.unit_name === unitName) || units[0] || {};
  };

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
            selling_unit: item.selling_unit || '',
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
    setError('');
  };

  // Handle product selection - auto-set selling unit and price
  const handleProductChange = (index, productId) => {
    setFormData((prev) => {
      const newItems = [...prev.items];
      const product = findProduct(productId);
      const units = getSellingUnits(product);
      const defaultUnit = units[0] || {};
      newItems[index] = {
        ...newItems[index],
        product: productId,
        selling_unit: defaultUnit.unit_name || '',
        unit_price: defaultUnit.price || '',
      };
      return { ...prev, items: newItems };
    });
    setError('');
  };

  // Handle selling unit selection - auto-update price
  const handleSellingUnitChange = (index, unitName) => {
    setFormData((prev) => {
      const newItems = [...prev.items];
      const product = findProduct(newItems[index].product);
      const unitInfo = getSellingUnitInfo(product, unitName);
      newItems[index] = {
        ...newItems[index],
        selling_unit: unitName,
        unit_price: unitInfo.price || '',
      };
      return { ...prev, items: newItems };
    });
    setError('');
  };

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, { product: '', quantity: 1, unit_price: '', selling_unit: '' }],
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
        .map((item) => {
          const product = findProduct(item.product);
          const unitInfo = getSellingUnitInfo(product, item.selling_unit);
          const toBaseFactor = Number(unitInfo.to_base_factor) || 1;
          const quantityInBase = Number(item.quantity) * toBaseFactor;

          // Client-side stock check
          if (product && product.quantity < quantityInBase) {
            throw new Error(
              `Insufficient stock for "${product.name}". Available: ${product.quantity} ${product.base_unit || product.unit || 'units'}, requested: ${quantityInBase}.`
            );
          }

          return {
            product: Number(item.product),
            quantity: Number(item.quantity),
            unit_price: Number(item.unit_price),
            selling_unit: item.selling_unit,
          };
        });

      if (items.length === 0) {
        setError('Please add at least one item');
        setSaving(false);
        return;
      }

      if (isEditing) {
        await api.put(`/sales/${id}/`, { customer_name: formData.customer_name, items });
      } else {
        await api.post('/sales/', { customer_name: formData.customer_name, items });
      }
      navigate('/sales');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save sale');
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

              {formData.items.map((item, index) => {
                const product = findProduct(item.product);
                const units = product ? getSellingUnits(product) : [];
                const unitInfo = getSellingUnitInfo(product, item.selling_unit);
                const toBaseFactor = Number(unitInfo.to_base_factor) || 1;
                const isMultiple = product && product.selling_method === 'MULTIPLE';
                const deductionHint = product && item.quantity
                  ? `Deducts ${Number(item.quantity) * toBaseFactor} ${product.base_unit || product.unit || 'units'} from stock`
                  : '';

                return (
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
                        onChange={(e) => handleProductChange(index, e.target.value)}
                        required
                      >
                        <option value="">Select product</option>
                        {products.map((p) => {
                          const pUnits = getSellingUnits(p);
                          const unitLabel = pUnits.length > 0 ? pUnits[0].unit_name : (p.unit || 'unit');
                          const methodLabel = p.selling_method === 'MULTIPLE' ? ' (multiple units)' : '';
                          return (
                            <option key={p.id} value={p.id}>
                              {p.name}{methodLabel} - {unitLabel} ({formatPrice(p.selling_price || pUnits[0]?.price || 0)})
                            </option>
                          );
                        })}
                      </select>
                      {product && product.selling_method === 'MULTIPLE' && (
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                          Stock tracked in {product.base_unit}. Purchase unit: {product.purchase_unit} (1 {product.purchase_unit} = {product.purchase_to_base_factor} {product.base_unit})
                        </p>
                      )}
                    </div>
                    <div className="form-field" style={{ margin: 0 }}>
                      <label>{isMultiple ? 'Selling Unit *' : 'Unit'}</label>
                      {isMultiple ? (
                        <select
                          value={item.selling_unit}
                          onChange={(e) => handleSellingUnitChange(index, e.target.value)}
                          required
                        >
                          <option value="">Select selling unit</option>
                          {units.map((u) => (
                            <option key={u.unit_name} value={u.unit_name}>
                              {u.unit_name} - {formatPrice(u.price)} (1 {u.unit_name} = {u.to_base_factor} {product.base_unit || 'base unit'}{u.to_base_factor > 1 ? 's' : ''})
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={unitInfo.unit_name || ''}
                          readOnly
                        />
                      )}
                    </div>
                    <div className="form-field" style={{ margin: 0 }}>
                      <label>Quantity ({unitInfo.unit_name || ''}) *</label>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                        min="1"
                        required
                      />
                      {deductionHint && (
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                          {deductionHint}
                        </p>
                      )}
                    </div>
                    <div className="form-field" style={{ margin: 0 }}>
                      <label>Unit Price (TZS per {unitInfo.unit_name || ''}) *</label>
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
                );
              })}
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
