
import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Loader2,
  Plus,
  Edit,
  Trash2,
  Tag
} from 'lucide-react';
import api from '../services/api';

export default function CategoryDetail() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  // Format prices in Tanzanian Shillings
  const formatPrice = (price) => {
    return `TZS ${Number(price).toLocaleString('en-TZ')}`;
  };

  // Fetch category details
  useEffect(() => {
    api
      .get(`/products/categories/${id}/`)
      .then(({ data }) => setCategory(data))
      .catch(() => navigate('/categories'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  // Fetch products belonging to this category
  useEffect(() => {
    if (!id) return;

    api
      .get(`/products/products/?category=${id}`)
      .then(({ data }) => setProducts(data.results ?? data))
      .catch(() => setProducts([]));
  }, [id]);

  // Delete category
  const handleDeleteCategory = async () => {
    if (
      !window.confirm(
        `Delete "${category?.name}" and all its products?`
      )
    ) {
      return;
    }

    setDeleting(true);

    try {
      await api.delete(`/products/categories/${id}/`);
      navigate('/categories');
    } catch (err) {
      alert('Failed to delete category');
    } finally {
      setDeleting(false);
    }
  };

  // Delete product
  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Delete this product?')) return;

    try {
      await api.delete(`/products/products/${productId}/`);

      setProducts((prevProducts) =>
        prevProducts.filter((p) => p.id !== productId)
      );
    } catch (err) {
      alert('Failed to delete product');
    }
  };

  // Loading state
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

  if (!category) return null;

  // Category image
  const categoryImage = category.image ? (
    <img
      src={category.image}
      alt={category.name}
      style={{
        width: 40,
        height: 40,
        objectFit: 'cover',
        borderRadius: 8
      }}
    />
  ) : null;

  return (
    <div className="page-container">

      {/* Page Header */}
      <div className="page-header">
        <button
          className="btn btn-secondary btn-back"
          onClick={() => navigate('/categories')}
        >
          <ArrowLeft size={16} style={{ marginRight: 8 }} />
          Back to Categories
        </button>

        <div>
          <h1
            className="page-title"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12
            }}
          >
            {categoryImage}
            {category.name}
          </h1>

          <p className="page-subtitle">
            {category.description || 'No description'}
          </p>
        </div>
      </div>

      {/* Category Actions */}
      <div
        style={{
          display: 'flex',
          gap: 20,
          marginBottom: 20,
          flexWrap: 'wrap'
        }}
      >
        <Link
          to={`/categories/${id}/edit`}
          className="btn btn-secondary"
        >
          <Edit size={16} style={{ marginRight: 6 }} />
          Edit Category
        </Link>

        <Link
          to="/products/add"
          className="btn"
          style={{
            backgroundColor: 'var(--color-primary)'
          }}
        >
          <Plus size={16} style={{ marginRight: 6 }} />
          Add Product to This Category
        </Link>

        <button
          className="btn btn-danger"
          onClick={handleDeleteCategory}
          disabled={deleting}
        >
          <Trash2 size={16} style={{ marginRight: 6 }} />
          {deleting ? 'Deleting...' : 'Delete Category'}
        </button>
      </div>

      {/* Products Section */}
      <div className="card">

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 20
          }}
        >
          <h2 style={{ margin: 0, fontSize: 18 }}>
            <Tag
              size={20}
              style={{
                marginRight: 8,
                verticalAlign: 'middle'
              }}
            />

            Products in "{category.name}" ({products.length})
          </h2>
        </div>

        {/* Empty Products State */}
        {products.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: 40,
              color: 'var(--text-muted)'
            }}
          >
            <p>No products in this category yet.</p>

            <Link
              to="/products/add"
              className="btn"
              style={{ marginTop: 12 }}
            >
              <Plus size={16} style={{ marginRight: 6 }} />
              Add First Product
            </Link>
          </div>
        ) : (

          /* Products Table */
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 60 }}>Image</th>
                <th>Name</th>
                <th>SKU</th>
                <th>Price (TZS)</th>
                <th>Stock</th>
                <th style={{ width: 100 }}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {products.map((p) => (
                <tr key={p.id}>

                  {/* Product Image */}
                  <td>
                    {p.image ? (
                      <img
                        src={p.image}
                        alt={p.name}
                        style={{
                          width: 40,
                          height: 40,
                          objectFit: 'cover',
                          borderRadius: 4
                        }}
                      />
                    ) : (
                      <span
                        style={{
                          color: 'var(--text-muted)',
                          fontSize: 12
                        }}
                      >
                        No image
                      </span>
                    )}
                  </td>

                  {/* Product Name */}
                  <td>
                    <Link
                      to={`/products/${p.id}/edit`}
                      style={{
                        color: 'inherit',
                        textDecoration: 'none'
                      }}
                    >
                      {p.name}
                    </Link>
                  </td>

                  {/* Product SKU */}
                  <td>{p.sku}</td>

                  {/* Product Price in TZS */}
                  <td>
                    {formatPrice(p.selling_price)}
                  </td>

                  {/* Available Stock */}
                  <td>{p.quantity}</td>

                  {/* Product Actions */}
                  <td>
                    <div
                      style={{
                        display: 'flex',
                        gap: 8
                      }}
                    >
                      <Link
                        to={`/products/${p.id}/edit`}
                        className="btn btn-sm btn-secondary"
                        title="Edit"
                      >
                        <Edit size={14} />
                      </Link>

                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() =>
                          handleDeleteProduct(p.id)
                        }
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        )}

      </div>
    </div>
  );
}
