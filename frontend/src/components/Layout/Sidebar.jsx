import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
    LayoutDashboard, Package, RefreshCw, AlertTriangle,
    FileBarChart, LogOut, Zap, ChevronDown, Bell, TrendingUp
} from 'lucide-react';
import './Sidebar.css';

const navItems = [
    {
        label: 'MAIN',
        items: [
            { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, badge: null },
            { name: 'All Stock', path: '/all-stock', icon: Package, badge: null },
        ]
    },
    {
        label: 'OPERATIONS',
        items: [
            { name: 'Restock', path: '/restock', icon: RefreshCw, badge: null },
            { name: 'Risk Analysis', path: '/risk-analysis', icon: AlertTriangle, badge: '2', badgeType: 'danger' },
            { name: 'Reports', path: '/reports', icon: FileBarChart, badge: null },
        ]
    }
];

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [collapsed, setCollapsed] = useState(false);

    const handleLogout = () => navigate('/login');

    return (
        <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}>
            {/* Logo Header */}
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <div className="logo-icon-bg">
                        <Zap size={18} color="white" strokeWidth={2.5} />
                    </div>
                    {!collapsed && (
                        <div className="logo-text-block">
                            <span className="logo-name">IntelliStock</span>
                            <span className="logo-tagline">AI Inventory</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Navigation */}
            <nav className="sidebar-nav">
                {navItems.map((group) => (
                    <div key={group.label} className="nav-group">
                        {!collapsed && (
                            <div className="nav-group-label">{group.label}</div>
                        )}
                        <ul>
                            {group.items.map((item) => (
                                <li key={item.path}>
                                    <NavLink
                                        to={item.path}
                                        className={({ isActive }) =>
                                            `nav-link ${isActive ? 'active' : ''}`
                                        }
                                        title={collapsed ? item.name : ''}
                                    >
                                        {({ isActive }) => (
                                            <>
                                                {isActive && <span className="nav-active-bar" />}
                                                <span className={`nav-icon-wrap ${isActive ? 'active' : ''}`}>
                                                    <item.icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                                                </span>
                                                {!collapsed && (
                                                    <>
                                                        <span className="nav-label">{item.name}</span>
                                                        {item.badge && (
                                                            <span className={`nav-badge nav-badge-${item.badgeType}`}>
                                                                {item.badge}
                                                            </span>
                                                        )}
                                                    </>
                                                )}
                                            </>
                                        )}
                                    </NavLink>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </nav>

            {/* Footer */}
            <div className="sidebar-footer">
                {!collapsed && (
                    <div className="sidebar-user-card">
                        <div className="user-avatar">
                            <span>A</span>
                            <div className="user-online-dot" />
                        </div>
                        <div className="user-info">
                            <div className="user-name">Admin User</div>
                            <div className="user-role">Super Admin</div>
                        </div>
                    </div>
                )}
                <button onClick={handleLogout} className={`logout-btn ${collapsed ? 'collapsed' : ''}`} title="Sign Out">
                    <LogOut size={18} />
                    {!collapsed && <span>Sign Out</span>}
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
