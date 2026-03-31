import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Zap, ShieldCheck, TrendingUp, BarChart3, ArrowRight } from 'lucide-react';
import './Login.css';

const Login = () => {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = (e) => {
        e.preventDefault();
        if (email && password) {
            setLoading(true);
            setTimeout(() => {
                navigate('/dashboard');
            }, 800);
        }
    };

    return (
        <div className="login-page">
            {/* Left Panel */}
            <div className="login-left-panel">
                <div className="login-panel-content">
                    <div className="login-brand">
                        <div className="login-logo">
                            <Zap size={22} color="white" strokeWidth={2.5} />
                        </div>
                        <span className="login-brand-name">IntelliStock</span>
                    </div>

                    <div className="login-panel-hero">
                        <h1 className="login-panel-title">
                            AI-Powered<br />
                            <span className="title-accent">Inventory Intelligence</span>
                        </h1>
                        <p className="login-panel-desc">
                            Real-time risk detection, automated reorder recommendations, and predictive demand analytics — all in one platform.
                        </p>
                    </div>

                    <div className="login-features">
                        <div className="login-feature-item">
                            <div className="feature-icon-wrap">
                                <ShieldCheck size={18} />
                            </div>
                            <div>
                                <div className="feature-title">Risk Intelligence</div>
                                <div className="feature-desc">AI-driven alerts before stockouts happen</div>
                            </div>
                        </div>
                        <div className="login-feature-item">
                            <div className="feature-icon-wrap">
                                <TrendingUp size={18} />
                            </div>
                            <div>
                                <div className="feature-title">Demand Forecasting</div>
                                <div className="feature-desc">ML-powered seasonal trend prediction</div>
                            </div>
                        </div>
                        <div className="login-feature-item">
                            <div className="feature-icon-wrap">
                                <BarChart3 size={18} />
                            </div>
                            <div>
                                <div className="feature-title">Live Analytics</div>
                                <div className="feature-desc">Real-time dashboards and executive reports</div>
                            </div>
                        </div>
                    </div>

                    <div className="login-badges">
                        <div className="trust-badge">
                            <ShieldCheck size={13} />
                            <span>SOC 2 Compliant</span>
                        </div>
                        <div className="trust-badge">
                            <ShieldCheck size={13} />
                            <span>256-bit Encrypted</span>
                        </div>
                        <div className="trust-badge">
                            <ShieldCheck size={13} />
                            <span>GDPR Ready</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Panel */}
            <div className="login-right-panel">
                <div className="login-form-container">
                    <div className="login-form-header">
                        <h2 className="login-title">Welcome back</h2>
                        <p className="login-subtitle">Sign in to your workspace</p>
                    </div>

                    <form onSubmit={handleLogin} className="login-form">
                        <div className="login-form-group">
                            <label className="input-label" htmlFor="email">Email address</label>
                            <div className="input-wrapper">
                                <Mail className="input-icon" size={17} />
                                <input
                                    id="email"
                                    type="email"
                                    className="input-field with-icon"
                                    placeholder="you@company.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="login-form-group">
                            <div className="login-label-row">
                                <label className="input-label" htmlFor="password">Password</label>
                                <a href="#" className="login-forgot">Forgot password?</a>
                            </div>
                            <div className="input-wrapper">
                                <Lock className="input-icon" size={17} />
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    className="input-field with-icon with-icon-right"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    className="login-eye-btn"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                </button>
                            </div>
                        </div>

                        <div className="login-remember">
                            <label className="login-checkbox-label">
                                <input type="checkbox" defaultChecked className="login-checkbox" />
                                <span>Keep me signed in for 30 days</span>
                            </label>
                        </div>

                        <button
                            type="submit"
                            className={`button button-primary login-submit-btn ${loading ? 'loading' : ''}`}
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="login-spinner" />
                            ) : (
                                <>
                                    Sign In to Dashboard
                                    <ArrowRight size={17} />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="login-footer-note">
                        <ShieldCheck size={13} color="var(--status-green)" />
                        <span>Protected by enterprise-grade security & 2FA</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
