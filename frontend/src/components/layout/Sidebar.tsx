// Sidebar Component - Navigation
import { NavLink } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../hooks';
import { canAnalyze } from '../../utils/roleUtils';
import './Sidebar.css';

interface NavItem {
    path: string;
    label: string;
    icon: string;
    requiresAnalyze?: boolean; // If true, only show for users who can analyze
}

const NAV_ITEMS: NavItem[] = [
    { path: ROUTES.REGION_SELECT, label: 'Regionen', icon: '🗺️' },
    { path: ROUTES.INDEX_ANALYSIS, label: 'Analyse', icon: '📊', requiresAnalyze: true },
    { path: ROUTES.SPLIT_COMPARISON, label: 'Vergleich', icon: '⚖️', requiresAnalyze: true },
    { path: ROUTES.AI_INSIGHTS, label: 'KI Insights', icon: '🤖', requiresAnalyze: true },
];

export const Sidebar = () => {
    const { user } = useAuth();

    // Filter navigation items based on user role
    const visibleNavItems = NAV_ITEMS.filter(item => {
        if (item.requiresAnalyze) {
            return canAnalyze(user);
        }
        return true; // Show item if no special requirement
    });

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="logo">
                    <span className="logo-icon">🌲</span>
                    <span className="logo-text">VitalityForest</span>
                </div>
            </div>

            <nav className="sidebar-nav">
                {visibleNavItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `nav-item ${isActive ? 'nav-item--active' : ''}`
                        }
                    >
                        <span className="nav-icon">{item.icon}</span>
                        <span className="nav-label">{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <div className="sidebar-version">v0.1.0</div>
            </div>
        </aside>
    );
};
