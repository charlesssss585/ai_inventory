import React, { useState, useEffect } from 'react';
import {
    Package, RefreshCw, AlertCircle, ArrowRight, TrendingUp,
    TrendingDown, DollarSign, Sliders, BarChart2, ChevronRight
} from 'lucide-react';
import { productApi, salesApi } from '../services/api';
import './Restock.css';

const Restock = () => {
    const [products, setProducts] = useState([]);
    const [selectedProductId, setSelectedProductId] = useState('');
    const [actionQuantity, setActionQuantity] = useState(10);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionInProgress, setActionInProgress] = useState(false);

    useEffect(() => {
        const fetchInventory = async () => {
            try {
                const res = await productApi.getProducts();
                const fetchedProducts = res.data || [];
                setProducts(fetchedProducts);
                if (fetchedProducts.length > 0) {
                    setSelectedProductId(fetchedProducts[0].id.toString());
                }
            } catch (err) {
                console.error("Failed to fetch inventory for Simulator", err);
            } finally {
                setLoading(false);
            }
        };
        fetchInventory();
    }, []);

    const activeItem = products.find(item => item.id.toString() === selectedProductId);

    const formatCurrency = (value) =>
        new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);

    // Dynamic metrics calculated off API payload attributes
    const stockStr = (activeItem?.current_stock) ?? 0;
    const costPrice = (activeItem?.cost_price) ?? 0;
    const sellingPrice = (activeItem?.selling_price) ?? 0;
    const maxStock = (activeItem?.reorder_level && activeItem.reorder_level > 0) ? activeItem.reorder_level * 3 : 200;

    const profitPerUnit = sellingPrice - costPrice;
    const projectedRevenue = sellingPrice * actionQuantity;
    const projectedCost = costPrice * actionQuantity;
    const projectedProfit = profitPerUnit * actionQuantity;
    const stockAfterSell = stockStr - actionQuantity;
    const stockAfterRestock = stockStr + actionQuantity;
    const stockPct = activeItem ? Math.round((Math.min(stockStr, maxStock) / maxStock) * 100) : 0;

    const handleSell = async () => {
        if (!activeItem || stockStr < actionQuantity) { alert("Insufficient stock!"); return; }
        setActionInProgress(true);
        try {
            await salesApi.sellProduct(activeItem.id, actionQuantity);
            setProducts(items => items.map(item =>
                item.id === activeItem.id ? { ...item, current_stock: item.current_stock - actionQuantity } : item
            ));
            setTransactions(prev => [{
                type: 'Sale', qty: actionQuantity, product: activeItem.name,
                revenue: projectedRevenue, profit: projectedProfit, time: new Date().toLocaleTimeString()
            }, ...prev].slice(0, 10));
        } catch (err) {
            console.error(err);
            alert("Error recording sale: " + (err?.response?.data?.detail || err.message));
        } finally {
            setActionInProgress(false);
        }
    };

    const handleRestock = async () => {
        if (!activeItem || actionQuantity <= 0) return;
        setActionInProgress(true);
        try {
            await salesApi.restockProduct(activeItem.id, actionQuantity);
            setProducts(items => items.map(item =>
                item.id === activeItem.id ? { ...item, current_stock: item.current_stock + parseInt(actionQuantity) } : item
            ));
            setTransactions(prev => [{
                type: 'Restock', qty: actionQuantity, product: activeItem.name,
                cost: projectedCost, time: new Date().toLocaleTimeString()
            }, ...prev].slice(0, 10));
        } catch (err) {
            console.error(err);
            alert("Error receiving stock: " + (err?.response?.data?.detail || err.message));
        } finally {
            setActionInProgress(false);
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <div className="page-header-left">
                    <h1 className="page-title">Inventory Operations</h1>
                    <p className="page-subtitle">Simulate sales and restock movements with real-time financial impact</p>
                </div>
            </div>

            <div className="restock-layout">
                {/* Left: Simulator */}
                <div className="sim-column">
                    {/* Product Selector */}
                    <div className="card sim-product-card">
                        <div className="sim-section-label">
                            <Package size={15} /> Select Product
                        </div>
                        <select
                            className="input-field sim-select"
                            value={selectedProductId}
                            onChange={(e) => setSelectedProductId(e.target.value)}
                            disabled={loading || products.length === 0}
                        >
                            {products.length === 0 && <option value="">No stock available</option>}
                            {products.map(item => (
                                <option key={item.id} value={item.id.toString()}>{item.name}</option>
                            ))}
                        </select>

                        {activeItem && (
                            <div className="sim-product-stats">
                                <div className="sim-stock-bar-wrap">
                                    <div className="sim-stock-bar-header">
                                        <span className="sim-stock-label">Current Stock Level</span>
                                        <span className="sim-stock-pct">{stockPct}%</span>
                                    </div>
                                    <div className="sim-stock-bar">
                                        <div
                                            className={`sim-stock-fill ${stockPct < 20 ? 'fill-critical' : stockPct < 40 ? 'fill-low' : 'fill-safe'}`}
                                            style={{ width: `${stockPct}%` }}
                                        />
                                    </div>
                                    <div className="sim-stock-text">
                                        <span className="sim-stock-num">{stockStr}</span>
                                        <span className="sim-stock-max">/ {maxStock} max threshold</span>
                                    </div>
                                </div>
                                <div className="sim-pricing-grid">
                                    <div className="sim-pricing-item">
                                        <div className="spi-label">Cost Price</div>
                                        <div className="spi-value">{formatCurrency(costPrice)}</div>
                                    </div>
                                    <div className="sim-pricing-item">
                                        <div className="spi-label">Selling Price</div>
                                        <div className="spi-value spi-green">{formatCurrency(sellingPrice)}</div>
                                    </div>
                                    <div className="sim-pricing-item highlight">
                                        <div className="spi-label">Profit / Unit</div>
                                        <div className="spi-value spi-green">
                                            +{formatCurrency(profitPerUnit)}
                                        </div>
                                    </div>
                                    <div className="sim-pricing-item">
                                        <div className="spi-label">SKU ID</div>
                                        <div className="spi-value spi-mono">{activeItem.id}</div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Quantity Slider */}
                    <div className="card sim-qty-card">
                        <div className="sim-section-label">
                            <Sliders size={15} /> Transaction Quantity
                        </div>
                        <div className="sim-qty-display">{actionQuantity} units</div>
                        <input
                            type="range"
                            min="1"
                            max={activeItem ? Math.max(maxStock, 200) : 200}
                            value={actionQuantity}
                            onChange={(e) => setActionQuantity(parseInt(e.target.value))}
                            className="sim-slider"
                            disabled={!activeItem}
                        />
                        <div className="sim-slider-labels">
                            <span>1</span>
                            <span>{activeItem ? Math.max(maxStock, 200) : 200}</span>
                        </div>
                        <div className="sim-qty-input-row">
                            <label className="sim-qty-input-label">Or type exact quantity:</label>
                            <input
                                type="number"
                                className="input-field sim-qty-input"
                                value={actionQuantity}
                                onChange={(e) => setActionQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                min="1"
                            />
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="sim-action-grid">
                        <button className="button sim-sell-btn" onClick={handleSell} disabled={!activeItem || actionInProgress}>
                            <TrendingUp size={16} /> Record Sale
                        </button>
                        <button className="button sim-restock-btn" onClick={handleRestock} disabled={!activeItem || actionInProgress}>
                            <Package size={16} /> Receive Stock
                        </button>
                    </div>
                </div>

                {/* Right: Impact Panel */}
                <div className="impact-column">
                    {/* Projected Impact */}
                    <div className="card impact-card">
                        <div className="impact-header">
                            <BarChart2 size={16} color="var(--accent-blue)" />
                            <span>Projected Impact</span>
                        </div>

                        <div className="impact-tabs">
                            <div className="impact-tab-section">
                                <div className="impact-tab-label impact-tab-sell">
                                    <TrendingUp size={13} /> If you SELL {actionQuantity} units
                                </div>
                                <div className="impact-metrics">
                                    <div className="impact-metric">
                                        <span className="im-label">Revenue</span>
                                        <span className="im-value im-green">+{formatCurrency(projectedRevenue)}</span>
                                    </div>
                                    <div className="impact-metric">
                                        <span className="im-label">Net Profit</span>
                                        <span className="im-value im-green">+{formatCurrency(projectedProfit)}</span>
                                    </div>
                                    <div className="impact-metric">
                                        <span className="im-label">Stock After</span>
                                        <span className={`im-value ${stockAfterSell < 0 ? 'im-red' : ''}`}>
                                            {stockAfterSell < 0 ? 'INSUFFICIENT' : `${stockAfterSell} units`}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="impact-divider" />

                            <div className="impact-tab-section">
                                <div className="impact-tab-label impact-tab-restock">
                                    <Package size={13} /> If you RESTOCK {actionQuantity} units
                                </div>
                                <div className="impact-metrics">
                                    <div className="impact-metric">
                                        <span className="im-label">Total Cost</span>
                                        <span className="im-value im-red">-{formatCurrency(projectedCost)}</span>
                                    </div>
                                    <div className="impact-metric">
                                        <span className="im-label">Potential Revenue</span>
                                        <span className="im-value im-green">+{formatCurrency(projectedRevenue)}</span>
                                    </div>
                                    <div className="impact-metric">
                                        <span className="im-label">Stock After</span>
                                        <span className="im-value">{stockAfterRestock} units</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Transaction Log */}
                    <div className="card txn-log-card">
                        <div className="txn-log-header">
                            <AlertCircle size={15} color="var(--text-secondary)" />
                            <span>Transaction Log</span>
                            <span className="txn-count-badge">{transactions.length}</span>
                        </div>

                        {transactions.length === 0 ? (
                            <div className="txn-log-empty">
                                <RefreshCw size={32} color="var(--border-color)" />
                                <p>No transactions yet</p>
                            </div>
                        ) : (
                            <div className="txn-list">
                                {transactions.map((txn, i) => (
                                    <div key={i} className={`txn-item ${txn.type === 'Sale' ? 'txn-sale' : 'txn-restock'}`}>
                                        <div className={`txn-dot ${txn.type === 'Sale' ? 'dot-sale' : 'dot-restock'}`} />
                                        <div className="txn-body">
                                            <div className="txn-title">
                                                <span className={`txn-type-badge ${txn.type === 'Sale' ? 'badge-sale' : 'badge-restock'}`}>
                                                    {txn.type}
                                                </span>
                                                {txn.qty} units
                                            </div>
                                            <div className="txn-meta">{txn.product} · {txn.time}</div>
                                        </div>
                                        <div className="txn-amount">
                                            {txn.type === 'Sale'
                                                ? <span className="txn-amount-green">+{formatCurrency(txn.profit)}</span>
                                                : <span className="txn-amount-red">-{formatCurrency(txn.cost)}</span>
                                            }
                                            <ChevronRight size={14} color="var(--text-muted)" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Restock;
