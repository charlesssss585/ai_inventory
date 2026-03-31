import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Bell, Settings, HelpCircle } from 'lucide-react';
import './DashboardLayout.css';

const pageMeta = {
    '/dashboard': 'Dashboard',
    '/all-stock': 'All Stock',
    '/restock': 'Inventory Operations',
    '/risk-analysis': 'Risk Analysis',
    '/reports': 'Analytics & Reports',
};

const DashboardLayout = () => {
    const location = useLocation();
    const currentPage = pageMeta[location.pathname] || 'Dashboard';

    return (
        <div className="layout-container">
            <Sidebar />
            <main className="main-content">
                <header className="topbar">
                    <div className="topbar-left">
                        <span>IntelliStock</span>
                        <span className="topbar-breadcrumb-sep">/</span>
                        <span className="topbar-page-name">{currentPage}</span>
                    </div>
                    <div className="topbar-right">
                        <button className="topbar-icon-btn" title="Help">
                            <HelpCircle size={18} />
                        </button>
                        <button className="topbar-icon-btn" title="Settings">
                            <Settings size={18} />
                        </button>
                        <button className="topbar-icon-btn" title="Notifications">
                            <Bell size={18} />
                            <span className="notification-dot" />
                        </button>
                        <div className="topbar-divider" />
                        <div className="topbar-user">
                            <div className="topbar-avatar">A</div>
                            <div>
                                <div className="topbar-user-name">Admin</div>
                                <div className="topbar-user-role">Super Admin</div>
                            </div>
                        </div>
                    </div>
                </header>
                <Outlet />
            </main>
        </div>
    );
};

export default DashboardLayout;
