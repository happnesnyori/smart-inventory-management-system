import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Image, X } from 'lucide-react';
import api from '../services/api';

export default function CategoryForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [existingImage, setExistingImage] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: null,
  });

  useEffect(() => {
    if (!isEditing) return;

    api
      .get(`/products/categories/${id}/`)
      .then(({ data }) => {
        setFormData({
          name: data.name,
          description: data.description || '',
          image: null,
        });
        if (data.image) {
          setExistingImage(data.image);
        }
      })
      .catch(() => setError('Failed to load category'))
      .finally(() => setLoading(false));
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'image' && files && files[0]) {
      const file = files[0];
      setFormData((prev) => ({ ...prev, [name]: file }));
      const reader = new FileReader();
      reader.onload = (event) => setImagePreview(event.target.result);
      reader.readAsDataURL(file);
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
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
        await api.put(`/products/categories/${id}/`, formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await api.post('/products/categories/', formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      navigate('/categories');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save category');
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
        <button className="btn btn-secondary btn-back" onClick={() => navigate('/categories')}>
          <ArrowLeft size={16} style={{ marginRight: 8 }} /> Back to Categories
        </button>
        <div>
          <h1 className="page-title">{isEditing ? 'Edit Category' : 'Add Category'}</h1>
          <p className="page-subtitle">
            {isEditing ? 'Update category details' : 'Create a new category'}
          </p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <div className="form-field">
              <label>Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Enter category name"
              />
            </div>
            <div className="form-field">
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={5}
                placeholder="Category description"
              />
            </div>
          </div>

          <div className="form-section">
            <h3>Image</h3>
            <div className="form-field">
              <label>Category Image</label>
              <div className="image-upload">
                <input
                  type="file"
                  name="image"
                  accept="image/*"
                  onChange={handleChange}
                  id="category-image"
                  className="file-input"
                />
                <label htmlFor="category-image" className="file-label">
                  <Image size={24} />
                  <span>Click or drag to upload</span>
                  <small>PNG, JPG up to 5MB</small>
                </label>
                {(imagePreview || existingImage) && (
                  <div className="image-preview">
                    <img
                      src={imagePreview || existingImage}
                      alt="Category preview"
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

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/categories')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 size={16} className="spin" style={{ marginRight: 8 }} />
                  Saving...
                </>
              ) : (
                isEditing ? 'Update Category' : 'Create Category'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}