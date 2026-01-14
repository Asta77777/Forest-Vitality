// Sidebar Component - Navigation
import { NavLink } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import './Sidebar.css';

interface NavItem {
  path: string;
  label: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { path: ROUTES.REGION_SELECT, label: 'Regionen', icon: '🗺️' },
  { path: ROUTES.INDEX_ANALYSIS, label: 'Analyse', icon: '📊' },
  { path: ROUTES.SPLIT_COMPARISON, label: 'Vergleich', icon: '⚖️' },
  { path: ROUTES.AI_INSIGHTS, label: 'KI Insights', icon: '🤖' },
];

export const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <span className="logo-icon">🌲</span>
          <span className="logo-text">VitalityForest</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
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
