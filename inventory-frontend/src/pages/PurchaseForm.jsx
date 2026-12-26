import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Loader2,
  PlusCircle,
  MinusCircle
} from 'lucide-react';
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
    items: [
      { product: '', quantity: 1, unit_cost: '', purchase_unit: '' }
    ],
  });

  // Format currency in Tanzanian Shillings
  const formatPrice = (price) => {
    return `TZS ${Number(price || 0).toLocaleString('en-TZ')}`;
  };

  // Find a product by id
  const findProduct = (productId) => {
    return products.find((p) => String(p.id) === String(productId));
  };

  // Get the purchase unit and conversion info for a product
  const getPurchaseUnitInfo = (product) => {
    if (!product) return { unit: '', factor: 1, baseUnit: '' };
    if (product.selling_method === 'MULTIPLE') {
      return {
        unit: product.purchase_unit || '',
        factor: Number(product.purchase_to_base_factor) || 1,
        baseUnit: product.base_unit || '',
      };
    }
    return {
      unit: product.unit || '',
      factor: 1,
      baseUnit: product.unit || '',
    };
  };

  // Fetch products
  useEffect(() => {
    api
      .get('/products/products/')
      .then(({ data }) => {
        setProducts(data.results ?? data);
      })
      .catch(() => {
        setProducts([]);
      });
  }, []);

  // Fetch suppliers
  useEffect(() => {
    api
      .get('/suppliers/suppliers/')
      .then(({ data }) => {
        setSuppliers(data.results ?? data);
      })
      .catch(() => {
        setSuppliers([]);
      });
  }, []);

  // Fetch purchase details when editing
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
            purchase_unit: item.purchase_unit || '',
          })),
        });
      })
      .catch(() => {
        setError('Failed to load purchase');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id, isEditing]);

  // Handle general input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError('');
  };

  // Handle purchase item changes
  const handleItemChange = (index, field, value) => {
    setFormData((prev) => {
      const newItems = [...prev.items];
      newItems[index] = {
        ...newItems[index],
        [field]: value,
      };
      return {
        ...prev,
        items: newItems,
      };
    });

    setError('');
  };

  // Handle product selection for an item - auto-set purchase unit
  const handleProductChange = (index, productId) => {
    setFormData((prev) => {
      const newItems = [...prev.items];
      const product = findProduct(productId);
      const unitInfo = getPurchaseUnitInfo(product);
      newItems[index] = {
        ...newItems[index],
        product: productId,
        purchase_unit: unitInfo.unit,
      };
      return { ...prev, items: newItems };
    });
    setError('');
  };

  // Add another purchase item
  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { product: '', quantity: 1, unit_cost: '', purchase_unit: '' },
      ],
    }));
  };

  // Remove purchase item
  const removeItem = (index) => {
    if (formData.items.length <= 1) return;

    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  // Submit purchase form
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');

    if (!formData.supplier) {
      setError('Please select a supplier.');
      return;
    }

    if (!formData.reference_number.trim()) {
      setError('Reference number is required.');
      return;
    }

    const validItems = formData.items.every((item) => {
      return (
        item.product &&
        Number.isInteger(Number(item.quantity)) &&
        Number(item.quantity) > 0 &&
        item.unit_cost !== '' &&
        Number.isFinite(Number(item.unit_cost)) &&
        Number(item.unit_cost) >= 0
      );
    });

    if (!validItems) {
      setError(
        'Please provide a product, valid quantity and unit cost for every item.'
      );
      return;
    }

    const items = formData.items.map((item) => ({
      product: Number(item.product),
      quantity: Number(item.quantity),
      unit_cost: Number(item.unit_cost),
      purchase_unit: item.purchase_unit || '',
    }));

    setSaving(true);

    try {
      const payload = {
        supplier: Number(formData.supplier),
        reference_number: formData.reference_number.trim(),
        items,
      };

      if (isEditing) {
        await api.put(`/purchases/${id}/`, payload);
      } else {
        await api.post('/purchases/', payload);
      }

      navigate('/purchases');
    } catch (err) {
      const responseError = err.response?.data;

      setError(
        responseError?.message ||
        responseError?.detail ||
        'Failed to save purchase. Please check your information.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Loading screen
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

      {/* Page Header */}
      <div className="page-header">
        <button
          className="btn btn-secondary btn-back"
          onClick={() => navigate('/purchases')}
        >
          <ArrowLeft size={16} style={{ marginRight: 8 }} />
          Back to Purchases
        </button>

        <div>
          <h1 className="page-title">
            {isEditing ? 'Edit Purchase' : 'New Purchase'}
          </h1>

          <p className="page-subtitle">
            {isEditing
              ? 'Update purchase details'
              : 'Create a new purchase'}
          </p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      <div className="form-card">
        <form onSubmit={handleSubmit}>

          {/* Purchase Details */}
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
                  placeholder="e.g., PO-2026-001"
                />
              </div>

            </div>
          </div>

          {/* Purchase Items */}
          <div className="form-section">
            <h3>Purchase Items</h3>

            <div style={{ marginBottom: 16 }}>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 12,
                }}
              >
                <h4 style={{ margin: 0 }}>Items</h4>

                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={addItem}
                >
                  <PlusCircle
                    size={16}
                    style={{ marginRight: 4 }}
                  />
                  Add Item
                </button>
              </div>

              {formData.items.map((item, index) => {

                const product = findProduct(item.product);
                const unitInfo = getPurchaseUnitInfo(product);
                const conversionHint = unitInfo.factor > 1
                  ? `1 ${unitInfo.unit} = ${unitInfo.factor} ${unitInfo.baseUnit}`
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

                    {/* Product Selection */}
                    <div
                      className="form-field"
                      style={{ margin: 0 }}
                    >
                      <label>Product *</label>

                      <select
                        value={item.product}
                        onChange={(e) =>
                          handleProductChange(index, e.target.value)
                        }
                        required
                      >
                        <option value="">Select product</option>

                        {products.map((p) => {
                          const pUnitInfo = getPurchaseUnitInfo(p);
                          const pConversion = pUnitInfo.factor > 1
                            ? ` (1 ${pUnitInfo.unit} = ${pUnitInfo.factor} ${pUnitInfo.baseUnit})`
                            : '';
                          return (
                            <option key={p.id} value={p.id}>
                              {p.name} - {pUnitInfo.unit}{pConversion} (
                              {formatPrice(p.purchase_price)}
                              )
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {/* Quantity */}
                    <div
                      className="form-field"
                      style={{ margin: 0 }}
                    >
                      <label>Quantity ({unitInfo.unit}) *</label>

                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) =>
                          handleItemChange(
                            index,
                            'quantity',
                            e.target.value
                          )
                        }
                        min="1"
                        step="1"
                        required
                      />
                      {conversionHint && (
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                          Stock added: {Number(item.quantity || 0) * unitInfo.factor} {unitInfo.baseUnit}
                        </p>
                      )}
                    </div>

                    {/* Unit Cost */}
                    <div
                      className="form-field"
                      style={{ margin: 0 }}
                    >
                      <label>Unit Cost (TZS per {unitInfo.unit}) *</label>

                      <input
                        type="number"
                        value={item.unit_cost}
                        onChange={(e) =>
                          handleItemChange(
                            index,
                            'unit_cost',
                            e.target.value
                          )
                        }
                        step="0.01"
                        min="0"
                        required
                        placeholder="Enter cost"
                      />
                    </div>

                    {/* Purchase Unit */}
                    <div
                      className="form-field"
                      style={{ margin: 0 }}
                    >
                      <label>Purchase Unit</label>
                      <input
                        type="text"
                        value={item.purchase_unit}
                        onChange={(e) =>
                          handleItemChange(index, 'purchase_unit', e.target.value)
                        }
                        readOnly
                      />
                    </div>

                    {/* Remove Item */}
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => removeItem(index)}
                      disabled={formData.items.length <= 1}
                      title="Remove item"
                    >
                      <MinusCircle size={16} />
                    </button>

                  </div>
                );
              })}

            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions">

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/purchases')}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? (
                <>
                  <Loader2
                    size={16}
                    className="spin"
                    style={{ marginRight: 8 }}
                  />
                  Saving...
                </>
              ) : (
                isEditing
                  ? 'Update Purchase'
                  : 'Create Purchase'
              )}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
}
