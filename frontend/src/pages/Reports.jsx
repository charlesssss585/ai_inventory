import React, { useState, useEffect } from 'react';
import {
    LineChart, Line, BarChart, Bar, AreaChart, Area,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { TrendingUp, BarChart2, Calendar, Download, RefreshCw, ChevronDown } from 'lucide-react';
import { reportsApi } from '../services/api';
import './Reports.css';

const BAR_COLORS = ['#2563eb', '#6366f1', '#8b5cf6', '#a78bfa'];

const kpiSummary = [
    { label: 'Total Revenue', value: '₹3,24,900', change: '+18.2%', up: true },
    { label: 'Orders Fulfilled', value: '1,482', change: '+6.4%', up: true },
    { label: 'Stockout Events', value: '3', change: '-40%', up: true },
    { label: 'Avg. Order Value', value: '₹ 2,192', change: '+3.1%', up: true },
];

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="reports-tooltip">
                <div className="rt-label">{label}</div>
                <div className="rt-value">₹{payload[0].value.toLocaleString('en-IN')}</div>
            </div>
        );
    }
    return null;
};

const Reports = () => {
    const [timeRange, setTimeRange] = useState('6M');
    const [salesData, setSalesData] = useState(null);
    const [stockDistData, setStockDistData] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchReports = async () => {
        setLoading(true);
        try {
            const data = await reportsApi.getAnalytics();
            setSalesData(data.salesData);
            setStockDistData(data.stockDistData);
        } catch (err) {
            console.error("Failed to load generic reports data", err);
            setSalesData({ '1M': [], '3M': [], '6M': [], '1Y': [] });
            setStockDistData([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
    }, []);

    return (
        <div className="page-container">
            <div className="page-header">
                <div className="page-header-left">
                    <h1 className="page-title">Analytics & Reports</h1>
                    <p className="page-subtitle">Deep dive into inventory performance and seasonal trends</p>
                </div>
                <div className="page-header-actions">
                    <div className="time-range-selector">
                        {['1M', '3M', '6M', '1Y'].map(range => (
                            <button
                                key={range}
                                className={`time-range-btn ${timeRange === range ? 'active' : ''}`}
                                onClick={() => setTimeRange(range)}
                            >
                                {range}
                            </button>
                        ))}
                    </div>
                    <button className="button button-outline button-sm">
                        <Download size={14} /> Export PDF
                    </button>
                </div>
            </div>

            {/* KPI Summary Row */}
            <div className="reports-kpi-row">
                {kpiSummary.map((item, i) => (
                    <div key={i} className="rk-card">
                        <div className="rk-label">{item.label}</div>
                        <div className="rk-value">{item.value}</div>
                        <div className={`rk-change ${item.up ? 'rk-change-up' : 'rk-change-down'}`}>
                            {item.change} vs last period
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Grid */}
            <div className="reports-grid">
                {/* Sales Trend Chart */}
                <div className="card report-card full-width">
                    <div className="report-header">
                        <div className="rh-title">
                            <TrendingUp size={18} color="var(--accent-blue)" />
                            <h2>Sales Revenue Trend</h2>
                        </div>
                        <div className="rh-meta">
                            <div className="rh-legend-dot" />
                            <span>Revenue</span>
                        </div>
                    </div>
                    <div style={{ height: '280px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {loading || !salesData ? (
                            <div className="skeleton" style={{ width: '100%', height: '100%', borderRadius: '8px' }} />
                        ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={salesData[timeRange]} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.12} />
                                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="0" stroke="var(--border-color)" vertical={false} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false}
                                    tick={{ fill: 'var(--text-muted)', fontSize: 12 }} dy={8} />
                                <YAxis axisLine={false} tickLine={false}
                                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                                    tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                                <Tooltip content={<CustomTooltip />} />
                                <Area
                                    type="monotone" dataKey="sales" stroke="#2563eb" strokeWidth={2.5}
                                    fill="url(#salesGradient)"
                                    dot={{ r: 4, fill: 'white', stroke: '#2563eb', strokeWidth: 2 }}
                                    activeDot={{ r: 6, fill: '#2563eb', stroke: 'white', strokeWidth: 2 }}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* Stock Distribution */}
                <div className="card report-card">
                    <div className="report-header">
                        <div className="rh-title">
                            <BarChart2 size={18} color="var(--text-secondary)" />
                            <h2>Stock by Category</h2>
                        </div>
                    </div>
                    <div style={{ height: '230px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {loading ? (
                            <div className="skeleton" style={{ width: '100%', height: '100%', borderRadius: '8px' }} />
                        ) : stockDistData.length === 0 ? (
                            <div style={{ color: 'var(--text-muted)' }}>No distribution data</div>
                        ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stockDistData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="0" stroke="var(--border-color)" vertical={false} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false}
                                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }} dy={8} />
                                <YAxis axisLine={false} tickLine={false}
                                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                                <Tooltip
                                    cursor={{ fill: 'rgba(37,99,235,0.04)' }}
                                    contentStyle={{ background: 'white', border: '1px solid var(--border-color)', borderRadius: '8px', boxShadow: 'var(--shadow-md)' }}
                                />
                                <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={48}>
                                    {stockDistData.map((_, i) => <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* Demand Heatmap */}
                <div className="card report-card">
                    <div className="report-header">
                        <div className="rh-title">
                            <Calendar size={18} color="var(--status-yellow)" />
                            <h2>Seasonal Demand</h2>
                        </div>
                        <span className="badge badge-blue">Beta</span>
                    </div>
                    <div className="heatmap-container">
                        <div className="heatmap-grid">
                            {[...Array(28)].map((_, i) => (
                                <div
                                    key={i}
                                    className="heatmap-cell"
                                    style={{ opacity: Math.random() * 0.75 + 0.25 }}
                                    title={`Demand: ${Math.floor(Math.random() * 100)}%`}
                                />
                            ))}
                        </div>
                        <div className="heatmap-legend">
                            <span className="legend-label">Low</span>
                            <div className="legend-gradient" />
                            <span className="legend-label">High</span>
                        </div>
                        <p className="heatmap-note">Predicted demand density for the next 4 weeks.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Reports;
