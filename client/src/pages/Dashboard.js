import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  FaUsers,
  FaCalendarAlt,
  FaImage,
  FaWhatsapp,
  FaPlus,
  FaChartLine,
  FaHistory
} from 'react-icons/fa';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    politicians: 0,
    events: 0,
    templates: 0,
    campaigns: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, activityRes] = await Promise.all([
        axios.get('/api/dashboard/stats'),
        axios.get('/api/dashboard/activity')
      ]);
      
      setStats(statsRes.data);
      setRecentActivity(activityRes.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, title, value, color, link }) => (
    <Link to={link} className="stat-card-link">
      <div className="stat-card">
        <div className={`stat-icon ${color}`}>
          <Icon size={24} />
        </div>
        <div className="stat-content">
          <h3>{title}</h3>
          <p className="stat-value">{loading ? '...' : value}</p>
        </div>
      </div>
    </Link>
  );

  const QuickAction = ({ icon: Icon, title, description, action, color }) => (
    <button className="quick-action-card" onClick={action}>
      <div className={`action-icon ${color}`}>
        <Icon size={20} />
      </div>
      <div className="action-content">
        <h4>{title}</h4>
        <p>{description}</p>
      </div>
    </button>
  );

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Welcome to Volunteer Mitra - Political Campaign Management System</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <StatCard
          icon={FaUsers}
          title="Politicians"
          value={stats.politicians}
          color="blue"
          link="/politicians"
        />
        <StatCard
          icon={FaCalendarAlt}
          title="Events"
          value={stats.events}
          color="green"
          link="/events"
        />
        <StatCard
          icon={FaImage}
          title="Templates"
          value={stats.templates}
          color="purple"
          link="/templates"
        />
        <StatCard
          icon={FaWhatsapp}
          title="Campaigns"
          value={stats.campaigns}
          color="orange"
          link="/campaigns"
        />
      </div>

      {/* Quick Actions */}
      <div className="quick-actions-section">
        <h2>Quick Actions</h2>
        <div className="quick-actions-grid">
          <QuickAction
            icon={FaPlus}
            title="New Campaign"
            description="Create and send new campaign"
            action={() => window.location.href = '/campaigns/new'}
            color="blue"
          />
          <QuickAction
            icon={FaPlus}
            title="Add Politician"
            description="Add new politician to database"
            action={() => window.location.href = '/politicians?add=new'}
            color="green"
          />
          <QuickAction
            icon={FaChartLine}
            title="View Reports"
            description="Check campaign performance"
            action={() => window.location.href = '/reports'}
            color="purple"
          />
        </div>
      </div>

      {/* Recent Activity */}
      <div className="recent-activity">
        <h2>
          <FaHistory /> Recent Activity
        </h2>
        <div className="activity-list">
          {recentActivity.length > 0 ? (
            recentActivity.map((activity, index) => (
              <div key={index} className="activity-item">
                <div className="activity-icon">
                  {getActivityIcon(activity.action)}
                </div>
                <div className="activity-details">
                  <p className="activity-text">{formatActivity(activity)}</p>
                  <span className="activity-time">
                    {new Date(activity.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <p className="no-activity">No recent activity</p>
          )}
        </div>
      </div>
    </div>
  );
};

// Helper functions
const getActivityIcon = (action) => {
  const icons = {
    login: '🔐',
    logout: '🚪',
    politician_added: '👤',
    campaign_created: '🚀',
    whatsapp_sent: '📱',
    error_occurred: '❌'
  };
  return icons[action] || '📝';
};

const formatActivity = (activity) => {
  const { action, user, details } = activity;
  
  switch (action) {
    case 'login':
      return `${user} logged in`;
    case 'politician_added':
      return `${user} added politician: ${details?.name || 'Unknown'}`;
    case 'campaign_created':
      return `${user} created campaign: ${details?.name || 'Unknown'}`;
    case 'whatsapp_sent':
      return `WhatsApp sent to ${details?.to || 'unknown number'}`;
    default:
      return `${user} performed ${action}`;
  }
};

export default Dashboard;