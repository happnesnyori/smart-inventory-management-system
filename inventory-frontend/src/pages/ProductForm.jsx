import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Image, X, PlusCircle, MinusCircle } from 'lucide-react';
import api from '../services/api';

export default function ProductForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [existingImage, setExistingImage] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    description: '',
    selling_method: 'SINGLE',
    unit: '',
    base_unit: '',
    purchase_unit: '',
    purchase_to_base_factor: 1,
    purchase_price: '',
    selling_price: '',
    quantity: 0,
    reorder_level: 5,
    image: null,
    selling_units: [],
  });

  useEffect(() => {
    api
      .get('/products/categories/')
      .then(({ data }) => setCategories(data.results ?? data))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (!isEditing) return;

    api
      .get(`/products/products/${id}/`)
      .then(({ data }) => {
        const sellingUnits = Array.isArray(data.selling_units)
          ? data.selling_units.map((u) => ({
              id: u.id,
              unit_name: u.unit_name,
              price: u.price,
              to_base_factor: u.to_base_factor,
            }))
          : [];

        setFormData({
          name: data.name,
          sku: data.sku,
          category: data.category,
          description: data.description || '',
          selling_method: data.selling_method || 'SINGLE',
          unit: data.unit || '',
          base_unit: data.base_unit || '',
          purchase_unit: data.purchase_unit || '',
          purchase_to_base_factor: data.purchase_to_base_factor || 1,
          purchase_price: data.purchase_price,
          selling_price: data.selling_price,
          quantity: data.quantity,
          reorder_level: data.reorder_level,
          image: null,
          selling_units: sellingUnits,
        });
        if (data.image) {
          setExistingImage(data.image);
        }
      })
      .catch(() => setError('Failed to load product'))
      .finally(() => setLoading(false));
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (name === 'image' && files && files[0]) {
      const file = files[0];
      setFormData((prev) => ({ ...prev, [name]: file }));
      const reader = new FileReader();
      reader.onload = (event) => setImagePreview(event.target.result);
      reader.readAsDataURL(file);
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === 'number' ? (value === '' ? 0 : Number(value)) : value,
      }));
    }
    setError('');
  };

  const handleSellingUnitChange = (index, field, value) => {
    setFormData((prev) => {
      const newUnits = [...prev.selling_units];
      newUnits[index] = { ...newUnits[index], [field]: value };
      return { ...prev, selling_units: newUnits };
    });
    setError('');
  };

  const addSellingUnit = () => {
    setFormData((prev) => ({
      ...prev,
      selling_units: [
        ...prev.selling_units,
        { unit_name: '', price: '', to_base_factor: 1 },
      ],
    }));
    setError('');
  };

  const removeSellingUnit = (index) => {
    if (formData.selling_units.length <= 1) return;
    setFormData((prev) => ({
      ...prev,
      selling_units: prev.selling_units.filter((_, i) => i !== index),
    }));
    setError('');
  };

  const removeImage = () => {
    setFormData((prev) => ({ ...prev, image: null }));
    setImagePreview(null);
    setExistingImage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const isMultiple = formData.selling_method === 'MULTIPLE';

    if (!formData.name) {
      setError('Product name is required.');
      setSaving(false);
      return;
    }
    if (!formData.sku) {
      setError('SKU is required.');
      setSaving(false);
      return;
    }
    if (!formData.category) {
      setError('Please select a category.');
      setSaving(false);
      return;
    }
    if (!formData.purchase_price && formData.purchase_price !== 0) {
      setError('Purchase price is required.');
      setSaving(false);
      return;
    }

    if (isMultiple) {
      if (!formData.base_unit) {
        setError('Base unit is required for Multiple Units.');
        setSaving(false);
        return;
      }
      if (!formData.purchase_unit) {
        setError('Purchase unit is required for Multiple Units.');
        setSaving(false);
        return;
      }
      if (!formData.purchase_to_base_factor || Number(formData.purchase_to_base_factor) <= 0) {
        setError('Conversion factor must be greater than 0.');
        setSaving(false);
        return;
      }
      if (formData.selling_units.length === 0) {
        setError('At least one selling unit is required for Multiple Units.');
        setSaving(false);
        return;
      }
      const validUnits = formData.selling_units.every((u) => {
        return (
          u.unit_name.trim() &&
          Number.isFinite(Number(u.price)) &&
          Number(u.price) >= 0 &&
          Number.isInteger(Number(u.to_base_factor)) &&
          Number(u.to_base_factor) > 0
        );
      });
      if (!validUnits) {
        setError('Please provide valid unit name, price and conversion factor for every selling unit.');
        setSaving(false);
        return;
      }
    } else {
      if (!formData.unit) {
        setError('Unit is required for Single Unit.');
        setSaving(false);
        return;
      }
      if (!formData.selling_price && formData.selling_price !== 0) {
        setError('Selling price is required.');
        setSaving(false);
        return;
      }
    }

    try {
      const submitData = { ...formData };

      if (isMultiple) {
        submitData.selling_price = formData.selling_units[0]?.price || '0';
        submitData.unit = formData.base_unit;
      }

      const formDataToSend = new FormData();
      Object.entries(submitData).forEach(([key, value]) => {
        if (key === 'selling_units') {
          formDataToSend.append(key, JSON.stringify(value));
          return;
        }
        if (value !== null && value !== undefined) {
          formDataToSend.append(key, value);
        }
      });

      if (isEditing) {
        await api.put(`/products/products/${id}/`, formDataToSend);
      } else {
        await api.post('/products/products/', formDataToSend);
      }
      navigate('/products');
    } catch (err) {
      const data = err.response?.data;
      let message = 'Failed to save product';
      if (data) {
        if (typeof data === 'string') {
          message = data;
        } else if (data.detail) {
          message = data.detail;
        } else if (data.message) {
          message = data.message;
        } else {
          // DRF field-level errors: {"field": ["error msg"]}
          const parts = [];
          for (const [key, val] of Object.entries(data)) {
            if (Array.isArray(val)) {
              parts.push(`${key}: ${val.join(', ')}`);
            } else {
              parts.push(`${key}: ${val}`);
            }
          }
          if (parts.length) {
            message = parts.join(' | ');
          }
        }
      }
      setError(message);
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

  const isMultiple = formData.selling_method === 'MULTIPLE';

  return (
    <div className="page-container">
      <div className="page-header">
        <button className="btn btn-secondary btn-back" onClick={() => navigate('/products')}>
          <ArrowLeft size={16} style={{ marginRight: 8 }} /> Back to Products
        </button>
        <div>
          <h1 className="page-title">{isEditing ? 'Edit Product' : 'Add Product'}</h1>
          <p className="page-subtitle">
            {isEditing ? 'Update product details' : 'Create a new product'}
          </p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <h3>Basic Information</h3>
            <div className="form-grid">
              <div className="form-field">
                <label>Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter product name"
                />
              </div>
              <div className="form-field">
                <label>SKU *</label>
                <input
                  type="text"
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                  required
                  placeholder="Unique SKU code"
                />
              </div>
              <div className="form-field">
                <label>Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label>Reorder Level</label>
                <input
                  type="number"
                  name="reorder_level"
                  value={formData.reorder_level}
                  onChange={handleChange}
                  min="0"
                  placeholder="5"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Selling Method</h3>
            <div className="form-field">
              <label>Selling Method *</label>
              <select
                name="selling_method"
                value={formData.selling_method}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, selling_method: e.target.value }));
                  setError('');
                }}
                required
              >
                <option value="SINGLE">Single Unit</option>
                <option value="MULTIPLE">Multiple Units</option>
              </select>
              <p style={{ marginTop: 6, fontSize: 13, color: 'var(--text-muted)' }}>
                {isMultiple
                  ? 'Purchase in one unit and sell in different units. Stock is tracked in the base unit.'
                  : 'Purchase and sell using the same unit. No conversion required.'}
              </p>
            </div>
          </div>

          <div className="form-section">
            <h3>Image</h3>
            <div className="form-field">
              <label>Product Image</label>
              <div className="image-upload">
                <input
                  type="file"
                  name="image"
                  accept="image/*"
                  onChange={handleChange}
                  id="product-image"
                  className="file-input"
                />
                <label htmlFor="product-image" className="file-label">
                  <Image size={24} />
                  <span>Click or drag to upload</span>
                  <small>PNG, JPG up to 5MB</small>
                </label>
                {(imagePreview || existingImage) && (
                  <div className="image-preview">
                    <img
                      src={imagePreview || existingImage}
                      alt="Product preview"
                    />
                    <button
                      type="button"
                      className="remove-image"
                      onClick={removeImage}
                      aria-label="Remove image"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Description</h3>
            <div className="form-field full-width">
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                placeholder="Product description"
              />
            </div>
          </div>

          {isMultiple ? (
            <div className="form-section">
              <h3>Multiple Units Configuration</h3>
              <div className="form-grid">
                <div className="form-field">
                  <label>Base Unit (stock tracking) *</label>
                  <input
                    type="text"
                    name="base_unit"
                    value={formData.base_unit}
                    onChange={handleChange}
                    placeholder="e.g. kg"
                  />
                </div>
                <div className="form-field">
                  <label>Purchase Unit *</label>
                  <input
                    type="text"
                    name="purchase_unit"
                    value={formData.purchase_unit}
                    onChange={handleChange}
                    placeholder="e.g. sack"
                  />
                </div>
                <div className="form-field">
                  <label>Conversion Factor *</label>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>
                    Base units per 1 purchase unit
                  </p>
                  <input
                    type="number"
                    name="purchase_to_base_factor"
                    value={formData.purchase_to_base_factor}
                    onChange={handleChange}
                    min="1"
                    step="1"
                    placeholder="1"
                  />
                </div>
                <div className="form-field">
                  <label>Purchase Price (per purchase unit) *</label>
                  <input
                    type="number"
                    name="purchase_price"
                    value={formData.purchase_price}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div style={{ marginTop: 16 }}>
                <h4>Selling Units</h4>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
                  Define each selling unit and its price. Stock is deducted in the base unit.
                </p>
                <div style={{ marginBottom: 12 }}>
                  {formData.selling_units.map((unit, index) => (
                    <div
                      key={index}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr 1fr auto',
                        gap: 12,
                        alignItems: 'end',
                        padding: 12,
                        background: 'var(--bg-secondary)',
                        borderRadius: 8,
                        marginBottom: 12,
                      }}
                    >
                      <div className="form-field" style={{ margin: 0 }}>
                        <label>Selling Unit Name *</label>
                        <input
                          type="text"
                          value={unit.unit_name}
                          onChange={(e) => handleSellingUnitChange(index, 'unit_name', e.target.value)}
                          placeholder="e.g. sack, kg"
                        />
                      </div>
                      <div className="form-field" style={{ margin: 0 }}>
                        <label>Price (TZS) *</label>
                        <input
                          type="number"
                          value={unit.price}
                          onChange={(e) => handleSellingUnitChange(index, 'price', e.target.value)}
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                        />
                      </div>
                      <div className="form-field" style={{ margin: 0 }}>
                        <label>To Base Factor *</label>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
                          Base units per 1 selling unit
                        </p>
                        <input
                          type="number"
                          value={unit.to_base_factor}
                          onChange={(e) => handleSellingUnitChange(index, 'to_base_factor', e.target.value)}
                          min="1"
                          step="1"
                        />
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => removeSellingUnit(index)}
                        disabled={formData.selling_units.length <= 1}
                        title="Remove selling unit"
                      >
                        <MinusCircle size={16} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    onClick={addSellingUnit}
                  >
                    <PlusCircle size={16} style={{ marginRight: 4 }} /> Add Selling Unit
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="form-section">
              <h3>Pricing & Stock</h3>
              <div className="form-grid">
                <div className="form-field">
                  <label>Unit *</label>
                  <input
                    type="text"
                    name="unit"
                    value={formData.unit}
                    onChange={handleChange}
                    placeholder="e.g. piece, tin, box"
                  />
                </div>
                <div className="form-field">
                  <label>Purchase Price *</label>
                  <input
                    type="number"
                    name="purchase_price"
                    value={formData.purchase_price}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                  />
                </div>
                <div className="form-field">
                  <label>Selling Price *</label>
                  <input
                    type="number"
                    name="selling_price"
                    value={formData.selling_price}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                  />
                </div>
                <div className="form-field">
                  <label>Initial Quantity</label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleChange}
                    min="0"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/products')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 size={16} className="spin" style={{ marginRight: 8 }} />
                  Saving...
                </>
              ) : (
                isEditing ? 'Update Product' : 'Create Product'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
