import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Plus, Edit2, Trash2, X, Archive, Tag, Clipboard } from 'lucide-react';

export const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal/Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stockQuantity: ''
  });

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await api.getProducts();
      setProducts(data || []);
    } catch (err) {
      setError('Failed to fetch catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({ name: '', description: '', price: '', stockQuantity: '' });
    setError('');
    setSuccess('');
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      stockQuantity: product.stockQuantity
    });
    setError('');
    setSuccess('');
    setIsModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const parsedPrice = parseFloat(formData.price);
    const parsedStock = parseInt(formData.stockQuantity);

    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setError('Please provide a valid price (> 0)');
      return;
    }
    if (isNaN(parsedStock) || parsedStock < 0) {
      setError('Please provide a valid stock quantity (>= 0)');
      return;
    }

    const payload = {
      name: formData.name,
      description: formData.description,
      price: parsedPrice,
      stockQuantity: parsedStock
    };

    try {
      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload);
        setSuccess('Product updated successfully!');
      } else {
        await api.createProduct(payload);
        setSuccess('Product added successfully!');
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (err) {
      setError(err.message || 'Failed to save product details.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    setError('');
    setSuccess('');

    try {
      await api.deleteProduct(id);
      setSuccess('Product deleted successfully.');
      fetchProducts();
    } catch (err) {
      setError(err.message || 'Failed to delete product.');
    }
  };

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '8px' }}>Store Inventory</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Add, modify, and delete catalog items</p>
        </div>
        <button onClick={openAddModal} className="btn btn-primary">
          <Plus size={18} />
          <span>Add New Product</span>
        </button>
      </header>

      {error && <div className="auth-error-banner" style={{ marginBottom: '20px' }}>{error}</div>}
      {success && <div className="auth-success-banner" style={{ marginBottom: '20px' }}>{success}</div>}

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', margin: '100px 0' }}>
          <div className="spinner"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <Archive size={48} style={{ margin: '0 auto 16px', color: 'var(--text-muted)' }} />
          <h3>Catalog Empty</h3>
          <p style={{ marginTop: '8px' }}>No items in the store catalog. Click the button above to add one.</p>
        </div>
      ) : (
        <div className="glass-panel" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '16px 24px' }}>Product</th>
                <th style={{ padding: '16px 24px' }}>Price</th>
                <th style={{ padding: '16px 24px' }}>Stock</th>
                <th style={{ padding: '16px 24px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '16px 24px' }}>
                    <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{product.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px', maxWidth: '350px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {product.description}
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px', fontWeight: '600' }}>
                    ${product.price.toFixed(2)}
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <span className={`badge ${product.stockQuantity > 5 ? 'badge-success' : product.stockQuantity > 0 ? 'badge-warning' : 'badge-danger'}`}>
                      {product.stockQuantity} Left
                    </span>
                  </td>
                  <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                      <button onClick={() => openEditModal(product)} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => handleDelete(product.id)} className="btn btn-danger" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Dialog */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '32px', position: 'relative' }}>
            <button onClick={() => setIsModalOpen(false)} style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
              <X size={20} />
            </button>
            
            <h2 style={{ marginBottom: '24px', fontSize: '1.5rem', background: 'var(--primary-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {editingProduct ? 'Modify Product Details' : 'Introduce New Product'}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="product-name">Product Name</label>
                <div className="input-with-icon">
                  <Tag className="input-icon-left" size={16} />
                  <input
                    id="product-name"
                    type="text"
                    name="name"
                    className="form-input icon-padding"
                    required
                    placeholder="Enter product title"
                    value={formData.name}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="product-desc">Description</label>
                <div className="input-with-icon">
                  <Clipboard className="input-icon-left" size={16} />
                  <textarea
                    id="product-desc"
                    name="description"
                    className="form-input icon-padding"
                    rows="3"
                    required
                    placeholder="Enter product detailed descriptions"
                    value={formData.description}
                    onChange={handleInputChange}
                    style={{ resize: 'none', height: '80px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="product-price">Price ($)</label>
                  <input
                    id="product-price"
                    type="number"
                    name="price"
                    step="0.01"
                    className="form-input"
                    required
                    placeholder="99.99"
                    value={formData.price}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="product-stock">Stock Quantity</label>
                  <input
                    id="product-stock"
                    type="number"
                    name="stockQuantity"
                    className="form-input"
                    required
                    placeholder="100"
                    value={formData.stockQuantity}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Save Product</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminProducts;
