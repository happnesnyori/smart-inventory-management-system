import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Image, X } from 'lucide-react';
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
    purchase_price: '',
    selling_price: '',
    quantity: 0,
    reorder_level: 5,
    image: null,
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
        setFormData({
          name: data.name,
          sku: data.sku,
          category: data.category,
          description: data.description || '',
          purchase_price: data.purchase_price,
          selling_price: data.selling_price,
          quantity: data.quantity,
          reorder_level: data.reorder_level,
          image: null,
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

  const removeImage = () => {
    setFormData((prev) => ({ ...prev, image: null }));
    setImagePreview(null);
    setExistingImage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          formDataToSend.append(key, value);
        }
      });

      if (isEditing) {
        await api.put(`/products/products/${id}/`, formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await api.post('/products/products/', formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      navigate('/products');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product');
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

          <div className="form-section">
            <h3>Pricing & Stock</h3>
            <div className="form-grid">
              <div className="form-field">
                <label>Purchase Price *</label>
                <input
                  type="number"
                  name="purchase_price"
                  value={formData.purchase_price}
                  onChange={handleChange}
                  required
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
                  required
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