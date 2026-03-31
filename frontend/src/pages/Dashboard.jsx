import React, { useState, useEffect } from 'react';
import {
    Package, IndianRupee, AlertTriangle, Activity,
    ArrowUpRight, ArrowDownRight, TrendingUp, Zap,
    Clock, ChevronRight, MoreHorizontal, RefreshCw
} from 'lucide-react';
import { useInventoryData } from '../hooks/useInventoryData';
import './Dashboard.css';

const Dashboard = () => {
    const { overview, alerts, loading } = useInventoryData();

    const formatCurrency = (value) =>
        new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);

    const getHealthColorClass = (score) => {
        if (score >= 80) return 'progress-good';
        if (score >= 50) return 'progress-warning';
        return 'progress-critical';
    };

    if (loading) {
        return (
            <div className="page-container">
                <div className="page-header">
                    <div className="page-header-left">
                        <div className="skeleton" style={{ width: '220px', height: '32px', marginBottom: '8px' }} />
                        <div className="skeleton" style={{ width: '300px', height: '18px' }} />
                    </div>
                </div>
                <div className="kpi-grid">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="card">
                            <div className="skeleton" style={{ width: '100%', height: '110px' }} />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    const kpis = [
        {
            title: 'Total Products',
            value: overview?.totalProducts,
            format: 'number',
            icon: Package,
            iconBg: 'kpi-icon-blue',
            trend: '+12%',
            trendDir: 'up',
            trendLabel: 'from last month',
            desc: 'Active SKUs in inventory',
        },
        {
            title: 'Total Stock Value',
            value: formatCurrency(overview?.totalStockValue || 0),
            format: 'currency',
            icon: IndianRupee,
            iconBg: 'kpi-icon-green',
            trend: '+4.3%',
            trendDir: 'up',
            trendLabel: 'from last month',
            desc: 'Current market valuation',
        },
        {
            title: 'High-Risk Items',
            value: overview?.highRiskItems,
            format: 'number',
            icon: AlertTriangle,
            iconBg: 'kpi-icon-red',
            trend: '+2',
            trendDir: 'down',
            trendLabel: 'require attention',
            desc: 'Items below reorder level',
        },
        {
            title: 'Inventory Health',
            value: overview?.healthScore,
            format: 'health',
            icon: Activity,
            iconBg: 'kpi-icon-purple',
            trend: '+1.2%',
            trendDir: 'up',
            trendLabel: 'this week',
            desc: 'Overall inventory score',
        },
    ];

    return (
        <div className="page-container">
            <div className="page-header">
                <div className="page-header-left">
                    <h1 className="page-title">Dashboard Overview</h1>
                    <p className="page-subtitle">Real-time inventory intelligence and risk assessment</p>
                </div>
                <div className="page-header-actions">
                    <button className="button button-outline button-sm">
                        <RefreshCw size={14} />
                        Refresh
                    </button>
                    <div className="last-updated-badge">
                        <Clock size={13} />
                        <span>Updated just now</span>
                    </div>
                </div>
            </div>

            {/* KPI Grid */}
            <div className="kpi-grid">
                {kpis.map((kpi, i) => {
                    const Icon = kpi.icon;
                    const isUp = kpi.trendDir === 'up';
                    return (
                        <div className="card kpi-card" key={i} style={{ animationDelay: `${i * 60}ms` }}>
                            <div className="kpi-header">
                                <span className="kpi-title">{kpi.title}</span>
                                <div className={`kpi-icon-wrap ${kpi.iconBg}`}>
                                    <Icon size={18} strokeWidth={2} />
                                </div>
                            </div>

                            {kpi.format === 'health' ? (
                                <div className="kpi-value-row">
                                    <span className="kpi-value">{kpi.value}%</span>
                                    <span className={`badge ${kpi.value >= 80 ? 'badge-green' : 'badge-yellow'}`}>
                                        {kpi.value >= 80 ? '✓ Good' : 'Needs Action'}
                                    </span>
                                </div>
                            ) : (
                                <div className="kpi-value">{kpi.value}</div>
                            )}

                            {kpi.format === 'health' && (
                                <div className="kpi-progress-bar-container">
                                    <div
                                        className={`kpi-progress-bar-fill ${getHealthColorClass(kpi.value)}`}
                                        style={{ width: `${kpi.value}%` }}
                                    />
                                </div>
                            )}

                            <p className="kpi-desc">{kpi.desc}</p>

                            <div className="kpi-footer">
                                <div className={`kpi-trend ${isUp ? 'trend-up' : 'trend-down'}`}>
                                    {isUp ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                                    <span>{kpi.trend}</span>
                                </div>
                                <span className="kpi-trend-label">{kpi.trendLabel}</span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Bottom Section: Alerts + Summary */}
            <div className="dashboard-bottom-grid">
                {/* Real-Time Alerts */}
                <div className="alerts-section">
                    <div className="alerts-header">
                        <div className="alerts-title-group">
                            <div className="alerts-pulse-dot" />
                            <span className="alerts-title">Live Alerts</span>
                            {alerts.length > 0 && (
                                <span className="badge badge-red">{alerts.length}</span>
                            )}
                        </div>
                        <button className="button button-ghost button-sm">
                            View All <ChevronRight size={14} />
                        </button>
                    </div>
                    <div className="alert-list">
                        {alerts.length === 0 ? (
                            <div className="alerts-empty">
                                <Zap size={32} color="var(--border-color)" />
                                <p>No active alerts — inventory is healthy</p>
                            </div>
                        ) : (
                            alerts.map(alert => (
                                <div key={alert.id} className={`alert-item ${alert.type}`}>
                                    <div className={`alert-icon-wrap ${alert.type}`}>
                                        <AlertTriangle size={15} />
                                    </div>
                                    <div className="alert-content">
                                        <div className="alert-message">{alert.message}</div>
                                        <div className="alert-time">{alert.time}</div>
                                    </div>
                                    {alert.type === 'critical' && (
                                        <span className="badge badge-red">Critical</span>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="dashboard-quick-stats">
                    <div className="qs-header">
                        <span className="qs-title">Quick Stats</span>
                        <button className="topbar-icon-btn" style={{ width: '28px', height: '28px' }}>
                            <MoreHorizontal size={14} />
                        </button>
                    </div>
                    <div className="qs-list">
                        <div className="qs-item">
                            <div className="qs-item-left">
                                <div className="qs-dot" style={{ background: 'var(--status-green)' }} />
                                <span>Safe Stock Items</span>
                            </div>
                            <span className="qs-value qs-value-green">
                                {overview ? Math.max(0, (overview.totalProducts || 0) - (overview.highRiskItems || 0)) : '—'}
                            </span>
                        </div>
                        <div className="qs-item">
                            <div className="qs-item-left">
                                <div className="qs-dot" style={{ background: 'var(--status-yellow)' }} />
                                <span>Low Stock Items</span>
                            </div>
                            <span className="qs-value qs-value-yellow">
                                {alerts.filter(a => a.type === 'warning').length}
                            </span>
                        </div>
                        <div className="qs-item">
                            <div className="qs-item-left">
                                <div className="qs-dot" style={{ background: 'var(--status-red)' }} />
                                <span>Critical / High Risk</span>
                            </div>
                            <span className="qs-value qs-value-red">{overview?.highRiskItems ?? '—'}</span>
                        </div>
                        <div className="qs-item">
                            <div className="qs-item-left">
                                <div className="qs-dot" style={{ background: 'var(--accent-blue)' }} />
                                <span>Pending Reorders</span>
                            </div>
                            <span className="qs-value qs-value-blue">3</span>
                        </div>
                        <div className="qs-divider" />
                        <div className="qs-item">
                            <div className="qs-item-left">
                                <TrendingUp size={14} color="var(--text-muted)" />
                                <span>Avg. Turnover Rate</span>
                            </div>
                            <span className="qs-value">4.2x/mo</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
