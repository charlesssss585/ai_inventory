import React, { useState } from 'react';
import {
    AlertTriangle, TrendingDown, Clock, Cpu, ChevronDown, ChevronUp,
    Zap, ArrowRight, ExternalLink, CheckCircle2, Activity,
    RefreshCw
} from 'lucide-react';
import { predictApi } from '../services/api';
import { useInventoryData } from '../hooks/useInventoryData';
import './RiskAnalysis.css';

const RiskAnalysis = () => {
    const [expanded, setExpanded] = useState({ 1: true, 2: false });
    const [dismissed, setDismissed] = useState({});

    // Predictor State
    const [predictForm, setPredictForm] = useState({
        product_id: 245,
        day: 4,
        month: 3,
        discount: 0.05,
        season: 'Summer',
        day_of_week: 'Tuesday'
    });
    const [prediction, setPrediction] = useState(null);
    const [isPredicting, setIsPredicting] = useState(false);

    const handlePredict = async (e) => {
        e.preventDefault();
        setIsPredicting(true);
        try {
            const res = await predictApi.getPrediction({
                ...predictForm,
                product_id: parseInt(predictForm.product_id),
                day: parseInt(predictForm.day),
                month: parseInt(predictForm.month),
                discount: parseFloat(predictForm.discount)
            });
            setPrediction(res.prediction);
        } catch (err) {
            console.error("Prediction failed:", err);
            alert("Prediction failed. " + (err?.response?.data?.detail || err.message));
            setPrediction(null);
        } finally {
            setIsPredicting(false);
        }
    };

    const handleFormChange = (e) => {
        setPredictForm({ ...predictForm, [e.target.name]: e.target.value });
    };

    const toggleExpand = (id) => setExpanded(p => ({ ...p, [id]: !p[id] }));
    const dismissAlert = (id) => setDismissed(p => ({ ...p, [id]: true }));

    const { products, loading } = useInventoryData();

    // Dynamically calculate risk items
    const riskItems = products.map(p => {
        const stock = p.current_stock ?? 0;
        const reorder = p.reorder_level ?? 20;

        let level = "Safe";
        let score = 0;
        let impact = "Low";
        let suggestion = "Stock levels are healthy";
        let reason = "Current inventory covers expected demand";

        if (stock <= 0) {
            level = "High";
            score = 100;
            impact = `High — Complete stockout`;
            suggestion = `Restock ${reorder * 2} units immediately`;
            reason = "Item is out of stock. Immediate action required.";
        } else if (stock <= reorder * 0.5) {
            level = "High";
            score = Math.round(80 + ((reorder * 0.5 - stock) / Math.max(reorder * 0.5, 1)) * 20);
            impact = `High — Potential revenue loss`;
            suggestion = `Restock ${reorder * 2} units to avoid stockout`;
            reason = `Critically low remaining stock (${stock} left). At current velocity, stockout is imminent.`;
        } else if (stock <= reorder) {
            level = "Medium";
            score = Math.round(50 + ((reorder - stock) / Math.max(reorder * 0.5, 1)) * 30);
            impact = `Medium — Replenishment needed soon`;
            suggestion = `Schedule restock of ${reorder} units`;
            reason = `Stock has fallen below reorder threshold (${reorder}). Order soon to build buffer.`;
        }

        return {
            ...p,
            riskLevel: level,
            riskScore: score,
            supplierLeadTime: "14 days",
            impact,
            suggestion,
            reasonTemplate: reason,
        };
    }).filter(item => item.riskLevel !== "Safe").sort((a, b) => b.riskScore - a.riskScore);

    const activeItems = riskItems.filter(item => !dismissed[item.id]);
    const criticalCount = activeItems.filter(i => i.riskLevel === 'High').length;
    const mediumCount = activeItems.filter(i => i.riskLevel === 'Medium').length;
    const safeCount = Math.max(0, products.length - criticalCount - mediumCount);

    return (
        <div className="page-container">
            <div className="page-header">
                <div className="page-header-left">
                    <h1 className="page-title">Risk Analysis</h1>
                    <p className="page-subtitle">AI-powered insights and automated supply chain recommendations</p>
                </div>
                <div className="page-header-actions">
                    {criticalCount > 0 && (
                        <div className="critical-count-badge">
                            <div className="risk-pulse-dot" />
                            <span>{criticalCount} Critical Alert{criticalCount > 1 ? 's' : ''}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* ML Predictor Card */}
            <div className="risk-card" style={{ marginBottom: '2rem', overflow: 'visible', animation: 'slideDown 0.4s ease-out' }}>
                <div className="risk-card-header" style={{ background: 'var(--bg-primary)' }}>
                    <div className="risk-header-left">
                        <div className="risk-icon-wrap" style={{ background: 'var(--accent-indigo-light)', color: 'var(--accent-indigo)', border: 'none' }}>
                            <Activity size={20} strokeWidth={2.5} />
                            <div className="risk-icon-pulse" style={{ borderColor: 'var(--accent-indigo-light)' }} />
                        </div>
                        <div>
                            <div className="risk-product-name">Live AI Risk Predictor</div>
                            <div className="risk-product-meta">
                                <span className="risk-category">Simulate sales and assess stockout risk instantly</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div style={{ padding: '1.5rem' }}>
                    <form onSubmit={handlePredict}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                            <div className="form-group">
                                <label className="input-label">Product ID</label>
                                <input type="number" name="product_id" className="input-field" value={predictForm.product_id} onChange={handleFormChange} required />
                            </div>
                            <div className="form-group">
                                <label className="input-label">Date (Day)</label>
                                <input type="number" name="day" className="input-field" value={predictForm.day} onChange={handleFormChange} required min="1" max="31" />
                            </div>
                            <div className="form-group">
                                <label className="input-label">Month</label>
                                <input type="number" name="month" className="input-field" value={predictForm.month} onChange={handleFormChange} required min="1" max="12" />
                            </div>
                            <div className="form-group">
                                <label className="input-label">Discount</label>
                                <input type="number" name="discount" className="input-field" value={predictForm.discount} onChange={handleFormChange} required step="0.01" min="0" max="1" />
                            </div>
                            <div className="form-group">
                                <label className="input-label">Season</label>
                                <select name="season" className="input-field" value={predictForm.season} onChange={handleFormChange}>
                                    <option value="Spring">Spring</option>
                                    <option value="Summer">Summer</option>
                                    <option value="Autumn">Autumn</option>
                                    <option value="Winter">Winter</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="input-label">Day of Week</label>
                                <select name="day_of_week" className="input-field" value={predictForm.day_of_week} onChange={handleFormChange}>
                                    <option value="Monday">Monday</option>
                                    <option value="Tuesday">Tuesday</option>
                                    <option value="Wednesday">Wednesday</option>
                                    <option value="Thursday">Thursday</option>
                                    <option value="Friday">Friday</option>
                                    <option value="Saturday">Saturday</option>
                                    <option value="Sunday">Sunday</option>
                                </select>
                            </div>
                        </div>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                            <button type="submit" className="button button-primary" style={{ padding: '0.75rem 2rem', fontSize: '1rem' }} disabled={isPredicting}>
                                {isPredicting ? 'Analyzing...' : <><Zap size={16} /> Predict Demand</>}
                            </button>
                            
                            {prediction !== null && (
                                <div style={{ display: 'flex', gap: '2.5rem', alignItems: 'center' }}>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Predicted Demand</div>
                                        <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>{prediction} <span style={{fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 500}}>units</span></div>
                                    </div>
                                    <div style={{ width: '1px', height: '48px', background: 'var(--border-color)' }}></div>
                                    <div>
                                        <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Risk Level</div>
                                        {prediction > 10 ? (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem', fontWeight: 700, color: 'var(--status-red)' }}>
                                                <AlertTriangle size={24} /> High (Potential Stockout)
                                            </div>
                                        ) : (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem', fontWeight: 700, color: 'var(--status-green)' }}>
                                                <CheckCircle2 size={24} /> Low (Safe Stock)
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </form>
                </div>
            </div>

            {/* Summary Row */}
            <div className="risk-summary-row">
                <div className="risk-summary-card risk-summary-red">
                    <div className="rsc-icon"><AlertTriangle size={20} /></div>
                    <div>
                        <div className="rsc-value">{criticalCount}</div>
                        <div className="rsc-label">High Risk</div>
                    </div>
                </div>
                <div className="risk-summary-card risk-summary-yellow">
                    <div className="rsc-icon"><TrendingDown size={20} /></div>
                    <div>
                        <div className="rsc-value">{mediumCount}</div>
                        <div className="rsc-label">Medium Risk</div>
                    </div>
                </div>
                <div className="risk-summary-card risk-summary-green">
                    <div className="rsc-icon"><CheckCircle2 size={20} /></div>
                    <div>
                        <div className="rsc-value">{safeCount}</div>
                        <div className="rsc-label">Safe Items</div>
                    </div>
                </div>
                <div className="risk-summary-card risk-summary-blue">
                    <div className="rsc-icon"><Clock size={20} /></div>
                    <div>
                        <div className="rsc-value">3</div>
                        <div className="rsc-label">Pending Actions</div>
                    </div>
                </div>
            </div>

            {/* Risk Cards */}
            <div className="risk-cards-container">
                {activeItems.length === 0 && (
                    <div className="risk-empty-state">
                        <CheckCircle2 size={48} color="var(--status-green)" />
                        <h3>All Clear</h3>
                        <p>No active risk alerts at this time. Your inventory is healthy.</p>
                    </div>
                )}

                {activeItems.map(item => {
                    const isHigh = item.riskLevel === 'High';
                    const isOpen = expanded[item.id];
                    return (
                        <div key={item.id} className={`risk-card ${isHigh ? 'risk-card-high' : 'risk-card-medium'}`}>
                            {/* Card Header */}
                            <div className="risk-card-header">
                                <div className="risk-header-left">
                                    <div className={`risk-icon-wrap ${isHigh ? 'risk-icon-red' : 'risk-icon-yellow'}`}>
                                        <AlertTriangle size={20} strokeWidth={2.5} />
                                        {isHigh && <div className="risk-icon-pulse" />}
                                    </div>
                                    <div>
                                        <div className="risk-product-name">{item.name}</div>
                                        <div className="risk-product-meta">
                                            <span className="risk-sku">{item.sku}</span>
                                            <span className="risk-category-dot" />
                                            <span className="risk-category">{item.category}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="risk-header-right">
                                    <div className="risk-score-wrap">
                                        <div className="risk-score-label">Risk Score</div>
                                        <div className={`risk-score-value ${isHigh ? 'score-high' : 'score-medium'}`}>
                                            {item.riskScore}
                                        </div>
                                    </div>
                                    <span className={`badge ${isHigh ? 'badge-red' : 'badge-yellow'}`}>
                                        {item.riskLevel} Risk
                                    </span>
                                    <button className="risk-expand-btn" onClick={() => toggleExpand(item.id)}>
                                        {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                    </button>
                                </div>
                            </div>

                            {/* Metrics Bar */}
                            <div className="risk-metrics-grid">
                                <div className="risk-metric">
                                    <span className="rm-label">Current Stock</span>
                                    <span className={`rm-value ${isHigh ? 'text-red' : 'text-yellow'}`}>
                                        {item.current_stock ?? 0} units
                                    </span>
                                </div>
                                <div className="risk-metric">
                                    <span className="rm-label">Reorder Level</span>
                                    <span className="rm-value">{item.reorder_level ?? 20} units</span>
                                </div>
                                <div className="risk-metric">
                                    <span className="rm-label">Supplier Lead Time</span>
                                    <span className="rm-value">
                                        <Clock size={13} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                                        {item.supplierLeadTime}
                                    </span>
                                </div>
                                <div className="risk-metric">
                                    <div className="risk-meter-bar">
                                        <div
                                            className={`risk-meter-fill ${isHigh ? 'meter-high' : 'meter-medium'}`}
                                            style={{ width: `${item.riskScore}%` }}
                                        />
                                    </div>
                                    <span className="rm-label">Risk intensity</span>
                                </div>
                            </div>

                            {/* Expandable AI Panel */}
                            {isOpen && (
                                <div className="risk-ai-panel">
                                    <div className="ai-panel-header">
                                        <Cpu size={15} />
                                        <span>AI Analysis & Recommendation</span>
                                        <span className="ai-badge">GPT-4 Powered</span>
                                    </div>
                                    <div className="ai-reasoning-block">
                                        <div className="ai-reason-label">Reasoning</div>
                                        <p className="ai-reason-text">{item.reasonTemplate}</p>
                                    </div>
                                    <div className="ai-recommendation-block">
                                        <ArrowRight size={15} style={{ flexShrink: 0 }} />
                                        <span>{item.suggestion}</span>
                                    </div>
                                    <div className="ai-impact-block">
                                        <TrendingDown size={14} style={{ flexShrink: 0 }} />
                                        <span>Business Impact: <strong>{item.impact}</strong></span>
                                    </div>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="risk-card-actions">
                                <button className="button button-primary button-sm">
                                    <ExternalLink size={14} /> Initiate Purchase Order
                                </button>
                                <button
                                    className="button button-outline button-sm"
                                    onClick={() => toggleExpand(item.id)}
                                >
                                    {isOpen ? 'Collapse' : 'View AI Reasoning'}
                                </button>
                                <button
                                    className="button button-ghost button-sm"
                                    style={{ marginLeft: 'auto', color: 'var(--text-muted)' }}
                                    onClick={() => dismissAlert(item.id)}
                                >
                                    Dismiss
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default RiskAnalysis;
