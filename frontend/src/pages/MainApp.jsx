import React, { useState } from 'react';
import {
    AlertTriangle, Search, Plus, User,
    TrendingUp, TrendingDown, RefreshCw, Box, HelpCircle
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, YAxis } from 'recharts';
import './MainApp.css';

const salesTrendData = [
    { name: 'Jan', value: 20 },
    { name: 'Feb', value: 40 },
    { name: 'Mar', value: 30 },
    { name: 'Apr', value: 70 },
    { name: 'May', value: 50 },
    { name: 'Jun', value: 90 },
];

const analyticsData = [
    { name: 'Mon', High: 40, Medium: 20, Safe: 60 },
    { name: 'Tue', High: 30, Medium: 25, Safe: 70 },
    { name: 'Wed', High: 45, Medium: 30, Safe: 50 },
    { name: 'Thu', High: 25, Medium: 15, Safe: 80 },
];

const MainApp = () => {
    const [sellQty, setSellQty] = useState(10);
    const [restockQty, setRestockQty] = useState(50);
    const [profit, setProfit] = useState(720.00);

    const handleSell = () => setProfit(prev => prev + (sellQty * 12));
    const handleRestock = () => setProfit(prev => prev - (restockQty * 5));

    return (
        <div className="app-wrapper">
            <div className="app-container">

                {/* Left Panel: Login */}
                <div className="login-sidebar">
                    <div className="login-logo-section">
                        <div className="logo-icon-bg">
                            <Box size={20} color="white" />
                        </div>
                        <span className="logo-text">Company</span>
                    </div>

                    <div className="login-header-text">
                        <h2>Welcome Back</h2>
                        <p>Log in to your account</p>
                    </div>

                    <form className="unified-login-form" onSubmit={(e) => e.preventDefault()}>
                        <div className="unified-form-group">
                            <label>Email</label>
                            <input type="email" defaultValue="you@example.com" />
                        </div>

                        <div className="unified-form-group" style={{ marginTop: '1rem' }}>
                            <label>Password</label>
                            <input type="password" defaultValue="password123" />
                        </div>

                        <div className="unified-form-options">
                            <label className="checkbox-label">
                                <input type="checkbox" defaultChecked />
                                <span>Remember me</span>
                            </label>
                            <a href="#" className="forgot-link">Forgot password?</a>
                        </div>

                        <button type="button" className="unified-login-btn">Log in</button>
                        <div className="text-center mt-4">
                            <a href="#" className="forgot-link" style={{ fontSize: '11px' }}>Forgot password?</a>
                        </div>
                    </form>
                </div>

                {/* Right Panel: Dashboard */}
                <div className="dashboard-main">

                    {/* Top Navbar */}
                    <div className="db-navbar">
                        <h1 className="db-title">AI-Driven Inventory Risk Intelligence</h1>
                        <div className="db-nav-right">
                            <span className="api-status">API: https://127.0.0.1:8000</span>
                            <div className="admin-profile">
                                <div className="avatar"><User size={14} /></div>
                                <span>Admin</span>
                                <span style={{ fontSize: '10px', marginLeft: '2px' }}>▼</span>
                            </div>
                        </div>
                    </div>

                    {/* Alert Banner */}
                    <div className="db-alert-banner">
                        <div className="alert-left">
                            <AlertTriangle size={16} color="#f59e0b" />
                            <span className="alert-text"><strong>Low Stock Alert:</strong> Delta Sensor stock is critically low! Reorder now!</span>
                        </div>
                        <div className="alert-right">
                            <span className="alert-badge text-red">High Risk</span>
                            <HelpCircle size={14} color="#ef4444" style={{ cursor: 'pointer' }} />
                        </div>
                    </div>

                    {/* KPI Grid */}
                    <div className="db-kpi-grid">
                        <div className="db-kpi-card">
                            <div className="kpi-label">Total Products</div>
                            <div className="kpi-val">1,250</div>
                            <div className="kpi-mini-chart positive">
                                <ResponsiveContainer width={60} height={20}>
                                    <BarChart data={analyticsData}><Bar dataKey="Safe" fill="#10b981" /></BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                        <div className="db-kpi-card">
                            <div className="kpi-label">Total Stock Value</div>
                            <div className="kpi-val">$452,800</div>
                            <div className="kpi-mini-chart positive">
                                <ResponsiveContainer width={60} height={20}>
                                    <BarChart data={analyticsData}><Bar dataKey="Medium" fill="#3b82f6" /></BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                        <div className="db-kpi-card">
                            <div className="kpi-label">High-Risk Items</div>
                            <div className="kpi-val">38</div>
                            <div className="kpi-mini-chart negative">
                                <ResponsiveContainer width={60} height={20}>
                                    <BarChart data={analyticsData}><Bar dataKey="High" fill="#ef4444" /></BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                        <div className="db-kpi-card">
                            <div className="kpi-label">Inventory Health</div>
                            <div className="kpi-health">
                                <span className="kpi-val">82%</span>
                                <span className="pill-good">Good</span>
                            </div>
                        </div>
                    </div>

                    {/* Main Content Grid */}
                    <div className="db-content-grid">

                        {/* Left Column (Wider) */}
                        <div className="db-col-left">

                            {/* Product Management */}
                            <div className="db-card product-mgmt">
                                <div className="card-header">
                                    <h3>Product Management</h3>
                                    <div className="search-box">
                                        <Search size={14} color="#94a3b8" />
                                        <input type="text" placeholder="Search..." />
                                    </div>
                                </div>

                                <table className="compact-table">
                                    <thead>
                                        <tr>
                                            <th>Product Name</th>
                                            <th>Category</th>
                                            <th>Stock</th>
                                            <th>Risk Level</th>
                                            <th>Cost Price</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td>Alpha Widget</td>
                                            <td>General</td>
                                            <td><span className="stock-badge orange">15</span></td>
                                            <td>Low Stock</td>
                                            <td>$49,000</td>
                                        </tr>
                                        <tr>
                                            <td>Beta Gadget</td>
                                            <td>General</td>
                                            <td><span className="stock-badge yellow">120</span></td>
                                            <td>Medium</td>
                                            <td>$25,000</td>
                                        </tr>
                                        <tr>
                                            <td>Gamma Tool</td>
                                            <td>General</td>
                                            <td><span className="stock-badge green">200</span></td>
                                            <td>Safe</td>
                                            <td>$25,000</td>
                                        </tr>
                                    </tbody>
                                </table>

                                <div className="table-footer">
                                    <button className="btn-add"><Plus size={14} /> Add Product</button>
                                    <div className="pagination-mock">
                                        <span>1 - 3 of 3</span>
                                        <button>&lt;</button>
                                        <button>&gt;</button>
                                    </div>
                                </div>
                            </div>

                            {/* Sales & Restock */}
                            <div className="db-card simulation-panel">
                                <div className="card-header">
                                    <h3>Sales & Restock Simulation</h3>
                                    <div className="dots">•••</div>
                                </div>

                                <div className="sim-grid">
                                    <div className="sim-box">
                                        <div className="sim-inputs">
                                            <label>Sell</label>
                                            <input type="number" value={sellQty} onChange={e => setSellQty(e.target.value)} />
                                        </div>
                                        <span className="sub-text">Units to sell</span>
                                        <button className="btn-sim-sell" onClick={handleSell}>Sell</button>
                                    </div>

                                    <div className="sim-box">
                                        <div className="sim-inputs">
                                            <label>Restock</label>
                                            <input type="number" value={restockQty} onChange={e => setRestockQty(e.target.value)} />
                                        </div>
                                        <span className="sub-text">Units to restock</span>
                                        <button className="btn-sim-restock" onClick={handleRestock}>Restock</button>
                                    </div>
                                </div>

                                <div className="profit-display">
                                    Profit: <span className="profit-val">${profit.toFixed(2)}</span>
                                </div>
                            </div>

                        </div>

                        {/* Right Column (Narrower) */}
                        <div className="db-col-right">

                            {/* Risk Monitoring */}
                            <div className="db-card risk-monitor">
                                <div className="card-header">
                                    <h3>Risk Monitoring</h3>
                                    <div className="dots">•••</div>
                                </div>

                                <div className="risk-alert-box bg-red-light">
                                    <div className="risk-alert-title text-red">
                                        <AlertTriangle size={14} /> High Risk
                                    </div>
                                    <p>Delta Sensor stock is reorder level</p>
                                </div>

                                <div className="risk-details">
                                    <div className="risk-alert-title text-red">
                                        <AlertTriangle size={14} /> High Risk
                                    </div>
                                    <ul className="risk-bullets">
                                        <li><strong>Automated Reorder Suggestion</strong><br />Order 150 units now!</li>
                                        <li><strong>Reason:</strong> Risk due declining sales trend & low remaining stock.</li>
                                    </ul>
                                </div>
                            </div>

                            {/* Charts Row inside Right Col */}
                            <div className="charts-container">
                                <div className="db-card chart-box">
                                    <div className="card-header border-none pb-0">
                                        <h3>Sales Trend</h3>
                                        <div className="legend-mini">
                                            <span className="l-blue"></span> High
                                            <span className="l-yellow"></span> Medium
                                        </div>
                                    </div>
                                    <div className="chart-body">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={salesTrendData}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                                <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                                                <YAxis hide />
                                                <Tooltip />
                                                <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                <div className="db-card chart-box">
                                    <div className="card-header border-none pb-0">
                                        <h3>Analytics</h3>
                                        <div className="dots">•••</div>
                                    </div>
                                    <div className="chart-body">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={analyticsData} margin={{ top: 10 }}>
                                                <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                                                <Tooltip />
                                                <Bar dataKey="High" stackId="a" fill="#ef4444" radius={[0, 0, 2, 2]} barSize={12} />
                                                <Bar dataKey="Medium" stackId="a" fill="#f59e0b" barSize={12} />
                                                <Bar dataKey="Safe" stackId="a" fill="#10b981" radius={[2, 2, 0, 0]} barSize={12} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="legend-bot">
                                        <span><i style={{ background: '#ef4444' }}></i> High</span>
                                        <span><i style={{ background: '#f59e0b' }}></i> Medium</span>
                                        <span><i style={{ background: '#10b981' }}></i> Safe</span>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default MainApp;
