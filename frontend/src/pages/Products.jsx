import React, { useState, useEffect } from 'react';
import {
    Search, Plus, Edit2, Trash2, ChevronLeft, ChevronRight,
    X, ArrowUp, ArrowDown, Download, RefreshCw
} from 'lucide-react';
import { productApi } from '../services/api';
import './Products.css';

const Products = () => {
    const [products, setProducts] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });

    const ITEMS_PER_PAGE = 8;

    const emptyForm = {
        name: '', category: '', cost_price: '', selling_price: '',
        current_stock: 0, reorder_level: 20, supplier: '', warehouse: '',
    };
    const [formData, setFormData] = useState(emptyForm);

    // ─── Fetch ────────────────────────────────────────────────────────────────
    useEffect(() => { fetchProducts(); }, []);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const res = await productApi.getProducts();
            setProducts(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error('Failed to fetch products:', err);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    // ─── Derived categories for filter chips ─────────────────────────────────
    const categories = ['All', ...new Set(products.map(p => p.category).filter(Boolean))];

    // ─── Sort + Filter ────────────────────────────────────────────────────────
    const filtered = products
        .filter(p => activeCategory === 'All' || p.category === activeCategory)
        .filter(p => {
            const term = searchTerm.toLowerCase();
            return (
                (p.name || '').toLowerCase().includes(term) ||
                (p.category || '').toLowerCase().includes(term) ||
                (p.supplier || '').toLowerCase().includes(term) ||
                (p.warehouse || '').toLowerCase().includes(term)
            );
        })
        .sort((a, b) => {
            const av = a[sortConfig.key] ?? '';
            const bv = b[sortConfig.key] ?? '';
            if (av < bv) return sortConfig.direction === 'asc' ? -1 : 1;
            if (av > bv) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });

    const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
    const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    const handleSort = (key) => {
        setSortConfig(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
        }));
        setCurrentPage(1);
    };

    // ─── Risk Status ──────────────────────────────────────────────────────────
    const getStatus = (stock, reorderLevel) => {
        const s = stock ?? 0;
        const r = reorderLevel ?? 20;
        if (s > r) return { label: 'Safe', cls: 'badge-green' };
        return { label: 'Low', cls: 'badge-yellow' };
    };

    const getStockClass = (stock, reorderLevel) => {
        const s = stock ?? 0;
        const r = reorderLevel ?? 20;
        if (s > r) return '';
        return 'low';
    };

    // ─── Modal ────────────────────────────────────────────────────────────────
    const openModal = (product = null) => {
        if (product) {
            setFormData({
                name: product.name || '',
                category: product.category || '',
                cost_price: product.cost_price ?? '',
                selling_price: product.selling_price ?? '',
                current_stock: product.current_stock ?? 0,
                reorder_level: product.reorder_level ?? 20,
                supplier: product.supplier || '',
                warehouse: product.warehouse || '',
            });
            setEditingId(product.id);
        } else {
            setFormData(emptyForm);
            setEditingId(null);
        }
        setIsModalOpen(true);
    };

    const closeModal = () => { setIsModalOpen(false); setEditingId(null); };

    // ─── CRUD ─────────────────────────────────────────────────────────────────
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                name: formData.name,
                category: formData.category || null,
                supplier: formData.supplier || null,
                warehouse: formData.warehouse || null,
                cost_price: formData.cost_price === '' || formData.cost_price == null ? null : parseFloat(formData.cost_price),
                selling_price: formData.selling_price === '' || formData.selling_price == null ? null : parseFloat(formData.selling_price),
                current_stock: formData.current_stock === '' || formData.current_stock == null ? 0 : parseInt(formData.current_stock, 10),
                reorder_level: formData.reorder_level === '' || formData.reorder_level == null ? 20 : parseInt(formData.reorder_level, 10),
            };
            if (editingId) {
                await productApi.updateProduct(editingId, payload);
            } else {
                await productApi.createProduct(payload);
            }
            await fetchProducts();
            closeModal();
        } catch (err) {
            console.error('Save failed:', err);
            alert(err?.response?.data?.detail || 'Failed to save product.');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this product permanently?')) return;
        try {
            await productApi.deleteProduct(id);
            await fetchProducts();
        } catch (err) {
            console.error('Delete failed:', err);
        }
    };

    const formatCurrency = (v) =>
        v != null ? `₹${Number(v).toLocaleString('en-IN')}` : '—';

    const SortIcon = ({ col }) => {
        if (sortConfig.key !== col) return null;
        return sortConfig.direction === 'asc'
            ? <ArrowUp size={11} className="sort-icon" />
            : <ArrowDown size={11} className="sort-icon" />;
    };

    // ─── Render ───────────────────────────────────────────────────────────────
    return (
        <div className="page-container">
            <div className="page-header">
                <div className="page-header-left">
                    <h1 className="page-title">All Stock</h1>
                    <p className="page-subtitle">Manage inventory items — {filtered.length} product{filtered.length !== 1 ? 's' : ''} found</p>
                </div>
                <div className="page-header-actions">
                    <button className="button button-outline button-sm" onClick={fetchProducts}>
                        <RefreshCw size={14} /> Refresh
                    </button>
                    <button className="button button-primary" onClick={() => openModal()}>
                        <Plus size={16} /> Add Product
                    </button>
                </div>
            </div>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                {/* Toolbar */}
                <div className="table-toolbar">
                    <div className="table-toolbar-left">
                        <div className="input-wrapper toolbar-search">
                            <Search className="input-icon" size={16} />
                            <input
                                type="text"
                                className="input-field with-icon"
                                placeholder="Search name, category, supplier…"
                                value={searchTerm}
                                onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                            />
                        </div>
                        <div className="filter-chip-row">
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    className={`filter-chip ${activeCategory === cat ? 'active' : ''}`}
                                    onClick={() => { setActiveCategory(cat); setCurrentPage(1); }}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="table-toolbar-right">
                        <button className="button button-outline button-sm">
                            <Download size={14} /> Export
                        </button>
                    </div>
                </div>

                {/* Table */}
                <div style={{ overflowX: 'auto' }}>
                    <table className="products-table">
                        <thead>
                            <tr>
                                <th className="sortable" onClick={() => handleSort('name')}>
                                    Product <SortIcon col="name" />
                                </th>
                                <th className="sortable" onClick={() => handleSort('category')}>
                                    Category <SortIcon col="category" />
                                </th>
                                <th className="sortable" onClick={() => handleSort('current_stock')}>
                                    Stock <SortIcon col="current_stock" />
                                </th>
                                <th className="sortable" onClick={() => handleSort('cost_price')}>
                                    Cost Price <SortIcon col="cost_price" />
                                </th>
                                <th className="sortable" onClick={() => handleSort('selling_price')}>
                                    Selling Price <SortIcon col="selling_price" />
                                </th>
                                <th>Supplier</th>
                                <th>Warehouse</th>
                                <th>Reorder Lvl</th>
                                <th>Status</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <tr key={i}>
                                        {Array.from({ length: 10 }).map((__, j) => (
                                            <td key={j}>
                                                <div className="skeleton" style={{ height: '14px', borderRadius: '4px' }} />
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : paginated.length > 0 ? paginated.map(product => {
                                const status = getStatus(product.current_stock, product.reorder_level);
                                const stockCls = getStockClass(product.current_stock, product.reorder_level);
                                return (
                                    <tr key={product.id}>
                                        <td>
                                            <div className="product-name-cell">
                                                <div className="product-name-main">{product.name || '—'}</div>
                                                {product.sku && <div className="product-sku">{product.sku}</div>}
                                            </div>
                                        </td>
                                        <td>
                                            <span className="category-tag">{product.category || '—'}</span>
                                        </td>
                                        <td>
                                            <span className={`stock-count ${stockCls}`}>
                                                {product.current_stock ?? '—'}
                                            </span>
                                        </td>
                                        <td style={{ fontVariantNumeric: 'tabular-nums', color: 'var(--text-secondary)' }}>
                                            {formatCurrency(product.cost_price)}
                                        </td>
                                        <td style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, color: 'var(--status-green)' }}>
                                            {formatCurrency(product.selling_price)}
                                        </td>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                            {product.supplier || '—'}
                                        </td>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                            {product.warehouse || '—'}
                                        </td>
                                        <td style={{ color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>
                                            {product.reorder_level ?? '—'}
                                        </td>
                                        <td>
                                            <span className={`badge ${status.cls}`}>{status.label}</span>
                                        </td>
                                        <td>
                                            <div className="action-cell">
                                                <button className="action-btn" onClick={() => openModal(product)} title="Edit">
                                                    <Edit2 size={14} />
                                                </button>
                                                <button className="action-btn danger" onClick={() => handleDelete(product.id)} title="Delete">
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            }) : (
                                <tr>
                                    <td colSpan="10">
                                        <div className="table-empty-state">
                                            <Search size={36} color="var(--border-color)" />
                                            <p>No products match your search. Try a different filter.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="table-pagination">
                    <span className="pagination-info">
                        {filtered.length === 0
                            ? 'No results'
                            : `Showing ${(currentPage - 1) * ITEMS_PER_PAGE + 1}–${Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of ${filtered.length}`
                        }
                    </span>
                    <div className="pagination-controls">
                        <button className="page-btn" onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} disabled={currentPage === 1}>
                            <ChevronLeft size={14} />
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                            <button key={p} className={`page-btn ${p === currentPage ? 'active' : ''}`} onClick={() => setCurrentPage(p)}>
                                {p}
                            </button>
                        ))}
                        <button className="page-btn" onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages}>
                            <ChevronRight size={14} />
                        </button>
                    </div>
                </div>
            </div>

            {/* ─── Modal ─── */}
            {isModalOpen && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="modal-card" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">{editingId ? 'Edit Product' : 'Add New Product'}</h2>
                            <button className="modal-close-btn" onClick={closeModal}>
                                <X size={18} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                {/* Row 1: Name (full width) */}
                                <div className="form-group">
                                    <label className="input-label">Product Name *</label>
                                    <input
                                        type="text" className="input-field" required
                                        placeholder="e.g. Ergonomic Office Chair"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                                {/* Row 2: Category + Supplier */}
                                <div className="form-grid-2">
                                    <div className="form-group">
                                        <label className="input-label">Category</label>
                                        <input
                                            type="text" className="input-field"
                                            placeholder="e.g. Furniture"
                                            value={formData.category}
                                            onChange={e => setFormData({ ...formData, category: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="input-label">Supplier</label>
                                        <input
                                            type="text" className="input-field"
                                            placeholder="e.g. Reliance Industries"
                                            value={formData.supplier}
                                            onChange={e => setFormData({ ...formData, supplier: e.target.value })}
                                        />
                                    </div>
                                </div>
                                {/* Row 3: Cost Price + Selling Price */}
                                <div className="form-grid-2">
                                    <div className="form-group">
                                        <label className="input-label">Cost Price (₹)</label>
                                        <input
                                            type="number" className="input-field" min="0" step="0.01"
                                            placeholder="0.00"
                                            value={formData.cost_price}
                                            onChange={e => setFormData({ ...formData, cost_price: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="input-label">Selling Price (₹)</label>
                                        <input
                                            type="number" className="input-field" min="0" step="0.01"
                                            placeholder="0.00"
                                            value={formData.selling_price}
                                            onChange={e => setFormData({ ...formData, selling_price: e.target.value })}
                                        />
                                    </div>
                                </div>
                                {/* Row 4: Current Stock + Reorder Level + Warehouse */}
                                <div className="form-grid-2">
                                    <div className="form-group">
                                        <label className="input-label">Current Stock</label>
                                        <input
                                            type="number" className="input-field" min="0"
                                            value={formData.current_stock}
                                            onChange={e => setFormData({ ...formData, current_stock: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="input-label">Reorder Level</label>
                                        <input
                                            type="number" className="input-field" min="0"
                                            value={formData.reorder_level}
                                            onChange={e => setFormData({ ...formData, reorder_level: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="input-label">Warehouse</label>
                                    <input
                                        type="text" className="input-field"
                                        placeholder="e.g. Mumbai Warehouse B3"
                                        value={formData.warehouse}
                                        onChange={e => setFormData({ ...formData, warehouse: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="button button-outline" onClick={closeModal}>Cancel</button>
                                <button type="submit" className="button button-primary">
                                    {editingId ? 'Save Changes' : 'Add Product'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Products;