import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaBell, FaUserCircle, FaSignOutAlt } from 'react-icons/fa';
import './Header.css';

const Header = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-left">
        <div className="search-bar">
          <input type="text" placeholder="Search..." />
        </div>
      </div>
      
      <div className="header-right">
        <button className="icon-btn" title="Notifications">
          <FaBell />
          <span className="notification-badge">3</span>
        </button>
        
        <div className="user-profile">
          <FaUserCircle className="user-avatar" />
          <div className="user-info">
            <span className="user-name">Administrator</span>
            <span className="user-role">Admin</span>
          </div>
        </div>
        
        <button className="logout-btn" onClick={handleLogout} title="Logout">
          <FaSignOutAlt />
        </button>
      </div>
    </header>
  );
};

export default Header;