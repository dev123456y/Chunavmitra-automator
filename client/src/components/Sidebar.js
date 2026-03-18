import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  FaTachometerAlt, 
  FaUsers, 
  FaCalendarAlt, 
  FaImage,
  FaRocket,
  FaChartBar,
  FaCog,
  FaHome
} from 'react-icons/fa';
import './Sidebar.css';

const Sidebar = () => {
  const menuItems = [
    { path: '/', label: 'Dashboard', icon: <FaTachometerAlt /> },
    { path: '/politicians', label: 'Politicians', icon: <FaUsers /> },
    { path: '/events', label: 'Events', icon: <FaCalendarAlt /> },
    { path: '/templates', label: 'Templates', icon: <FaImage /> },
    { path: '/campaigns', label: 'Campaigns', icon: <FaRocket /> },
    { path: '/reports', label: 'Reports', icon: <FaChartBar /> },
    { path: '/campaigns/new', label: 'New Campaign', icon: <FaRocket />, highlight: true },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <FaHome className="logo-icon" />
          <div className="logo-text">
            <h2>Volunteer Mitra</h2>
            <p>Campaign Manager</p>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => 
              `nav-link ${isActive ? 'active' : ''} ${item.highlight ? 'highlight' : ''}`
            }
            end={item.path === '/'}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
            {item.highlight && <span className="nav-badge">New</span>}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="system-info">
          <div className="info-item">
            <span className="info-label">Version</span>
            <span className="info-value">1.0.0</span>
          </div>
          <div className="info-item">
            <span className="info-label">Status</span>
            <span className="info-value status-active">● Active</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;